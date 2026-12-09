// Einfache Drosselung fuer oeffentliche Schreib-Endpunkte (Formulare).
//
// WICHTIG - was das hier leistet und was nicht:
// Der Zaehler liegt im Arbeitsspeicher der jeweiligen Serverless-Instanz.
// Vercel startet mehrere Instanzen parallel, und kalte Instanzen beginnen
// bei null. Das bremst damit zuverlaessig eine einzelne Quelle, die stur
// gegen denselben Endpunkt laeuft - es ist aber KEIN Schutz gegen einen
// verteilten Angriff ueber viele IPs. Dafuer waere die Rate-Limiting-
// Funktion der Vercel-Firewall (oder ein geteilter Speicher wie Upstash)
// der richtige Ort; dieser Code ersetzt das nicht, er senkt nur die
// Einstiegshuerde fuer den haeufigsten Fall.
//
// Bewusst ohne neue Abhaengigkeit: eine Map, die alte Eintraege beim
// Zugriff aufraeumt. Kein Timer, kein Hintergrundprozess.

type Hit = { count: number; resetAt: number };

const buckets = new Map<string, Hit>();

// Verhindert, dass die Map bei sehr vielen verschiedenen IPs unbegrenzt
// waechst (Speicherschutz, nicht Teil der eigentlichen Drosselung).
const MAX_BUCKETS = 10_000;

export type RateLimitResult = {
  /** true = Anfrage darf durch. */
  ok: boolean;
  /** Sekunden bis zum Zuruecksetzen, fuer den Retry-After-Header. */
  retryAfter: number;
};

/**
 * Zaehlt eine Anfrage fuer `key` und meldet, ob das Limit erreicht ist.
 *
 * @param key    Eindeutig je Endpunkt und Absender, z. B. "inbox:1.2.3.4".
 * @param limit  Erlaubte Anfragen innerhalb des Zeitfensters.
 * @param windowMs Laenge des Zeitfensters in Millisekunden.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) {
      for (const [k, v] of buckets) {
        if (v.resetAt <= now) buckets.delete(k);
      }
      // Immer noch voll (alle Fenster aktiv): aeltestes Fenster weichen
      // lassen, damit neue Absender nicht faelschlich blockiert werden.
      if (buckets.size >= MAX_BUCKETS) {
        const oldest = buckets.keys().next();
        if (!oldest.done) buckets.delete(oldest.value);
      }
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }

  if (existing.count >= limit) {
    return {
      ok: false,
      retryAfter: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { ok: true, retryAfter: 0 };
}

/**
 * Absender-Kennung aus den Vercel-Headern. Faellt auf "unknown" zurueck -
 * alle Anfragen ohne erkennbare IP teilen sich dann ein Kontingent, was
 * fuer diesen Zweck die sichere Richtung ist.
 */
export function clientKey(request: Request, scope: string): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown";
  return `${scope}:${ip}`;
}

/** Fertige Antwort fuer eine gedrosselte Anfrage. */
export function tooManyRequests(retryAfter: number): Response {
  return new Response(
    JSON.stringify({
      error: "Zu viele Anfragen in kurzer Zeit. Bitte in ein paar Minuten erneut versuchen.",
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(retryAfter),
      },
    }
  );
}
