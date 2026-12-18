import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import EventRequestForm from "@/components/event/EventRequestForm";
import EventViewContent from "@/components/event/EventViewContent";
import { ROOMS } from "@/lib/rooms";
import {
  EVENT_CONTACT,
  TOTAL_CAPACITY,
  TOTAL_CAPACITY_LABEL,
} from "@/lib/event-area";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://moos-park-hmd7.vercel.app";

export const metadata = {
  alternates: { canonical: "/firmenevents" },
  title: "Firmenevents Bayern – Weihnachtsfeier, Sommerfest & Tagung | moos.park",
  description:
    "Firmenevents in Pöttmes zwischen Augsburg und Ingolstadt: Weihnachtsfeier, Sommerfest, Jubiläum oder Tagung – mit eigener Gastronomie, Technik und Platz für große Gruppen.",
  openGraph: {
    title: "Firmenevents Bayern | moos.park Eventlocation",
    description:
      "Weihnachtsfeier, Sommerfest, Jubiläum oder Tagung – eigene Gastronomie, Technik und Räume für große Gruppen in Pöttmes.",
    url: "/firmenevents",
    type: "website",
    locale: "de_DE",
    images: ["/images/eventlocation-hero.png"],
  },
};

const VISIBLE_ROOMS = ROOMS.filter((r) => r.slug !== "bar");

const TRUST = [
  "Veranstaltungserfahrung seit 1994",
  "Eigene Gastronomie",
  "Kostenloser Parkplatz",
  "Exklusivbuchung möglich",
];

type Occasion = {
  id: string;
  title: string;
  text: string;
  points: string[];
  image: string;
  alt: string;
};

const OCCASIONS: Occasion[] = [
  {
    id: "firmenfeiern",
    title: "Firmenfeiern & Mitarbeiterveranstaltungen",
    text: "Ein Abend für das ganze Team: Wir stellen Räume, Gastronomie und Technik. Sie entscheiden, wie festlich, locker oder groß es werden soll.",
    points: [
      "Räume für kleine Teams bis zu großen Belegschaften",
      "Bühne sowie Licht- und Tontechnik vor Ort",
      "Ein Ansprechpartner von der Planung bis zum Abschluss",
    ],
    image: "/images/rooms/mainhalle-1.jpg",
    alt: "Main-Halle im moos.park mit Bühne und Beleuchtung für Firmenfeiern",
  },
  {
    id: "weihnachtsfeiern",
    title: "Weihnachtsfeiern",
    text: "Vom Menü bis zur Tanzfläche: Die Weihnachtsfeier Ihres Unternehmens an einem Ort, ohne Anfahrtswege zwischen Essen und Feier. Beliebte Termine sind früh vergeben, eine frühe Anfrage lohnt sich.",
    points: [
      "Menü, Buffet oder Fingerfood aus eigener Küche",
      "Bar und Getränke im Haus",
      "Garderobe im Foyer",
    ],
    image: "/images/rooms/foyer-1.jpg",
    alt: "Foyer im moos.park für Empfang und Garderobe bei Weihnachtsfeiern",
  },
  {
    id: "sommerfeste",
    title: "Sommerfeste",
    text: "Die Terrasse bietet 460 m² unter freiem Himmel, dazu die Hallen als Rückzugsort bei jedem Wetter. So bleibt Ihr Sommerfest planbar.",
    points: [
      "Terrasse für bis zu 720 Personen stehend",
      "Hallen als wettersichere Ergänzung",
      "Kostenloser Parkplatz für alle Gäste",
    ],
    image: "/images/rooms/terrasse-1.jpg",
    alt: "Terrasse des moos.park für Sommerfeste und Firmenfeiern im Freien",
  },
  {
    id: "firmenjubilaeen",
    title: "Firmenjubiläen",
    text: "Ein Jubiläum darf gesehen werden: mit Empfang im Foyer, Programm auf der Bühne und Raum für Kunden, Partner und Belegschaft.",
    points: [
      "Empfang im Foyer, Programm in der Halle",
      "Beleuchtung lässt sich auf Ihre Firmenfarben abstimmen",
      "Exklusivbuchung für einen Abend ganz nach Ihren Regeln",
    ],
    image: "/images/rooms/mainhalle-4.jpg",
    alt: "Festlich beleuchtete Halle im moos.park für Firmenjubiläen",
  },
  {
    id: "tagungen",
    title: "Tagungen & Präsentationen",
    text: "Vorträge, Produktpräsentationen oder Kick-offs: Bühne, Beamer und Tontechnik sind vorhanden, die Gastronomie versorgt Ihre Teilnehmer.",
    points: [
      "Bühne, Beamer und Tontechnik",
      "Verpflegung durch die hauseigene Gastronomie",
      "Bestuhlung nach Ihrem Konzept",
    ],
    image: "/images/rooms/lounge-1.jpg",
    alt: "Kleine Halle im moos.park für Tagungen und Präsentationen",
  },
];

