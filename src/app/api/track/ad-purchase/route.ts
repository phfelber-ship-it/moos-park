import { NextResponse } from "next/server";
import { getPurchaseRequest } from "@/lib/clubscale";
import { supabaseAdmin } from "@/lib/supabase";

// Speichert zu einem erfolgreichen Kauf die Anzeige, ueber die der Kaeufer
// kam. Betrag und Status werden bei Clubscale geprueft, nicht aus dem
// Request uebernommen. Keine Namen oder E-Mail-Adressen.

export async function POST(request: Request) {
  let body: {
    purchaseRequestId?: string;
    secret?: string;
    attribution?: { source?: unknown; campaign?: unknown; content?: unknown; clickedAt?: unknown };
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const id = body?.purchaseRequestId;
  const secret = body?.secret;
  const a = body?.attribution;
  const clickedAt = new Date(typeof a?.clickedAt === "number" ? a.clickedAt : NaN);
  if (
    typeof id !== "string" || typeof secret !== "string" ||
    typeof a?.campaign !== "string" || !a.campaign ||
    Number.isNaN(clickedAt.getTime())
  ) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  let purchaseRequest;
  try {
    purchaseRequest = (await getPurchaseRequest(id, secret)).purchaseRequest;
  } catch {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
  if (purchaseRequest.status !== "SUCCEEDED" || purchaseRequest.total <= 0) {
    return NextResponse.json({ ok: false }, { status: 409 });
  }

  const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 200) : "");
  try {
    const { error } = await supabaseAdmin()
      .from("ad_purchases")
      .upsert(
        {
          purchase_request_id: purchaseRequest.id,
          event_id: purchaseRequest.eventID,
          total_cents: purchaseRequest.total,
          utm_source: text(a.source),
          utm_campaign: text(a.campaign),
          utm_content: text(a.content),
          clicked_at: clickedAt.toISOString(),
        },
        { onConflict: "purchase_request_id", ignoreDuplicates: true }
      );
    if (error) throw new Error(error.message);
  } catch {
    console.error("Anzeigen-Kauf konnte nicht gespeichert werden");
    return NextResponse.json({ ok: false }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
