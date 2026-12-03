"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import FlipText from "@/components/FlipText";

export type Consent = {
  necessary: true;
  statistics: boolean;
  marketing: boolean;
};

type StoredConsent = Consent & { savedAt: number };

const STORAGE_KEY = "cookie-consent";
export const CONSENT_EVENT = "cookie-consent-updated";
export const OPEN_EVENT = "cookie-consent-open";

// Oeffnet das Banner erneut (Link "Cookie-Einstellungen" im Footer).
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

// Laufzeit der Entscheidung, bevor wir erneut fragen. Bei "nur notwendige"
// speichern wir keinerlei Statistik-/Marketing-Cookies, daher reicht hier
// eine kurze Frist (24h) statt einer echten Speicherfrist wie bei Zustimmung
// (24 Monate, ueblicher Richtwert fuer Cookie-Consent-Banner).
const ACCEPT_TTL_MS = 24 * 30 * 24 * 60 * 60 * 1000; // 24 Monate
const REJECT_TTL_MS = 24 * 60 * 60 * 1000; // 24 Stunden

function ttlFor(consent: Consent): number {
  return consent.statistics || consent.marketing ? ACCEPT_TTL_MS : REJECT_TTL_MS;
}

export function getStoredConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as Partial<StoredConsent>;
    // Aeltere gespeicherte Entscheidungen ohne Zeitstempel (vor diesem
    // Ablauf-Mechanismus) gelten als abgelaufen - Banner erscheint erneut,
    // statt auf unbestimmte Zeit von einer alten Entscheidung auszugehen.
    if (typeof stored.savedAt !== "number") return null;
    if (Date.now() - stored.savedAt > ttlFor(stored as Consent)) return null;
    return stored as Consent;
  } catch {
    return null;
  }
}

