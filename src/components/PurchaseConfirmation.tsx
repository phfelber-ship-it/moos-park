"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import FlipText from "@/components/FlipText";
import { getStoredConsent } from "@/components/CookieConsent";
import {
  getPurchaseRequest,
  ticketsPdfUrl,
  type PurchaseRequest,
} from "@/lib/clubscale";

// Konfetti-Kanonen aus beiden unteren Ecken, wie auf der alten Seite.
function fireConfetti() {
  const colors = ["#b9cead", "#e8e94f", "#ffffff"];
  const shootFromCorner = (originX: number) => {
    confetti({
      particleCount: 90,
      angle: originX < 0.5 ? 60 : 120,
      spread: 70,
      startVelocity: 55,
      origin: { x: originX, y: 1 },
      colors,
    });
  };
  shootFromCorner(0);
  shootFromCorner(1);
}

export default function PurchaseConfirmation({
  purchaseRequestId,
  secret,
}: {
  purchaseRequestId: string;
  secret: string;
}) {
  const [purchaseRequest, setPurchaseRequest] =
    useState<PurchaseRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const confettiFired = useRef(false);

  useEffect(() => {
    if (purchaseRequest?.status === "SUCCEEDED" && !confettiFired.current) {
      confettiFired.current = true;
      fireConfetti();

      // Kaufabschluss an den Tag Manager melden (echter Betrag in EUR statt
      // fest verdrahteter 0.00 USD). Betraege der Clubscale-API sind Cent.
      // Einmal je Bestellung, auch bei Seiten-Reload.
      try {
        const key = `purchase-tracked-${purchaseRequest.id}`;
        // Kostenlose Bestellungen (0 EUR, z. B. 100-%-Rabattcode) sind kein
        // Kauf fuer die Werbeauswertung und werden nicht gemeldet.
        if (purchaseRequest.total > 0 && !sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, "1");
          const w = window as unknown as { dataLayer?: unknown[] };
          w.dataLayer = w.dataLayer || [];
          w.dataLayer.push({
            event: "purchase_confirmed",
            transaction_id: purchaseRequest.id,
            // ACHTUNG Namensfalle: "event_id" ist hier die Clubscale-
            // Veranstaltung (die Party), NICHT die Meta-Deduplizierungs-ID.
            // Alle Kaeufe derselben Party teilen sich diesen Wert.
            event_id: purchaseRequest.eventID,
            // Deduplizierungs-ID fuer Meta: eindeutig je Bestellung und
            // identisch mit event_id in /api/track/meta-purchase. Das
            // Meta-Pixel-Tag im GTM muss sein Feld "eventID" auf DIESE
            // Variable legen, sonst dedupliziert Meta nicht.
            meta_event_id: purchaseRequest.id,
            value: Math.round(purchaseRequest.total) / 100,
            currency: "EUR",
          });

          // Zusaetzlich serverseitig an Meta (Conversions API), damit Kaeufe
          // auch bei Safari/Blockern zaehlen. Nur mit Marketing-Einwilligung.
          if (getStoredConsent()?.marketing) {
            fetch("/api/track/meta-purchase", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ purchaseRequestId, secret }),
              keepalive: true,
            }).catch(() => {});
          }
        }
      } catch {
        // Tracking darf die Bestaetigung nie stoeren.
      }
    }
  }, [purchaseRequest, purchaseRequestId, secret]);

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;

    const poll = async () => {
      try {
        const data = await getPurchaseRequest(purchaseRequestId, secret);
        if (cancelled) return;
        setPurchaseRequest(data.purchaseRequest);
        attempts += 1;
        if (data.purchaseRequest.status === "PENDING" && attempts < 10) {
          setTimeout(poll, 1500);
        }
      } catch {
        if (!cancelled) {
          setError("Der Bestellstatus konnte nicht geladen werden.");
        }
      }
    };

    poll();
    return () => {
      cancelled = true;
    };
  }, [purchaseRequestId, secret]);

  const downloadPdf = async () => {
    const res = await fetch(ticketsPdfUrl(purchaseRequestId), {
      headers: { "X-Purchaserequest-Secret": secret },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tickets.pdf";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (error) {
    return <p className="text-sm text-red-500">{error}</p>;
  }

  if (!purchaseRequest) {
    return <p className="text-sm text-foreground/50">Lädt...</p>;
  }

  if (purchaseRequest.status === "SUCCEEDED") {
    return (
      <div className="rounded-2xl border border-foreground/10 p-6 sm:p-8">
        <h1 className="text-2xl font-black uppercase text-accent-lime">
          Zahlung erfolgreich
        </h1>
        <p className="mt-3 text-sm text-foreground/70">
          Deine Tickets wurden an {purchaseRequest.mailRequest} geschickt.
        </p>
        <button
          type="button"
          onClick={downloadPdf}
          className="mt-6 w-full rounded-lg bg-accent-lime px-8 py-3 text-sm font-black uppercase tracking-wide text-black transition-transform hover:scale-105"
        >
          <FlipText text="Tickets als PDF herunterladen" />
        </button>
        <Link
          href="/"
          className="mt-4 block text-center text-xs text-foreground/30 hover:text-foreground/60"
        >
          Zur Startseite
        </Link>
      </div>
    );
  }

  if (purchaseRequest.status === "CANCELLED") {
    return (
      <div className="rounded-2xl border border-foreground/10 p-6 sm:p-8">
        <h1 className="text-2xl font-black uppercase text-foreground">
          Reservierung abgelaufen
        </h1>
        <p className="mt-3 text-sm text-foreground/70">
          Deine Ticket-Reservierung ist abgelaufen. Bitte starte den Kauf neu.
        </p>
        <Link
          href="/events"
          className="mt-6 block rounded-lg bg-accent-lime px-8 py-3 text-center text-sm font-black uppercase tracking-wide text-black"
        >
          <FlipText text="Zurück zu den Events" />
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-foreground/10 p-6 sm:p-8">
      <h1 className="text-2xl font-black uppercase text-foreground">
        Zahlung wird verarbeitet...
      </h1>
      <p className="mt-3 text-sm text-foreground/70">
        Einen Moment, wir bestätigen deine Zahlung.
      </p>
    </div>
  );
}
