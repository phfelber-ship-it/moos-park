"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import StaggerText from "@/components/StaggerText";

// Zuerst die Hauptpunkte, der Rest hinter "Mehr".
const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/galerie", label: "Bilder" },
  { href: "/reservierung", label: "Reservierung" },
  { href: "/tanzveranstaltungen", label: "Tanzabend" },
  { href: "/eventlocation", label: "Mieten" },
  { href: "/kontakt", label: "Kontakt" },
];

const MORE_LINKS = [
  { href: "/geburtstag", label: "Geburtstag" },
  { href: "/gutscheine", label: "Gutscheine" },
  { href: "/app", label: "Unsere App" },
  { href: "/jobs", label: "Jetzt bewerben" },
  { href: "/lost-and-found", label: "Lost and Found" },
  { href: "/faq", label: "FAQ" },
];

const CIRCLE_BTN =
  "flex h-[46px] w-[46px] items-center justify-center rounded-full bg-accent-lime shadow-[var(--header-shadow)] transition-[transform,box-shadow] duration-300 ease-out hover:scale-105";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [origin, setOrigin] = useState({ x: 40, y: 40 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Mobile Kopfleiste: anfangs ganz frei, erst beim Scrollen leicht gläsern.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggle = () => {
    if (!open && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    }
    setOpen((v) => !v);
    setShowMore(false);
  };

  return (
    <>
      {/* Mobil: Kopfleiste mit Logo links und Menü rechts. Oben ganz frei,
          beim Scrollen leicht durchsichtig/gläsern, unten weich auslaufend
          (keine harte Linie). */}
      <div
        aria-hidden="true"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, #000 0%, #000 55%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, #000 0%, #000 55%, transparent 100%)",
        }}
        className={`pointer-events-none fixed inset-x-0 top-0 z-[45] h-[92px] bg-gradient-to-b from-background/70 via-background/40 to-transparent backdrop-blur-md transition-opacity duration-300 sm:hidden ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
      />
      <button
        ref={btnRef}
        onClick={toggle}
        aria-label={open ? "Menü schließen" : "Menü öffnen"}
        className={`fixed right-3 top-[9px] z-50 sm:left-4 sm:right-auto sm:top-4 ${CIRCLE_BTN}`}
      >
        <span className="relative flex h-[22px] w-[22px] items-center justify-center text-black">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className={`absolute inset-0 m-auto transition-all duration-300 ${
              open ? "rotate-90 opacity-100" : "rotate-0 opacity-0"
            }`}
          >
            <path
              d="M5 5l14 14M19 5 5 19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className={`absolute inset-0 m-auto transition-all duration-300 ${
              open ? "-rotate-90 opacity-0" : "rotate-0 opacity-100"
            }`}
          >
            <path
              d="M2 6h20M2 12h20M2 18h20"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
      </button>

      <Link
        href="/"
        aria-label="moos.park Startseite"
        className="fixed left-3 top-2 z-50 sm:left-1/2 sm:top-4 sm:-translate-x-1/2"
      >
        <Image
          src="/images/logo.png"
          alt="moos.park"
          width={88}
          height={88}
          className="w-12 sm:w-20"
          priority
        />
      </Link>

      <Link
        href="/tickets"
        aria-label="Tickets kaufen"
        className="fixed right-2 top-2 z-50 hidden h-[46px] w-[46px] items-center justify-center rounded-full bg-accent-lime text-black shadow-[var(--header-shadow)] transition-[transform,box-shadow] duration-300 ease-out hover:scale-105 sm:right-4 sm:top-4 sm:flex"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 1 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 1 0 0-4z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M10 7v10"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="2 2"
            strokeLinecap="round"
          />
        </svg>
      </Link>

      <div
        style={{
          clipPath: open
            ? `circle(150% at ${origin.x}px ${origin.y}px)`
            : `circle(0% at ${origin.x}px ${origin.y}px)`,
        }}
        className={`fixed inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-background transition-[clip-path] duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          open ? "" : "pointer-events-none"
        }`}
      >
        <nav
          aria-label="Hauptnavigation"
          className={`flex max-h-screen flex-col items-center gap-5 overflow-y-auto py-24 transition-opacity duration-300 ${
            open ? "opacity-100 delay-300" : "opacity-0"
          }`}
        >
          {NAV_LINKS.map((link, i) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                style={open ? { animationDelay: `${300 + i * 40}ms` } : undefined}
                className={`${
                  open ? "animate-menu-item-in" : ""
                } text-2xl font-black uppercase tracking-tight sm:text-4xl ${
                  active
                    ? "text-accent-lime underline decoration-2 underline-offset-4 [[data-theme=light]_&]:text-[#5f7a50]"
                    : "text-foreground"
                }`}
              >
                <StaggerText text={link.label} />
              </Link>
            );
          })}

          {!showMore && (
            <button
              type="button"
              onClick={() => setShowMore(true)}
              aria-expanded={false}
              className="mt-1 flex items-center gap-2 rounded-full border border-foreground/30 px-6 py-2 text-sm font-black uppercase tracking-wide text-foreground transition-colors hover:border-foreground"
            >
              Mehr
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path
                  d="M6 9l6 6 6-6"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}

          {showMore && (
            <div className="flex flex-col items-center gap-4 border-t border-foreground/15 pt-6">
              {MORE_LINKS.map((link) => {
                const active = pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`animate-menu-item-in text-xl font-black uppercase tracking-tight sm:text-2xl ${
                      active
                        ? "text-accent-lime underline decoration-2 underline-offset-4 [[data-theme=light]_&]:text-[#5f7a50]"
                        : "text-foreground/80"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          )}
        </nav>
      </div>

      <div className="fixed left-[80px] top-[37px] z-50 hidden sm:block">
        <ThemeToggle />
      </div>
    </>
  );
}
