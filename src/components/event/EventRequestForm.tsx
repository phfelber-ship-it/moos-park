"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import HoneypotField from "@/components/HoneypotField";
import { ROOMS } from "@/lib/rooms";
import { trackEventFormStart, trackLead } from "@/lib/track-lead";

// Anfrageformular des Eventbereichs. Schickt an die bestehende, bereits
// abgesicherte Route /api/firmenanfrage (Validierung, Drosselung, Honeypot,
// Lead im Firmen-CRM, Mail an die zentrale Vertriebsadresse) - keine
// zweite Backend-Logik. Felder ohne eigene Spalte (Raum, Quelle,
// Kampagne) werden strukturiert in "Gewuenschte Leistungen"/"Nachricht"
// uebergeben, damit der Vertrieb sie sieht.

const EVENT_TYPES = [
  "Weihnachtsfeier",
  "Sommerfest",
  "Mitarbeiterevent",
  "Firmenjubiläum",
  "Tagung / Präsentation",
  "Kundenevent",
  "Sonstiges",
];

const SERVICES = [
  "Catering / Menü",
  "Bar & Getränke",
  "Licht- und Tontechnik",
  "Bühne",
  "Exklusivbuchung",
];

const ROOM_OPTIONS = [
  "Noch offen – bitte beraten",
  ...ROOMS.filter((r) => r.slug !== "bar").map((r) => r.name),
  "Gesamtes Haus",
];

const CAMPAIGN_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
  "gclid",
];

function campaignInfo(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return CAMPAIGN_KEYS.filter((k) => params.get(k))
      .map((k) => `${k}=${params.get(k)}`)
      .join(", ");
  } catch {
    return "";
  }
}

