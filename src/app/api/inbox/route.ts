import { NextResponse } from "next/server";
import { appendInboxEntry, type InboxType } from "@/lib/inbox";
import { sendSmtpMail } from "@/lib/smtp-mailer";
import {
  getFormNotificationRouting,
  recordSmtpFailure,
  type FormKind,
} from "@/lib/form-notification-routing";
import { rateLimit, clientKey, tooManyRequests } from "@/lib/rate-limit";

// "bewerbung" und "reservierung" bewusst NICHT (mehr) hier - laufen
// ausschliesslich ueber Clubscale, siehe HIDDEN_TYPES in lib/inbox.ts.
const VALID_TYPES: InboxType[] = [
  "kontakt",
  "eventlocation",
  "veranstaltung",
  "promoter",
  "eventexperience",
];

// "reservierung" und "bewerbung" laufen bewusst ausschliesslich ueber
// Clubscale (siehe FORM_KIND_SMTP_ENABLED in form-notification-routing.ts) -
// kein SMTP-Versand fuer diese beiden. "eventexperience" wird hier aktuell
// von keinem Formular genutzt (eigene Route mit eigener Benachrichtigung,
// siehe api/event-experience/register).
const INBOX_TO_FORM_KIND: Partial<Record<InboxType, FormKind>> = {
  kontakt: "kontakt",
  veranstaltung: "veranstaltungsanfrage",
  promoter: "promoter",
  eventlocation: "eventlocation",
};

// Oeffentlicher, schreibgeschuetzter Endpunkt: legt eine Kopie jeder
// Formular-Einsendung im Adminpanel-Postfach ab. Best-effort - schlaegt das
// hier fehl, bekommt der Nutzer trotzdem eine funktionierende Bestaetigung
// ueber den eigentlichen Versand (sendContactMail/createReservation/
// createJobApplication), da dieser Aufruf unabhaengig davon passiert.
export async function POST(request: Request) {
  // Drosselung: 5 Einsendungen je IP in 10 Minuten (siehe lib/rate-limit.ts).
  const limited = rateLimit(clientKey(request, "inbox"), 5, 10 * 60 * 1000);
  if (!limited.ok) return tooManyRequests(limited.retryAfter);

  const body = (await request.json().catch(() => null)) as {
    type?: string;
    name?: string;
    email?: string;
    phone?: string;
    summary?: string;
    message?: string;
  } | null;

  if (!body || !VALID_TYPES.includes(body.type as InboxType)) {
    return NextResponse.json({ error: "Ungueltiger Typ." }, { status: 400 });
  }

  const entry = {
    type: body.type as InboxType,
    name: body.name?.trim() ?? "",
    email: body.email?.trim() ?? "",
    phone: body.phone?.trim() ?? "",
    summary: body.summary?.trim() ?? "",
    message: body.message?.trim() ?? "",
  };

  // Postfach-Eintrag passiert unbedingt und unabhaengig davon, ob die
  // SMTP-Benachrichtigung unten klappt. Faellt der Speicher (Vercel Blob)
  // aus, darf das die Anfrage aber nicht verschlucken: die Mail unten wird
  // trotzdem versucht, und der Nutzer sieht nur dann einen Fehler, wenn
  // beide Wege scheitern.
  let stored = false;
  try {
    await appendInboxEntry(entry);
    stored = true;
  } catch (err) {
    console.error(`Postfach-Speicherung fuer ${entry.type} fehlgeschlagen:`, err);
  }

  // Best-effort SMTP-Benachrichtigung an die im Adminpanel hinterlegte
  // Zieladresse - darf den obigen Postfach-Speichervorgang niemals
  // beeinflussen, deshalb in eigenem try/catch und erst danach.
  let mailed = false;
  const formKind = INBOX_TO_FORM_KIND[entry.type];
  if (formKind) {
    try {
      const routing = await getFormNotificationRouting();
      const to = routing[formKind];
      const text =
        `Neue Formular-Einsendung (${formKind})\n\n` +
        `Name: ${entry.name}\n` +
        `E-Mail: ${entry.email}\n` +
        (entry.phone ? `Telefon: ${entry.phone}\n` : "") +
        (entry.summary ? `Zusammenfassung: ${entry.summary}\n` : "") +
        (entry.message ? `Nachricht:\n${entry.message}\n` : "");
      const result = await sendSmtpMail({
        to,
        subject: `Neue Formular-Einsendung: ${entry.summary || entry.name || formKind}`,
        text,
      });
      if (result.ok) {
        mailed = true;
      } else {
        console.error(`SMTP-Benachrichtigung fuer ${formKind} fehlgeschlagen:`, result.error);
        await recordSmtpFailure(formKind, result.error);
      }
    } catch (err) {
      console.error(`SMTP-Benachrichtigung fuer ${formKind} fehlgeschlagen:`, err);
    }
  }

  if (!stored && !mailed) {
    return NextResponse.json({ error: "Zustellung fehlgeschlagen." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
