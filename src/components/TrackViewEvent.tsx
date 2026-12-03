"use client";

import { useEffect, useRef } from "react";

// "Event angesehen" fuer die Werbe-Auswertung: Meldet einmal je Aufruf der
// Event-Seite, welches Event gezeigt wird (dataLayer-Ereignis view_event).
// Im Tag Manager wird daraus das Meta-Ereignis ViewContent mit der Event-ID
// als content_ids. Grundlage fuer Zielgruppen "Event X angesehen, nicht
// gekauft". Keine personenbezogenen Daten.
//
// Wichtig fuer die Reihenfolge: Der Tag Manager wird erst nach der
// Einwilligung geladen. Wuerde view_event schon beim ersten Rendern in den
// dataLayer gelegt (vor dem Laden des Tag Managers und vor der
// Einwilligungs-Meldung), verarbeitet der Tag Manager es ohne Einwilligung und
// das ViewContent-Tag (verlangt ad_storage) feuert nie - genau bei Besuchern,
// die direkt aus der Werbung auf der Event-Seite landen. Deshalb wird erst
// gemeldet, wenn der Tag Manager geladen ist. Ohne Einwilligung bleibt das
// aus, es wird dann nichts gesendet.
const POLL_MS = 300;
const MAX_TRIES = 100; // ca. 30 Sekunden, falls die Einwilligung erst spaeter kommt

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

    const tryPush = (): boolean => {
      try {
        const w = window as unknown as {
          dataLayer?: unknown[];
          google_tag_manager?: unknown;
        };
        // Tag Manager noch nicht geladen (keine Einwilligung oder noch am Laden).
        if (!w.google_tag_manager) return false;
        w.dataLayer = w.dataLayer || [];
        w.dataLayer.push({
          event: "view_event",
          event_id: eventId,
          event_name: eventName,
        });
        sent.current = true;
        return true;
      } catch {
        // Tracking darf die Seite nie stoeren.
        return true;
      }
    };

    if (tryPush()) return;

    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      if (tryPush() || tries >= MAX_TRIES) {
        window.clearInterval(timer);
      }
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [eventId, eventName]);

  return null;
}
