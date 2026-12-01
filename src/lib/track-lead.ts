// "Anfrage abgeschickt" fuer die Werbe-Auswertung (Meta-Lead).
//
// Schiebt ein Ereignis in den dataLayer des Google Tag Managers. Der GTM
// wird erst nach Einwilligung geladen (siehe GoogleTagManager.tsx) - ohne
// Einwilligung bleibt der dataLayer-Eintrag folgenlos, es wird nichts an
// Dritte gesendet.
//
// Bewusst KEINE personenbezogenen Daten (Name, E-Mail, Telefon, Firma,
// Nachricht) im Ereignis: nur welches Formular und fuer welche Zielgruppe.
// Im GTM: Trigger "Benutzerdefiniertes Ereignis" = lead_submit, Bedingung
// lead_type = firma, feuert das Meta-Ereignis "Lead" am Pixel AllPages
// (ein gemeinsamer Pixel; Firmen werden ueber Zielgruppen nach URL getrennt).

export type LeadForm =
  | "firmenevents"
  | "eventlocation"
  | "veranstaltungsanfrage"
  | "event_experience";

type DataLayerWindow = Window & { dataLayer?: unknown[] };

export function trackLead(form: LeadForm) {
  if (typeof window === "undefined") return;
  try {
    const w = window as DataLayerWindow;
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({
      event: "lead_submit",
      form_name: form,
      lead_type: "firma",
    });
  } catch {
    // Tracking darf nie das Absenden der Anfrage beeintraechtigen.
  }
}
