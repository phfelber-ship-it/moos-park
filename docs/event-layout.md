# moos.park EVENTLOCATION – technische Entscheidungen

Stand: erste Version (Branch `feature/event-layout`). Nicht live, nur per Vercel-Preview testen.

## Ist-Analyse
- Next.js 16 (App Router, Turbopack), React 19, Tailwind 4, Deployment über Vercel (Push auf `main` = sofort live, siehe AGENTS.md).
- Ein Root-Layout (`app/layout.tsx`) → `SiteChrome` entscheidet per Pfad über Header/Footer.
- Tracking: GTM `GTM-5WX2BJ9J`, wird erst nach Cookie-Einwilligung geladen (`GoogleTagManager.tsx`). Meta-Pixel läuft über GTM. Leads: `lib/track-lead.ts` → `lead_submit`.
- Formular-Backend: `/api/firmenanfrage` (Validierung, Rate-Limit, Honeypot, Lead im Firmen-CRM, Mail Clubscale + SMTP an Zieladresse aus dem Adminpanel).
- **`/firmenevents` existierte bereits** (Template `LocationLandingTemplate`, Club-Layout). Sie wurde ersetzt; Canonical, Titel-Thema, FAQ-Inhalte und Sitemap-Eintrag bleiben.

## Zwei Layouts
- Club: unverändert (`Header`, `Footer`, `FloatingWhatsAppButton`).
- Event: `components/event/EventChrome.tsx` (eigene Navigation, eigener Footer, eigene Farbwelt über `.event-theme` in `globals.css`, Serifenschrift Fraunces nur dort).
- Umschaltung: `lib/event-area.ts` (`EVENT_AREA_PREFIXES`). `SiteChrome` hat nur einen zusätzlichen Early-Return; `EventChrome` wird per `next/dynamic` geladen, damit Club-Seiten nichts davon ausliefern.
- Logo → `EVENT_HOME` (nie Club). Cookie-Banner bleibt unverändert und liegt außerhalb des Event-Themes.
- Nav-Einträge mit `live: false` sind ausgeblendet, bis die Seite existiert (keine toten Links).

## Neue Seite ergänzen
1. Pfad in `EVENT_AREA_PREFIXES` aufnehmen, Nav-Eintrag auf `live: true`.
2. Seite unter `app/<pfad>/page.tsx` mit `EventRequestForm` (`source` setzen) und `EventViewContent`.
3. Pfad in `app/sitemap.ts` (`STATIC_ROUTES`) eintragen.

## Formular & Tracking
- `EventRequestForm` nutzt `/api/firmenanfrage`. Raum, Leistungen, Quelle und UTM/fbclid/gclid werden in `requestedServices`/`message` übergeben (keine Schema-Änderung).
- dataLayer-Ereignisse (keine personenbezogenen Daten):
  - `event_view_content` (Seitenaufruf Eventbereich)
  - `event_form_start` (erster Fokus im Formular, einmal je Seitenaufruf)
  - `lead_submit` (bestehend, nur nach erfolgreicher API-Antwort)
  - alle neuen mit `site_area: "eventlocation"`.
- **Offen im GTM:** Trigger/Tags für `event_view_content` (Meta ViewContent) und `event_form_start` (Meta FormStart) anlegen. Ohne sie sind die Pushes folgenlos. Segmentierung Club/Event im Meta-Zielgruppen-Manager über URL-Pfade (`/firmenevents`, später `/hochzeiten` …), Club-Zielgruppen nicht anfassen.

## Zahlen
- Raumdaten kommen aus `lib/rooms.ts` (eine Quelle, Maximalwerte je Raum, nie addiert).
- Gesamtkapazität: `TOTAL_CAPACITY` in `lib/event-area.ts` = 2.300 (bisher veröffentlicht). Auftrag nennt 2.396 → vor Veröffentlichung mit genehmigter Belegung abgleichen und dort ändern.

## Noch nicht gebaut
Weitere Eventseiten (/hochzeiten, /weihnachtsfeiern, /sommerfeste, /geburtstage, /tagungen, /messen, /raeume, /kontakt-eventlocation), Landingpages `/lp/*` (Reservierung im Layout vorhanden: reduzierte Navigation).