const GALLERY = [
  { src: "/images/rooms/mainhalle-2.jpg", alt: "Main-Halle mit Galerie im moos.park" },
  { src: "/images/rooms/terrasse-2.jpg", alt: "Terrasse im moos.park" },
  { src: "/images/rooms/chillout-1.jpg", alt: "Chillout-Bereich im moos.park" },
  { src: "/images/rooms/mainhalle-6.jpg", alt: "Bühne und Tanzfläche in der Main-Halle" },
  { src: "/images/rooms/lounge-2.jpg", alt: "Kleine Halle (Lounge) im moos.park" },
  { src: "/images/rooms/pizzeria-1.jpg", alt: "Pizzeria im moos.park" },
];

const FAQ = [
  {
    q: "Für welche Firmenevents ist moos.park geeignet?",
    a: "Für Weihnachtsfeiern, Betriebsfeste, Sommerfeste, Firmenjubiläen, Kick-offs, Produktpräsentationen, Tagungen und Kundenevents.",
  },
  {
    q: "Wie viele Personen passen in die Location?",
    a: `Im gesamten Haus inklusive Terrasse bis zu ${TOTAL_CAPACITY_LABEL} Gäste. Die Räume haben jeweils eigene Maximalwerte (zum Beispiel Main-Halle mit Galerie bis zu 750 Personen) und lassen sich nicht einfach addieren. Wie viele Gäste bei Ihrem Konzept zulässig sind, klären wir gemeinsam in der Planung.`,
  },
  {
    q: "Gibt es Catering für Firmenevents?",
    a: "Ja. Die Gastronomie ist im Haus: Menü, Buffet, Fingerfood, Bar und Pizzeria. Ein externer Caterer ist nicht nötig.",
  },
  {
    q: "Welche Technik steht zur Verfügung?",
    a: "Bühne, Licht, Tontechnik und Beamer sind vorhanden. Besondere Anforderungen besprechen wir direkt mit Ihnen.",
  },
  {
    q: "Kann die Location exklusiv gebucht werden?",
    a: "Ja. moos.park kann exklusiv gebucht werden, sodass Ihre Veranstaltung ohne parallele Events stattfindet.",
  },
  {
    q: "Gibt es Parkplätze?",
    a: "Ja, kostenlose Parkplätze stehen für Ihre Gäste zur Verfügung.",
  },
  {
    q: "Wo liegt moos.park und wie komme ich hin?",
    a: `Wir sind in ${EVENT_CONTACT.zip} ${EVENT_CONTACT.city}, ${EVENT_CONTACT.street}, zwischen Augsburg und Ingolstadt. Von Augsburg sind es rund 40 Minuten, von Ingolstadt etwa 35 Minuten.`,
  },
  {
    q: "Wie früh sollte ich anfragen?",
    a: "Für Wochenend-Termine empfehlen wir 6 bis 12 Monate Vorlauf. Weihnachtsfeiern werden von vielen Unternehmen schon im Frühjahr geplant.",
  },
];

function num(s: string): number | null {
  const m = s.replace(/\./g, "").match(/\d+/);
  return m ? Number(m[0]) : null;
}

