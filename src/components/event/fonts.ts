import { Fraunces } from "next/font/google";

// Serifenschrift nur fuer den Eventbereich. Wird hier (nicht im Root-Layout)
// geladen, damit Club-Seiten keine zusaetzliche Schrift ausliefern.
export const eventSerif = Fraunces({
  variable: "--font-event-serif",
  subsets: ["latin"],
  display: "swap",
});
