"use client";

import { useEffect } from "react";
import { trackEventViewContent } from "@/lib/track-lead";

// Meldet einmal pro Seitenaufruf "Inhalt angesehen" fuer den Eventbereich
// (dataLayer-Ereignis event_view_content, siehe lib/track-lead.ts).
export default function EventViewContent({
  name,
  path,
}: {
  name: string;
  path: string;
}) {
  useEffect(() => {
    trackEventViewContent(name, path);
  }, [name, path]);
  return null;
}