function buildJsonLd() {
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  const venue = {
    "@context": "https://schema.org",
    "@type": ["EventVenue", "LocalBusiness"],
    "@id": `${SITE_URL}/eventlocation#venue`,
    name: "moos.park Eventlocation",
    description:
      "Eventlocation in Pöttmes mit kombinierbaren Räumen, eigener Gastronomie und Veranstaltungstechnik für Firmenevents, Feiern und Tagungen.",
    url: `${SITE_URL}/firmenevents`,
    image: `${SITE_URL}/images/eventlocation-hero.png`,
    maximumAttendeeCapacity: TOTAL_CAPACITY,
    telephone: "+49 8253 7576",
    email: EVENT_CONTACT.email,
    foundingDate: "1994",
    sameAs: [
      "https://www.facebook.com/mp.poettmes",
      "https://www.instagram.com/moos.park/",
    ],
    geo: {
      "@type": "GeoCoordinates",
      latitude: 48.586268,
      longitude: 11.10787,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: EVENT_CONTACT.street,
      postalCode: EVENT_CONTACT.zip,
      addressLocality: EVENT_CONTACT.city,
      addressRegion: "Bayern",
      addressCountry: "DE",
    },
    amenityFeature: [
      "Bühne",
      "Licht- und Tontechnik",
      "Beamer",
      "Eigene Gastronomie",
      "Kostenloser Parkplatz",
      "Garderobe",
    ].map((name) => ({
      "@type": "LocationFeatureSpecification",
      name,
      value: true,
    })),
    containsPlace: VISIBLE_ROOMS.map((room) => {
      const area = num(room.area);
      const cap = /\d/.test(room.capacity) ? num(room.capacity) : null;
      return {
        "@type": "Room",
        name: room.name,
        description: room.text,
        ...(area
          ? {
              floorSize: {
                "@type": "QuantitativeValue",
                value: area,
                unitCode: "MTK",
              },
            }
          : {}),
        ...(cap ? { maximumAttendeeCapacity: cap } : {}),
      };
    }),
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "moos.park Eventlocation",
        item: `${SITE_URL}/firmenevents`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Firmenevents",
        item: `${SITE_URL}/firmenevents`,
      },
    ],
  };
  return [faq, venue, breadcrumb];
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-black uppercase tracking-[0.24em] text-[var(--event-brass)]">
      {children}
    </p>
  );
}

function CtaButton({
  children,
  variant = "brass",
}: {
  children: React.ReactNode;
  variant?: "brass" | "ghost";
}) {
  const base =
    "inline-flex items-center justify-center rounded-full px-7 py-3.5 text-xs font-black uppercase tracking-[0.14em] transition-transform hover:scale-105";
  const style =
    variant === "brass"
      ? "bg-[var(--event-brass)] text-[var(--event-forest-deep)]"
      : "border border-white/50 text-white";
  return (
    <a
      href={variant === "brass" ? "#anfrage" : "#raeume"}
      className={`${base} ${style}`}
    >
      {children}
    </a>
  );
}