function saveConsent(consent: Consent) {
  const previous = getStoredConsent();
  const stored: StoredConsent = { ...consent, savedAt: Date.now() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: consent }));

  // Widerruf: bereits geladene Tracker (GTM, Meta Pixel) lassen sich nicht
  // zuverlaessig im laufenden Seitenaufruf abschalten - daher Meta-Pixel
  // widerrufen und die Seite neu laden, damit nichts weiterlaeuft.
  const revoked =
    previous &&
    ((previous.statistics && !consent.statistics) ||
      (previous.marketing && !consent.marketing));
  if (revoked) {
    try {
      const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
      if (!consent.marketing && typeof fbq === "function") {
        fbq("consent", "revoke");
      }
    } catch {
      // egal - Reload folgt ohnehin
    }
    window.location.reload();
    return;
  }

  // Erweiterung: War der Tag Manager schon geladen (Statistik war an) und
  // kommt jetzt Marketing dazu, wuerden die Meta-Tags erst beim naechsten
  // Seitenaufruf feuern - der Tag Manager holt blockierte Tags nicht nach.
  // Ein einmaliges Neuladen sorgt dafuer, dass der Seitenaufruf sofort zaehlt.
  const marketingAdded =
    previous &&
    previous.statistics &&
    !previous.marketing &&
    consent.marketing;
  if (marketingAdded) {
    window.location.reload();
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [details, setDetails] = useState(false);
  const [statistics, setStatistics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    // Bewusst SSR-sicher: Banner startet ausgeblendet (Server-Render) und
    // wird nur nach dem Mount anhand von localStorage eingeblendet, um
    // Hydration-Mismatches zu vermeiden.
    if (!getStoredConsent()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    const open = () => {
      const stored = getStoredConsent();
      setStatistics(stored ? stored.statistics : false);
      setMarketing(stored ? stored.marketing : false);
      setDetails(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  if (!visible) return null;

  const acceptAll = () => {
    saveConsent({ necessary: true, statistics: true, marketing: true });
    setVisible(false);
  };

  const rejectAll = () => {
    saveConsent({ necessary: true, statistics: false, marketing: false });
    setVisible(false);
  };

  const saveSelection = () => {
    saveConsent({ necessary: true, statistics, marketing });
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie-Einstellungen"
      className="fixed inset-x-0 bottom-0 z-50 max-h-[92vh] overflow-y-auto border-t border-foreground/10 bg-background/95 p-5 shadow-[0_-12px_40px_rgba(0,0,0,0.35)] backdrop-blur sm:p-6"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
        <div className="md:max-w-xl">
          <p className="text-sm font-black uppercase tracking-wide text-foreground">
            🍪 Für dein bestes Erlebnis
          </p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/70">
            Mit Cookies zeigen wir dir passende Events und verbessern unsere
            Website für dich. Dafür nutzen wir Dienste von Google, Meta und TikTok.{" "}
            <Link
              href="/datenschutz"
              className="font-bold text-foreground/80 underline"
            >
              (Datenschutz)
            </Link>
          </p>

          {details && (
            <div className="mt-4 flex flex-col divide-y divide-foreground/10 rounded-xl border border-foreground/10 text-sm">
              <div className="flex items-start justify-between gap-4 p-4 opacity-70">
                <div>
                  <p className="font-black text-foreground">Notwendig</p>
                  <p className="mt-1 text-xs leading-relaxed text-foreground/60">
                    Grundlegende Funktionen der Website, zum Beispiel
                    Ticketkauf und Speichern deiner Cookie-Auswahl. Immer
                    aktiv.
                  </p>
                </div>
                <span className="shrink-0 text-xs font-black uppercase tracking-wide text-foreground/50">
                  Immer aktiv
                </span>
              </div>
              <div className="flex items-start justify-between gap-4 p-4">
                <div>
                  <p className="font-black text-foreground">Statistik</p>
                  <p className="mt-1 text-xs leading-relaxed text-foreground/60">
                    Google Analytics, Google Tag Manager und Metricool helfen
                    uns zu verstehen, wie die Website genutzt wird.
                  </p>
                </div>
                <Toggle
                  label="Statistik"
                  checked={statistics}
                  onChange={setStatistics}
                />
              </div>
              <div className="flex items-start justify-between gap-4 p-4">
                <div>
                  <p className="font-black text-foreground">Marketing</p>
                  <p className="mt-1 text-xs leading-relaxed text-foreground/60">
                    Meta Pixel (Facebook und Instagram), TikTok Pixel und
                    Google Ads: zeigen uns, ob unsere Werbung wirkt, und
                    helfen, dir passende Events zu zeigen.
                  </p>
                </div>
                <Toggle
                  label="Marketing"
                  checked={marketing}
                  onChange={setMarketing}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex w-full flex-col items-stretch gap-2 md:w-72 md:shrink-0">
          <button
            onClick={acceptAll}
            className="rounded-lg bg-accent-lime px-6 py-3.5 text-sm font-black uppercase tracking-wide text-black transition-transform hover:scale-[1.02]"
          >
            <FlipText text="Alle akzeptieren" />
          </button>
          {/* "Nur essenzielle" ist ein vollwertiger Knopf in gleicher Hoehe
              wie "Cookies anpassen", damit Ablehnen genauso leicht bleibt
              wie Akzeptieren. */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={rejectAll}
              className="rounded-lg border border-white/40 bg-neutral-900 px-3 py-2 text-[11px] font-normal uppercase tracking-wide text-white transition-colors hover:border-white"
            >
              <FlipText text="Nur essenzielle" />
            </button>
            {details ? (
              <button
                onClick={saveSelection}
                className="rounded-lg border border-white/40 bg-neutral-900 px-3 py-2 text-[11px] font-normal uppercase tracking-wide text-white transition-colors hover:border-white"
              >
                <FlipText text="Auswahl speichern" />
              </button>
            ) : (
              <button
                onClick={() => setDetails(true)}
                className="rounded-lg border border-white/40 bg-neutral-900 px-3 py-2 text-[11px] font-normal uppercase tracking-wide text-white transition-colors hover:border-white"
              >
                <FlipText text="Cookies anpassen" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? "bg-accent-lime" : "bg-foreground/25"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
          checked ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}
