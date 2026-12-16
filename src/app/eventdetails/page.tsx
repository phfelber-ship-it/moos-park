import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import {
  getEvent,
  getEvents,
  getArtists,
  isEventGone,
  sortTags,
  tagClasses,
} from "@/lib/clubscale";
import TicketSelector from "@/components/TicketSelector";
import TicketsCta from "@/components/TicketsCta";
import TrackViewEvent from "@/components/TrackViewEvent";
import ReadMore from "@/components/ReadMore";
import FlipText from "@/components/FlipText";

// Server-Komponente - laeuft auf dem Vercel-Server (UTC), nicht im Browser
// des Besuchers. Ohne explizite timeZone wuerde toLocaleTimeString die
// Server-Zeitzone nehmen und die Uhrzeit faelschlich 1-2h frueher zeigen als
// bei Clubscale (deutsche Zeit).
function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Berlin",
  });
}

// Ohne generateMetadata würde jede Event-Seite den generischen
// Website-Titel zeigen - schlecht fürs Teilen und für Suchmaschinen,
// da genau diese Seiten am häufigsten verlinkt/gesucht werden.
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const event = id ? await getEvent(id) : null;

  if (!event) {
    return { title: "Event nicht gefunden - moos.park" };
  }

  const description =
    event.descriptionContent?.text?.slice(0, 155) ??
    `${event.name} im moos.park Pöttmes. Jetzt Tickets sichern.`;

  return {
    title: `${event.name} - moos.park Pöttmes`,
    description,
    alternates: { canonical: `/eventdetails?id=${id}` },
    openGraph: {
      title: event.name,
      description,
      images: event.thumbnail?.presignedURL
        ? [{ url: event.thumbnail.presignedURL }]
        : undefined,
    },
  };
}

export default async function EventDetailPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;

  if (!id) {
    redirect("/events");
  }

  const event = await getEvent(id);

  if (!event) {
    // Geloeschte oder vergangene Events: Besucher und Google zur
    // Eventuebersicht schicken statt 404.
    if (await isEventGone(id)) permanentRedirect("/events");
    notFound();
  }

  const [artists, allEvents] = await Promise.all([
    getArtists(event.artists ?? []),
    getEvents(),
  ]);
  const moreEvents = allEvents.filter((e) => e.id !== event.id).slice(0, 3);

  return (
    <div className="mx-auto max-w-2xl px-6 pb-16 pt-32">
      <TrackViewEvent eventId={event.id} eventName={event.name} />
      {event.thumbnail?.presignedURL && (
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-foreground/5">
          <Image
            src={event.thumbnail.presignedURL}
            alt={event.name}
            fill
            className="object-cover"
            sizes="(min-width: 640px) 700px, 100vw"
            priority
          />
        </div>
      )}

      <div className="mt-6 flex max-w-full flex-nowrap items-center justify-center gap-1.5 overflow-x-auto text-center">
        {sortTags(event.tags).map((tag) => (
          <span
            key={tag}
            className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${tagClasses(
              tag
            )}`}
          >
            {tag}
          </span>
        ))}
      </div>

      <h1 className="mt-4 text-center text-2xl font-black uppercase leading-tight text-foreground sm:text-4xl">
        {event.name}
      </h1>

      <div
        className={`mt-8 grid divide-x divide-foreground/10 rounded-xl border border-foreground/8 bg-foreground/[0.025] text-center ${
          event.hasBoxOffice ? "grid-cols-3" : "grid-cols-2"
        }`}
      >
        <div className="p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-foreground/40">
            Beginn
          </p>
          <p className="mt-1 font-black text-foreground">
            {formatTime(event.start)}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-foreground/40">
            Alter
          </p>
          <p className="mt-1 font-black text-foreground">
            {event.ageRestriction}+
          </p>
        </div>
        {event.hasBoxOffice && (
          <div className="p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-foreground/40">
              Abendkasse
            </p>
            <p className="mt-1 text-sm font-black text-foreground">
              Vorhanden
            </p>
          </div>
        )}
      </div>

      <div className="prose prose-neutral mt-10 max-w-none">
        <ReadMore text={event.description} />
      </div>

      <div className="mx-auto mt-10 flex max-w-xl justify-center gap-3">
        <TicketsCta pools={event.ticketPools} />
        <Link
          href={`/reservierung?event=${event.id}`}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-foreground/30 px-3 py-3 text-center text-xs font-black uppercase leading-tight tracking-wide text-foreground transition-transform hover:scale-105 sm:flex-none sm:px-8 sm:text-sm"
        >
          <FlipText text="Reservierung anfragen" />
        </Link>
      </div>

      <div id="tickets" className="mt-10 scroll-mt-24">
        <TicketSelector
          eventId={event.id}
          hasBoxOffice={event.hasBoxOffice}
          boxOfficeText={event.boxOfficeText}
          pools={event.ticketPools
            .filter((p) => !p.deactivated)
            .sort((a, b) => a.sortIndex - b.sortIndex)}
        />
      </div>

      {artists.length > 0 && (
        <div className="mt-14 text-center">
          <h2 className="text-lg font-black uppercase tracking-wide text-foreground">
            Künstler
          </h2>
          <div className="mt-6 flex flex-wrap justify-center gap-8">
            {artists.map((artist) => (
              <div key={artist.id} className="flex flex-col items-center">
                <div className="relative h-20 w-20 overflow-hidden rounded-full bg-foreground/10">
                  {artist.image?.presignedURL && (
                    <Image
                      src={artist.image.presignedURL}
                      alt={artist.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  )}
                </div>
                <p className="mt-3 text-sm font-bold uppercase tracking-wide text-foreground">
                  {artist.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {moreEvents.length > 0 && (
        <div className="mt-16">
          <h2 className="text-center text-xl font-black uppercase text-foreground">
            Weitere tolle Events
          </h2>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {moreEvents.map((e) => (
              <Link
                key={e.id}
                href={`/eventdetails?id=${e.id}`}
                className="group flex flex-col items-center text-center"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-foreground/5">
                  {e.thumbnail?.presignedURL && (
                    <Image
                      src={e.thumbnail.presignedURL}
                      alt={e.name}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(min-width: 640px) 200px, 33vw"
                    />
                  )}
                </div>
                <p className="mt-2 line-clamp-2 text-[11px] font-bold uppercase leading-tight text-foreground">
                  {e.name}
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              href="/events"
              className="inline-block rounded-lg bg-accent-lime px-8 py-3 text-sm font-black uppercase tracking-wide text-black transition-transform hover:scale-105"
            >
              <FlipText text="Alle Events ansehen" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