export default function FirmeneventsPage() {
  return (
    <div>
      {buildJsonLd().map((ld, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      ))}
      <EventViewContent name="Firmenevents" path="/firmenevents" />

      {/* 1+2. Hero mit Anfrage-Button im sichtbaren Bereich */}
      <section className="relative flex min-h-[88vh] items-end overflow-hidden text-white">
        <Image
          src="/images/eventlocation-hero.png"
          alt="Große Halle im moos.park mit Bühne und Lichtinszenierung"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--event-forest-deep)] via-[var(--event-forest-deep)]/55 to-black/20" />
        <div className="relative z-10 mx-auto w-full max-w-[77rem] px-6 pb-16 pt-32 sm:pb-24">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-[var(--event-sage)]">
            Firmenevents · Pöttmes · Bayern
          </p>
          <h1 className="event-serif mt-4 max-w-3xl text-4xl leading-[1.05] sm:text-6xl">
            Firmenevents in Bayern
            <span className="mt-3 block text-2xl text-[var(--event-sage)] sm:text-4xl">
              Eine Location. Unzählige Möglichkeiten.
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            Weihnachtsfeier, Sommerfest, Jubiläum oder Tagung: Räume, Gastronomie
            und Technik aus einer Hand, zwischen Augsburg und Ingolstadt.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <CtaButton>Anfrage senden</CtaButton>
            <CtaButton variant="ghost">Räume ansehen</CtaButton>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/75">
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--event-brass)]" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Einfuehrung */}
      <section className="px-6 py-20 lg:py-28">
        <Reveal className="mx-auto max-w-3xl text-center">
          <Eyebrow>Die Location</Eyebrow>
          <h2 className="event-serif mt-4 text-3xl leading-tight sm:text-5xl">
            Der Rahmen, den Ihr Event braucht.
          </h2>
          <p className="mt-6 text-base leading-relaxed text-foreground/75 sm:text-lg">
            Der moos.park in Pöttmes verbindet mehrere Hallen, eine große
            Terrasse und eigene Gastronomie unter einem Dach. Seit 1994
            richten wir Veranstaltungen aus. Für Ihr Unternehmen bedeutet das:
            ein Ansprechpartner, ein Ort, kein Koordinieren zwischen
            Dienstleistern.
          </p>
        </Reveal>
      </section>

      {/* 4-8. Anlaesse */}
      <section className="px-6 pb-20 lg:pb-28">
        <div className="mx-auto max-w-[77rem] space-y-16 lg:space-y-24">
          {OCCASIONS.map((o, i) => (
            <Reveal key={o.id}>
              <article
                id={o.id}
                className={`grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-14 ${
                  i % 2 ? "lg:[&>div:first-child]:order-2" : ""
                }`}
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
                  <Image
                    src={o.image}
                    alt={o.alt}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="event-serif break-words text-2xl leading-tight [hyphens:auto] sm:text-4xl">
                    {o.title}
                  </h2>
                  <p className="mt-4 leading-relaxed text-foreground/75">
                    {o.text}
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-foreground/80">
                    {o.points.map((p) => (
                      <li key={p} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--event-brass)]" />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#anfrage"
                    className="mt-6 inline-block text-xs font-black uppercase tracking-[0.14em] text-[var(--event-forest)] underline underline-offset-4"
                  >
                    Dafür anfragen
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 9. Raeume und Kapazitaeten */}
      <section
        id="raeume"
        className="scroll-mt-20 bg-[var(--event-paper)] px-6 py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[77rem]">
          <Reveal className="max-w-2xl">
            <Eyebrow>Räume & Kapazitäten</Eyebrow>
            <h2 className="event-serif mt-4 text-3xl leading-tight sm:text-5xl">
              Für jede Gruppengröße der passende Raum.
            </h2>
            <p className="mt-5 text-foreground/70">
              Alle Angaben sind Maximalwerte je Raum (stehend). Die Werte lassen
              sich nicht einfach addieren: Wie viele Gäste für Ihr Konzept
              zulässig sind, hängt von Aufbau und Programm ab. Wir klären das
              gemeinsam mit Ihnen.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {VISIBLE_ROOMS.map((room, i) => (
              <Reveal key={room.slug} delay={i * 0.05}>
                <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-white">
                  {room.images[0] && (
                    <div className="relative aspect-[16/10]">
                      <Image
                        src={room.images[0]}
                        alt={`${room.name} im moos.park`}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-black text-foreground">{room.name}</h3>
                    <p className="mt-1 text-sm font-bold text-[var(--event-forest)]">
                      {room.area} · {room.capacity}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-foreground/65">
                      {room.text}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-sm text-foreground/60">
            Gesamtes Haus inklusive Terrasse: bis zu {TOTAL_CAPACITY_LABEL}{" "}
            Gäste, abhängig von Veranstaltungsart und Aufbau. Exklusivbuchung
            möglich.
          </p>
        </div>
      </section>

      {/* 10. Gastronomie und Catering */}
      <section id="gastronomie" className="scroll-mt-20 px-6 py-20 lg:py-28">
        <Reveal className="mx-auto max-w-3xl text-center">
          <Eyebrow>Gastronomie & Catering</Eyebrow>
          <h2 className="event-serif mt-4 text-3xl leading-tight sm:text-5xl">
            Essen und Trinken aus eigener Hand.
          </h2>
          <p className="mt-6 leading-relaxed text-foreground/75">
            Die Gastronomie gehört zum Haus. Ob Menü, Buffet oder Fingerfood,
            dazu Bar und Pizzeria: Sie bekommen alles aus einer Küche und von
            einem Team. Einen externen Caterer brauchen Sie nicht.
          </p>
          <ul className="mt-8 flex flex-wrap justify-center gap-2">
            {["Menü", "Buffet", "Fingerfood", "Bar", "Pizzeria"].map((t) => (
              <li
                key={t}
                className="rounded-full border border-[var(--event-forest)]/25 px-5 py-2 text-sm font-semibold text-[var(--event-forest)]"
              >
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* 11. Veranstaltungstechnik */}
      <section
        id="technik"
        className="scroll-mt-20 bg-[var(--event-forest-deep)] px-6 py-20 text-white lg:py-28"
      >
        <div className="mx-auto grid max-w-[77rem] items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="text-xs font-black uppercase tracking-[0.24em] text-[var(--event-brass)]">
              Veranstaltungstechnik
            </p>
            <h2 className="event-serif mt-4 text-3xl leading-tight sm:text-5xl">
              Technik, die einfach läuft.
            </h2>
            <p className="mt-5 max-w-lg leading-relaxed text-white/75">
              Bühne, Licht und Ton sind fest im Haus, ebenso ein Beamer für
              Präsentationen. Sie müssen nichts extra buchen und können sich
              auf Ihr Programm konzentrieren. Besondere Wünsche besprechen wir
              vorab direkt mit Ihnen.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <ul className="grid grid-cols-2 gap-4">
              {["Bühne", "Lichttechnik", "Tontechnik", "Beamer"].map((t) => (
                <li
                  key={t}
                  className="rounded-2xl border border-white/15 p-6 text-center text-sm font-bold uppercase tracking-[0.12em]"
                >
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 12. Bildergalerie */}
      <section className="px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-[77rem]">
          <Reveal className="text-center">
            <Eyebrow>Eindrücke</Eyebrow>
            <h2 className="event-serif mt-4 text-3xl sm:text-5xl">
              Ein Blick in die Räume.
            </h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {GALLERY.map((g, i) => (
              <Reveal key={g.src} delay={(i % 3) * 0.05}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                  <Image
                    src={g.src}
                    alt={g.alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, 50vw"
                    className="object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 13. FAQ (native <details>: Text steht im HTML, auch fuer Crawler) */}
      <section id="faq" className="scroll-mt-20 px-6 pb-20 lg:pb-28">
        <div className="mx-auto max-w-3xl">
          <Reveal className="text-center">
            <Eyebrow>Häufige Fragen</Eyebrow>
            <h2 className="event-serif mt-4 text-3xl sm:text-5xl">
              Gut zu wissen.
            </h2>
          </Reveal>
          <div className="mt-10 divide-y divide-foreground/10 rounded-2xl border border-foreground/10 bg-white">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                  {f.q}
                  <span className="text-xl text-[var(--event-brass)] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-foreground/70">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 14. Kontaktformular */}
      <section
        id="anfrage"
        className="scroll-mt-20 bg-[var(--event-paper)] px-6 py-20 lg:py-28"
      >
        <div className="mx-auto grid max-w-[77rem] gap-12 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <Eyebrow>Anfrage</Eyebrow>
            <h2 className="event-serif mt-4 text-3xl leading-tight sm:text-5xl">
              Ihr Firmenevent unverbindlich anfragen.
            </h2>
            <p className="mt-5 leading-relaxed text-foreground/70">
              Ein paar Angaben genügen: Anlass, Gästezahl und Wunschtermin. Wir
              melden uns mit einem passenden Konzept.
            </p>
            <p className="mt-8 text-sm text-foreground/70">
              Lieber direkt sprechen?
              <br />
              <a
                href={EVENT_CONTACT.phoneHref}
                className="font-black text-[var(--event-forest)] underline"
              >
                {EVENT_CONTACT.phone}
              </a>
              <br />
              <a
                href={`mailto:${EVENT_CONTACT.email}`}
                className="font-black text-[var(--event-forest)] underline"
              >
                {EVENT_CONTACT.email}
              </a>
            </p>
          </Reveal>
          <div className="rounded-3xl border border-foreground/10 bg-white p-6 shadow-sm sm:p-10">
            <EventRequestForm source="/firmenevents" />
          </div>
        </div>
      </section>

      {/* 15. Abschliessender CTA */}
      <section className="relative overflow-hidden bg-[var(--event-forest)] px-6 py-20 text-center text-white">
        <Reveal className="mx-auto max-w-2xl">
          <h2 className="event-serif text-3xl leading-tight sm:text-5xl">
            Bereit für Ihr nächstes Firmenevent?
          </h2>
          <p className="mt-4 text-white/80">
            Schildern Sie uns Ihren Anlass. Wir erstellen ein passendes Konzept.
          </p>
          <div className="mt-8">
            <CtaButton>Jetzt Anfrage senden</CtaButton>
          </div>
          <p className="mt-6 text-xs text-white/60">
            {EVENT_CONTACT.street}, {EVENT_CONTACT.zip} {EVENT_CONTACT.city} ·{" "}
            <Link href="/datenschutz" className="underline">
              Datenschutz
            </Link>
          </p>
        </Reveal>
      </section>
    </div>
  );
}
