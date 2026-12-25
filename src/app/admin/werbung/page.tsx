import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type Row = {
  total_cents: number;
  utm_campaign: string;
  utm_content: string | null;
  created_at: string;
};

const euro = (cents: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);

async function loadRows(): Promise<Row[] | null> {
  try {
    const since = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString();
    const rows: Row[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabaseAdmin()
        .from("ad_purchases")
        .select("total_cents, utm_campaign, utm_content, created_at")
        .gte("created_at", since)
        .order("created_at")
        .range(from, from + 999);
      if (error) return null;
      rows.push(...(data as Row[]));
      if (data.length < 1000) return rows;
    }
  } catch {
    return null;
  }
}

export default async function WerbungPage() {
  const rows = await loadRows();
  const groups = new Map<string, { campaign: string; ad: string; count: number; cents: number }>();
  for (const r of rows ?? []) {
    const key = JSON.stringify([r.utm_campaign, r.utm_content ?? ""]);
    const g = groups.get(key) ?? { campaign: r.utm_campaign, ad: r.utm_content || "-", count: 0, cents: 0 };
    g.count += 1;
    g.cents += r.total_cents;
    groups.set(key, g);
  }
  const list = [...groups.values()].sort((a, b) => b.cents - a.cents);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <Link href="/admin" className="text-sm underline">Zurück</Link>
      <h1 className="mt-4 text-2xl font-black uppercase">Anzeigen-Käufe (28 Tage)</h1>
      <p className="mt-2 text-sm text-foreground/60">
        Nur Website-Käufe von Besuchern mit Marketing-Einwilligung. App-Käufe fehlen.
        Anzeigenkosten sind noch nicht eingebunden. Erstattungen werden nicht abgezogen.
      </p>
      {rows === null ? (
        <p className="mt-6">Daten nicht verfügbar (Tabelle noch nicht angelegt oder Supabase nicht erreichbar).</p>
      ) : list.length === 0 ? (
        <p className="mt-6">Noch keine Käufe aus Anzeigen erfasst.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-foreground/20">
                <th className="py-2 pr-4">Kampagne</th>
                <th className="py-2 pr-4">Anzeige</th>
                <th className="py-2 pr-4">Käufe</th>
                <th className="py-2">Umsatz</th>
              </tr>
            </thead>
            <tbody>
              {list.map((g) => (
                <tr key={JSON.stringify([g.campaign, g.ad])} className="border-b border-foreground/10">
                  <td className="py-2 pr-4">{g.campaign}</td>
                  <td className="py-2 pr-4">{g.ad}</td>
                  <td className="py-2 pr-4">{g.count}</td>
                  <td className="py-2">{euro(g.cents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
