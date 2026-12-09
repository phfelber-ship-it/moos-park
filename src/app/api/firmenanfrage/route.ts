import { NextResponse } from "next/server";
import { createCompanyRequest } from "@/lib/companies";
import { sendContactMail } from "@/lib/clubscale";
import { sendSmtpMail } from "@/lib/smtp-mailer";
import { getFormNotificationRouting, recordSmtpFailure } from "@/lib/form-notification-routing";
import { rateLimit, clientKey, tooManyRequests } from "@/lib/rate-limit";

export async function POST(request: Request) {
  // Drosselung: 5 Einsendungen je IP in 10 Minuten (siehe lib/rate-limit.ts).
  const limited = rateLimit(clientKey(request, "firmenanfrage"), 5, 10 * 60 * 1000);
  if (!limited.ok) return tooManyRequests(limited.retryAfter);

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400 });
  }

  const company = String(body.company ?? "").trim();
  const contactName = String(body.contactName ?? "").trim();
  const email = String(body.email ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const eventType = String(body.eventType ?? "").trim();
  const consent = Boolean(body.consent);
  const honeypot = String(body.honeypot ?? "");

  if (honeypot) {
    // Bot - Anfrage still verwerfen, Nutzer bekommt trotzdem "Erfolg" zurück.
    return NextResponse.json({ ok: true });
  }

  if (!company || !contactName || !email || !phone || !eventType || !consent) {
    return NextResponse.json(
      { error: "Bitte alle Pflichtfelder ausfüllen und der Datenverarbeitung zustimmen." },
      { status: 400 }
    );
  }

  const guestCount = body.guestCount ? Number(body.guestCount) : null;

  // Health-Check-Sonderfall: der taegliche Formular-Check (siehe
  // lib/form-health-check.ts) schickt hier eine echte, vollstaendig
  // validierte Anfrage rein, damit die komplette Validierungslogik oben
  // durchlaufen wird. Ab hier brechen wir aber bewusst VOR dem Anlegen des
  // Leads und vor der Mail ab, damit im Firmen-CRM/Postfach kein Fake-Eintrag
  // auftaucht, den Mitarbeitende faelschlich bearbeiten koennten.
  if (body.isHealthCheck === true) {
    return NextResponse.json({ ok: true, healthCheck: true });
  }

  try {
    await createCompanyRequest({
      company,
      contactName,
      email,
      phone,
      eventType,
      guestCount: Number.isFinite(guestCount) ? guestCount : null,
      preferredDate: body.preferredDate ? String(body.preferredDate) : null,
      alternativeDate: body.alternativeDate ? String(body.alternativeDate) : null,
      budget: body.budget ? String(body.budget).trim() : null,
      requestedServices: body.requestedServices
        ? String(body.requestedServices).trim()
        : null,
      message: body.message ? String(body.message).trim() : null,
      website: body.website ? String(body.website).trim() : null,
    });
  } catch (err) {
    console.error("Firmenanfrage konnte nicht gespeichert werden:", err);
    return NextResponse.json(
      { error: "Anfrage konnte nicht gespeichert werden. Bitte versuche es erneut." },
      { status: 500 }
    );
  }

  // Best-effort zusätzliche Mail über das bestehende Clubscale-System, damit
  // die Anfrage wie alle anderen Formulare auch als E-Mail ankommt - darf
  // das eigentliche Anlegen des Leads (oben) nicht blockieren.
  try {
    await sendContactMail({
      firstname: contactName,
      lastname: "",
      mail: email,
      phone,
      subject: `Firmenanfrage: ${company} – ${eventType}`,
      body:
        `Firma: ${company}\n` +
        `Veranstaltungsart: ${eventType}\n` +
        (guestCount ? `Personenanzahl: ${guestCount}\n` : "") +
        (body.preferredDate ? `Wunschtermin: ${body.preferredDate}\n` : "") +
        (body.budget ? `Budget: ${body.budget}\n` : "") +
        (body.requestedServices ? `Gewünschte Leistungen: ${body.requestedServices}\n` : "") +
        (body.message ? `Nachricht: ${body.message}\n` : ""),
    });
  } catch (err) {
    console.error("Firmenanfrage-Mail konnte nicht gesendet werden:", err);
  }

  // Zusaetzlich best-effort SMTP-Benachrichtigung an die im Adminpanel
  // hinterlegte Zieladresse - unabhaengig von Clubscale, darf das oben
  // bereits erfolgreiche Anlegen des Leads nicht mehr beeinflussen.
  try {
    const routing = await getFormNotificationRouting();
    const text =
      `Neue Firmenanfrage\n\n` +
      `Firma: ${company}\n` +
      `Ansprechpartner: ${contactName}\n` +
      `E-Mail: ${email}\n` +
      `Telefon: ${phone}\n` +
      `Veranstaltungsart: ${eventType}\n` +
      (guestCount ? `Personenanzahl: ${guestCount}\n` : "") +
      (body.preferredDate ? `Wunschtermin: ${body.preferredDate}\n` : "") +
      (body.budget ? `Budget: ${body.budget}\n` : "") +
      (body.requestedServices ? `Gewünschte Leistungen: ${body.requestedServices}\n` : "") +
      (body.message ? `Nachricht: ${body.message}\n` : "");
    const result = await sendSmtpMail({
      to: routing.firmenanfrage,
      subject: `Firmenanfrage: ${company} – ${eventType}`,
      text,
    });
    if (!result.ok) {
      console.error("SMTP-Benachrichtigung fuer firmenanfrage fehlgeschlagen:", result.error);
      await recordSmtpFailure("firmenanfrage", result.error);
    }
  } catch (err) {
    console.error("SMTP-Benachrichtigung fuer firmenanfrage fehlgeschlagen:", err);
  }

  return NextResponse.json({ ok: true });
}
