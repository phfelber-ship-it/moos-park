// Zentrale Konfiguration des Bereichs "moos.park EVENTLOCATION".
//
// Der Eventbereich laeuft mit einem eigenen Layout (EventChrome) statt dem
// Club-Layout (Header/Footer/WhatsApp-Button). Welche Pfade dazugehoeren,
// steht ausschliesslich hier - SiteChrome fragt isEventArea() ab. Der
// Club-Bereich bleibt dadurch unveraendert: Alles, was NICHT in
// EVENT_AREA_PREFIXES steht, rendert wie bisher.

// Startseite des Eventbereichs. Solange es keine eigene Event-Startseite
// gibt, ist /firmenevents der Einstieg; das Logo fuehrt nie zum Club.
export const EVENT_HOME = "/firmenevents";

// Pfade, die das EventLayout nutzen. Neue Eventseiten (/hochzeiten,
// /weihnachtsfeiern, ...) hier ergaenzen, sobald sie gebaut sind.
export const EVENT_AREA_PREFIXES = ["/firmenevents"];

// Werbe-Landingpages bekommen spaeter eine reduzierte Navigation
// (nur Logo + ein CTA). Prefixe schon jetzt reserviert, damit sie nie im
// Club-Layout landen.
export const EVENT_LP_PREFIXES = ["/lp"];

export function isEventArea(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return [...EVENT_AREA_PREFIXES, ...EVENT_LP_PREFIXES].some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}

export function isEventLandingPage(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return EVENT_LP_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}

// Navigation des Eventbereichs. "live: false" blendet Eintraege aus, solange
// die Zielseite noch nicht existiert - so entstehen keine toten Links.
export type EventNavItem = { href: string; label: string; live: boolean };

export const EVENT_NAV: EventNavItem[] = [
  { href: "/firmenevents", label: "Firmenevents", live: true },
  { href: "/firmenevents#raeume", label: "Räume", live: true },
  { href: "/firmenevents#gastronomie", label: "Gastronomie", live: true },
  { href: "/firmenevents#technik", label: "Technik", live: true },
  { href: "/firmenevents#faq", label: "Fragen", live: true },
  { href: "/hochzeiten", label: "Hochzeiten", live: false },
  { href: "/weihnachtsfeiern", label: "Weihnachtsfeiern", live: false },
  { href: "/sommerfeste", label: "Sommerfeste", live: false },
  { href: "/geburtstage", label: "Geburtstage", live: false },
  { href: "/tagungen", label: "Tagungen", live: false },
  { href: "/messen", label: "Messen", live: false },
];

export const EVENT_CONTACT = {
  phone: "08253 7576",
  phoneHref: "tel:+4982537576",
  email: "kontakt@moos-park.de",
  street: "Rudolf-Diesel-Straße 23",
  zip: "86554",
  city: "Pöttmes",
};

// Gesamtkapazitaet: bisher auf der Seite veroeffentlicht = 2.300. Der
// Projektauftrag nennt 2.396 "vor Veroeffentlichung mit genehmigter
// Belegung abgleichen". Bis das geklaert ist, bleibt der bereits live
// genannte, konservativere Wert - an EINER Stelle aenderbar.
export const TOTAL_CAPACITY = 2300;
export const TOTAL_CAPACITY_LABEL = "2.300";
