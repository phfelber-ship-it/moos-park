"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import CookieConsent from "@/components/CookieConsent";
import CookieSettingsButton from "@/components/CookieSettingsButton";
import { eventSerif } from "@/components/event/fonts";
import {
  EVENT_CONTACT,
  EVENT_HOME,
  EVENT_NAV,
  isEventLandingPage,
} from "@/lib/event-area";

// Eigenes Layout des Eventbereichs: eigene Navigation, eigener Footer,
// eigene Farbwelt. Enthaelt bewusst KEINE Club-Elemente (keine Tickets,
// Partytermine, Galerien, WhatsApp-Kanal). Das Logo fuehrt immer auf die
// Startseite des Eventbereichs. Cookie-Banner und Tracking bleiben wie im
// Rest der Seite (CookieConsent hier, GTM etc. im Root-Layout).
export default function EventChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const reduced = isEventLandingPage(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const navItems = EVENT_NAV.filter((i) => i.live);
  const headerSolid = scrolled || open;

  return (
    <>
    <div
      className={`event-theme ${eventSerif.variable} flex min-h-full flex-1 flex-col`}
    >
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          headerSolid
            ? "bg-[var(--event-forest-deep)]/95 shadow-lg backdrop-blur"
            : "bg-gradient-to-b from-black/55 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[77rem] items-center justify-between gap-4 px-5 sm:h-[4.5rem]">
          <Link
            href={EVENT_HOME}
            aria-label="moos.park Eventlocation – Startseite"
            className="flex items-center gap-3 text-white"
          >
            <Image
              src="/images/logo.png"
              alt=""
              width={44}
              height={44}
              className="h-10 w-10 sm:h-11 sm:w-11"
              priority
            />
            <span className="leading-tight">
              <span className="block text-sm font-black uppercase tracking-[0.14em]">
                moos.park
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.32em] text-[var(--event-sage)]">
                Eventlocation
              </span>
            </span>
          </Link>

          {!reduced && (
            <nav
              aria-label="Eventlocation Navigation"
              className="hidden items-center gap-6 lg:flex"
            >
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-xs font-bold uppercase tracking-[0.12em] text-white/85 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2">
            <a
              href="#anfrage"
              className="hidden whitespace-nowrap rounded-full bg-[var(--event-brass)] px-5 py-2.5 text-xs font-black uppercase tracking-[0.12em] text-[var(--event-forest-deep)] transition-transform hover:scale-105 sm:inline-block"
            >
              Anfrage senden
            </a>
            {!reduced && (
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? "Menü schließen" : "Menü öffnen"}
                aria-expanded={open}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white lg:hidden"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d={open ? "M5 5l14 14M19 5 5 19" : "M3 7h18M3 12h18M3 17h18"}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>

        {open && !reduced && (
          <nav
            aria-label="Eventlocation Menü"
            className="border-t border-white/10 bg-[var(--event-forest-deep)] px-5 pb-6 pt-3 lg:hidden"
          >
            <ul className="flex flex-col">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block border-b border-white/10 py-3.5 text-sm font-bold uppercase tracking-[0.12em] text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <a
              href={EVENT_CONTACT.phoneHref}
              className="mt-4 block text-sm text-[var(--event-sage)]"
            >
              Direkt anrufen: {EVENT_CONTACT.phone}
            </a>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {reduced ? <EventMinimalFooter /> : <EventFooter navItems={navItems} />}

      {/* Mobile: dauerhaft sichtbarer Anfrage-Button */}
      <a
        href="#anfrage"
        className="fixed inset-x-4 bottom-4 z-30 rounded-full bg-[var(--event-forest)] px-6 py-3.5 text-center text-xs font-black uppercase tracking-[0.14em] text-white shadow-xl sm:hidden"
      >
        Unverbindlich anfragen
      </a>
    </div>
    {/* Cookie-Banner bewusst ausserhalb des Event-Themes: unveraendertes
        Verhalten und Aussehen wie im restlichen Auftritt (Consent-Logik,
        Kontrast der Buttons). */}
    <CookieConsent />
    </>
  );
}

function EventFooter({
  navItems,
}: {
  navItems: { href: string; label: string }[];
}) {
  return (
    <footer className="bg-[var(--event-forest-deep)] px-6 pb-24 pt-16 text-white sm:pb-16">
      <div className="mx-auto grid max-w-[77rem] gap-10 md:grid-cols-3">
        <div>
          <p className="event-serif text-2xl">moos.park Eventlocation</p>
          <p className="mt-2 text-sm text-white/70">
            Eine Location. Unzählige Möglichkeiten.
          </p>
          <address className="mt-5 text-sm not-italic leading-relaxed text-white/70">
            {EVENT_CONTACT.street}
            <br />
            {EVENT_CONTACT.zip} {EVENT_CONTACT.city}
          </address>
          <p className="mt-3 text-sm">
            <a href={EVENT_CONTACT.phoneHref} className="underline">
              {EVENT_CONTACT.phone}
            </a>
            <br />
            <a href={`mailto:${EVENT_CONTACT.email}`} className="underline">
              {EVENT_CONTACT.email}
            </a>
          </p>
        </div>

        <nav aria-label="Eventlocation Footer-Navigation">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[var(--event-sage)]">
            Eventlocation
          </p>
          <ul className="mt-4 space-y-2 text-sm text-white/80">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[var(--event-sage)]">
            Rechtliches
          </p>
          <ul className="mt-4 space-y-2 text-sm text-white/80">
            <li>
              <Link href="/impressum" className="hover:text-white">
                Impressum
              </Link>
            </li>
            <li>
              <Link href="/datenschutz" className="hover:text-white">
                Datenschutz
              </Link>
            </li>
            <li>
              <Link href="/agb" className="hover:text-white">
                AGB
              </Link>
            </li>
            <li>
              <CookieSettingsButton className="hover:text-white" />
            </li>
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-[77rem] border-t border-white/10 pt-6 text-xs text-white/50">
        © {new Date().getFullYear()} moos.park Gastronomie GmbH
      </p>
    </footer>
  );
}

function EventMinimalFooter() {
  return (
    <footer className="bg-[var(--event-forest-deep)] px-6 py-8 pb-24 text-center text-xs text-white/60 sm:pb-8">
      <Link href="/impressum" className="mx-3 underline">
        Impressum
      </Link>
      <Link href="/datenschutz" className="mx-3 underline">
        Datenschutz
      </Link>
    </footer>
  );
}
