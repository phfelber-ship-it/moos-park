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

// --- Eventlocation-Bereich (EventLayout) ---------------------------------
// Zusaetzliche dataLayer-Ereignisse fuer die Segmentierung des
// Eventbereichs. Wie trackLead: keine personenbezogenen Daten, nur
// Bereich/Seite/Formular. Bestehende Ereignisse bleiben unveraendert.
//   event_view_content -> Meta "ViewContent" (Seite/Angebot angesehen)
//   event_form_start   -> Meta "FormStart" (erstes Feld angeklickt)
// Das Lead-Ereignis bleibt lead_submit (nur nach erfolgreichem Absenden).
// Im GTM-Container muessen Trigger dafuer noch angelegt werden - ohne sie
// sind die Pushes folgenlos (siehe docs/event-layout.md).

function pushEventArea(payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    const w = window as DataLayerWindow;
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ site_area: "eventlocation", ...payload });
  } catch {
    // Tracking darf nie die Seite beeintraechtigen.
  }
}

export function trackEventViewContent(contentName: string, path: string) {
  pushEventArea({
    event: "event_view_content",
    content_name: contentName,
    content_path: path,
  });
}

export function trackEventFormStart(formName: string, path: string) {
  pushEventArea({
    event: "event_form_start",
    form_name: formName,
    content_path: path,
  });
}
