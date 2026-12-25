// Merkt sich, ueber welche bezahlte Anzeige jemand gekommen ist, um Kaeufe
// spaeter zuordnen zu koennen. Gespeichert wird nur mit Marketing-
// Einwilligung; vorher liegt der Wert nur im Arbeitsspeicher der Seite.
import { getStoredConsent } from "@/components/CookieConsent";

export type AdAttribution = {
  source: string;
  campaign: string;
  content: string;
  clickedAt: number;
};

const KEY = "ad-attribution";
const TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 Tage, letzter Anzeigenklick zaehlt

let pending: AdAttribution | null = null;

// Nur Links mit utm_medium=paid gelten als Anzeige.
export function readFromUrl(search: string): AdAttribution | null {
  const p = new URLSearchParams(search);
  const campaign = p.get("utm_campaign");
  if (p.get("utm_medium") !== "paid" || !campaign) return null;
  return {
    source: (p.get("utm_source") ?? "").slice(0, 100),
    campaign: campaign.slice(0, 200),
    content: (p.get("utm_content") ?? "").slice(0, 200),
    clickedAt: Date.now(),
  };
}

export function captureAttribution(search: string) {
  pending = readFromUrl(search) ?? pending;
  persistAttribution();
}

export function persistAttribution() {
  try {
    if (!getStoredConsent()?.marketing) {
      localStorage.removeItem(KEY);
      return;
    }
    if (pending) localStorage.setItem(KEY, JSON.stringify(pending));
  } catch {
    // Tracking darf die Seite nie stoeren.
  }
}

export function getAttribution(): AdAttribution | null {
  try {
    if (!getStoredConsent()?.marketing) return null;
    const stored = JSON.parse(localStorage.getItem(KEY) ?? "null") as AdAttribution | null;
    if (!stored || Date.now() - stored.clickedAt > TTL_MS) return null;
    return stored;
  } catch {
    return null;
  }
}
