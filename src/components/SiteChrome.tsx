"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MinimalFooter from "@/components/MinimalFooter";
import FloatingWhatsAppButton from "@/components/FloatingWhatsAppButton";
import CookieConsent from "@/components/CookieConsent";
import dynamic from "next/dynamic";
import { isEventArea } from "@/lib/event-area";

// Event-Layout wird nur auf Eventlocation-Seiten geladen: so landen seine
// Schrift und sein Code nicht im Bundle der Club-Seiten.
const EventChrome = dynamic(() => import("@/components/event/EventChrome"));

// Reine Landingpages (z.B. /event-experience) laufen bewusst ohne Header
// und WhatsApp-Button - keine Navigation, die vom Anmeldeformular ablenkt
// oder von der Seite wegfuehrt. Statt des vollen Footers gibt es dort nur
// den schlanken MinimalFooter (Logo, Impressum, Datenschutz). Cookie-Banner
// bleibt ueberall bestehen. /admin hat bereits seine eigene AdminTopBar
// (siehe app/admin/layout.tsx) - die oeffentliche Hauptnavigation braucht
// es dort nicht zusaetzlich.
const NO_HEADER_PREFIXES = ["/event-experience", "/admin", "/abmelden"];

export default function SiteChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Eventlocation-Bereich: komplett eigenes Layout (Navigation, Footer,
  // Farbwelt) - nie Club-Header/-Footer. Siehe lib/event-area.ts.
  if (isEventArea(pathname)) {
    return <EventChrome>{children}</EventChrome>;
  }

  const noHeader = NO_HEADER_PREFIXES.some(
    (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`)
  );

  if (noHeader) {
    return (
      <>
        <main className="flex-1">{children}</main>
        <MinimalFooter />
        <CookieConsent />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingWhatsAppButton />
      <CookieConsent />
    </>
  );
}
