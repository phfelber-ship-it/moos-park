// Basis-Adresse fuer Canonical, Sitemap, robots.txt, llms.txt und
// strukturierte Daten. moos-park.de leitet auf www.moos-park.de weiter,
// Google soll deshalb immer die www-Adresse sehen - auch wenn
// NEXT_PUBLIC_SITE_URL ohne www gesetzt ist.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://moos-park-hmd7.vercel.app"
)
  .replace(/\/+$/, "")
  .replace(/^https?:\/\/moos-park\.de$/i, "https://www.moos-park.de");