export default function EventRequestForm({
  source = "/firmenevents",
  defaultEventType = EVENT_TYPES[0],
  compact = false,
}: {
  source?: string;
  defaultEventType?: string;
  // compact = kurzes Formular fuer Werbe-Landingpages (spaeter)
  compact?: boolean;
}) {
  const [company, setCompany] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventType, setEventType] = useState(defaultEventType);
  const [guestCount, setGuestCount] = useState("");
  const [room, setRoom] = useState(ROOM_OPTIONS[0]);
  const [preferredDate, setPreferredDate] = useState("");
  const [alternativeDate, setAlternativeDate] = useState("");
  const [budget, setBudget] = useState("");
  const [services, setServices] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const started = useRef(false);

  // FormStart genau einmal je Seitenaufruf, beim ersten Fokus im Formular.
  const onStart = () => {
    if (started.current) return;
    started.current = true;
    trackEventFormStart("eventlocation_anfrage", source);
  };

  const canSend =
    company.trim() !== "" &&
    contactName.trim() !== "" &&
    email.trim() !== "" &&
    phone.trim() !== "" &&
    eventType.trim() !== "" &&
    consent;

  const toggleService = (s: string) =>
    setServices((cur) =>
      cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSend || status === "sending") return;

    setStatus("sending");
    const campaign = campaignInfo();
    const requestedServices = [
      room !== ROOM_OPTIONS[0] ? `Raum: ${room}` : "",
      services.length ? `Leistungen: ${services.join(", ")}` : "",
    ]
      .filter(Boolean)
      .join(" | ");
    const fullMessage = [
      message.trim(),
      `Quelle: ${source}`,
      campaign ? `Kampagne: ${campaign}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      const res = await fetch("/api/firmenanfrage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: company.trim(),
          contactName: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          eventType,
          guestCount: guestCount ? Number(guestCount) : null,
          preferredDate: preferredDate || null,
          alternativeDate: alternativeDate || null,
          budget: budget.trim() || null,
          requestedServices: requestedServices || null,
          message: fullMessage,
          consent,
          honeypot,
        }),
      });
      if (!res.ok) throw new Error("failed");
      // Lead nur nach erfolgreicher Uebermittlung (HTTP 2xx der API).
      trackLead("firmenevents");
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div
        role="status"
        className="rounded-2xl border border-[var(--event-forest)]/20 bg-white p-8 text-center"
      >
        <p className="event-serif text-2xl text-[var(--event-forest)]">
          Vielen Dank für Ihre Anfrage.
        </p>
        <p className="mt-3 text-foreground/70">
          Wir haben Ihre Angaben erhalten und melden uns zeitnah mit einem
          passenden Konzept. Bei dringenden Fragen erreichen Sie uns direkt
          unter{" "}
          <a href="tel:+4982537576" className="font-bold underline">
            08253 7576
          </a>
          .
        </p>
      </div>
    );
  }

  const field =
    "w-full rounded-xl border border-foreground/15 bg-white px-4 py-3 text-foreground placeholder-foreground/40 outline-none transition-colors focus:border-[var(--event-forest)] focus:ring-2 focus:ring-[var(--event-forest)]/15";
  const label = "mb-1.5 block text-xs font-bold text-foreground/65";

  return (
    <form
      onSubmit={submit}
      onFocusCapture={onStart}
      className="relative grid gap-5"
      aria-label="Anfrage Firmenevent"
    >
      <HoneypotField value={honeypot} onChange={setHoneypot} />

      <div>
        <label htmlFor="ev-type" className={label}>
          Veranstaltungsart *
        </label>
        <select
          id="ev-type"
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
          className={field}
        >
          {EVENT_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-company" className={label}>
            Unternehmen *
          </label>
          <input
            id="ev-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            autoComplete="organization"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="ev-name" className={label}>
            Ansprechpartner *
          </label>
          <input
            id="ev-name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            autoComplete="name"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="ev-mail" className={label}>
            E-Mail *
          </label>
          <input
            id="ev-mail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="ev-phone" className={label}>
            Telefon *
          </label>
          <input
            id="ev-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoComplete="tel"
            className={field}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-date" className={label}>
            Wunschtermin
          </label>
          <input
            id="ev-date"
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className={field}
          />
        </div>
        <div>
          <label htmlFor="ev-guests" className={label}>
            Gästezahl (ca.)
          </label>
          <input
            id="ev-guests"
            type="number"
            min={1}
            inputMode="numeric"
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            className={field}
          />
        </div>
      </div>

      {!compact && (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="ev-alt" className={label}>
                Alternative Termine
              </label>
              <input
                id="ev-alt"
                type="date"
                value={alternativeDate}
                onChange={(e) => setAlternativeDate(e.target.value)}
                className={field}
              />
            </div>
            <div>
              <label htmlFor="ev-room" className={label}>
                Gewünschte Räumlichkeit
              </label>
              <select
                id="ev-room"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className={field}
              >
                {ROOM_OPTIONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ev-budget" className={label}>
              Budgetrahmen (optional)
            </label>
            <input
              id="ev-budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="z. B. Gesamtbudget oder pro Person"
              className={field}
            />
          </div>

          <fieldset>
            <legend className={label}>Gewünschte Leistungen</legend>
            <div className="flex flex-wrap gap-2">
              {SERVICES.map((s) => {
                const on = services.includes(s);
                return (
                  <label
                    key={s}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors ${
                      on
                        ? "border-[var(--event-forest)] bg-[var(--event-forest)] text-white"
                        : "border-foreground/15 bg-white text-foreground/75"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggleService(s)}
                      className="sr-only"
                    />
                    {s}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </>
      )}

      <div>
        <label htmlFor="ev-msg" className={label}>
          Nachricht
        </label>
        <textarea
          id="ev-msg"
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={field}
        />
      </div>

      <label className="flex items-start gap-3 text-xs leading-relaxed text-foreground/65">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[var(--event-forest)]"
        />
        <span>
          Ich stimme zu, dass meine Angaben zur Bearbeitung meiner Anfrage
          gespeichert und verarbeitet werden. Details in der{" "}
          <Link href="/datenschutz" className="underline">
            Datenschutzerklärung
          </Link>
          . *
        </span>
      </label>

      {status === "error" && (
        <p role="alert" className="text-sm text-red-700">
          Das hat leider nicht geklappt. Bitte versuchen Sie es erneut oder
          schreiben Sie uns direkt an{" "}
          <a href="mailto:kontakt@moos-park.de" className="underline">
            kontakt@moos-park.de
          </a>
          .
        </p>
      )}

      <button
        type="submit"
        disabled={!canSend || status === "sending"}
        className="w-full rounded-full bg-[var(--event-forest)] px-8 py-4 text-sm font-black uppercase tracking-[0.14em] text-white transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 sm:w-fit"
      >
        {status === "sending" ? "Wird gesendet…" : "Unverbindlich anfragen"}
      </button>
      <p className="text-xs text-foreground/50">
        Kostenlos und unverbindlich. Pflichtfelder sind mit * markiert.
      </p>
    </form>
  );
}
