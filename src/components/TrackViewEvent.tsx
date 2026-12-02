"use client";

import { useEffect, useRef } from "react";

// "Event angesehen" fuer die Werbe-Auswertung: Meldet einmal je Aufruf der
// Event-Seite, welches Event gezeigt wird (dataLayer-Ereignis view_event).
// Im Tag Manager wird daraus das Meta-Ereignis ViewContent mit der Event-ID
// als content_ids. Grundlage fuer Zielgruppen "Event X angesehen, nicht
// gekauft". Ohne Einwilligung wird der GTM nicht geladen, der Eintrag bleibt
// dann folgenlos. Keine personenbezogenen Daten.
export default function TrackViewEvent({
  eventId,
  eventName,
}: {
  eventId: string;
  eventName: string;
}) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    try {
      const w = window as unknown as { dataLayer?: unknown[] };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({
        event: "view_event",
        event_id: eventId,
        event_name: eventName,
      });
    } catch {
      // Tracking darf die Seite nie stoeren.
    }
  }, [eventId, eventName]);

  return null;
}
