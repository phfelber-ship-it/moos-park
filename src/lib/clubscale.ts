export const COMMUNITY_ID = "675812b48b4595ad0f323ee6";
const API_BASE = `https://moospark.clubscale.com/api/public/v3/communities/${COMMUNITY_ID}`;
export const CLUBSCALE_API_BASE = API_BASE;
export const STRIPE_PUBLISHABLE_KEY =
  "pk_live_51QQ7AK2L1eKPuLJltvFoJp0P1obYWqtlwPbRsvK9kjuvPWUri737WCeifUepVgUWleqxAkpqDWoBXDJANIw7Vwxq00yG4WWasz";

export type TicketPool = {
  id: string;
  name: string;
  basePricePerTicket: number;
  communityFeePerTicket: number;
  free: boolean;
  contingent: number;
  sold: number;
  reserved: number;
  saleStart: string;
  saleEnd: string;
  deactivated: boolean;
  sortIndex: number;
  // Optionales Badge, das im Clubscale-Dashboard pro Ticket gesetzt wird.
  badge?: { text: string; color: string; icon: string } | null;
  // Hinterlegte Coupons: Solche Tickets lassen sich nur ueber die App buchen,
  // weil der Coupon dort bestaetigt/eingeloest wird.
  couponShopIDs?: string[];
  couponPoolIDs?: string[];
};

export function hasCoupon(pool: TicketPool): boolean {
  return (
    (pool.couponShopIDs?.length ?? 0) > 0 ||
    (pool.couponPoolIDs?.length ?? 0) > 0
  );
}

// Lesbare Textfarbe (schwarz/weiss) fuer eine Hex-Hintergrundfarbe.
// Gibt null zurueck, wenn die Farbe kein gueltiges #RRGGBB ist.
export function badgeColors(
  color: string | undefined
): { background: string; text: string } | null {
  if (!color || !/^#[0-9a-f]{6}$/i.test(color)) return null;
  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return { background: color, text: luminance > 0.6 ? "#000000" : "#ffffff" };
}

export type ClubscaleImage = {
  presignedURL: string;
};

export type ClubscaleEvent = {
  id: string;
  name: string;
  description: string;
  descriptionContent: { html: string; text: string };
  tags: string[];
  baseColor: string;
  ageRestriction: number;
  address: {
    city: string;
    street: string;
    houseNumber: string;
    zip: string;
  };
  start: string;
  end: string;
  boxOfficePrice: number;
  hasBoxOffice: boolean;
  boxOfficeText: string;
  ticketPools: TicketPool[];
  ticketPoolMinPrice: number;
  ticketPoolMaxPrice: number;
  logo: ClubscaleImage | null;
  thumbnail: ClubscaleImage | null;
  artists: string[];
};

export type Artist = {
  id: string;
  name: string;
  subtext: string;
  image: ClubscaleImage | null;
};

export type GalleryMedia = {
  id: string;
  title: string;
  thumbnail: ClubscaleImage | null;
  fullImage: ClubscaleImage | null;
};

export type Gallery = {
  id: string;
  eventID: string;
  name: string;
  date: string;
  mediaCount: number;
  coverMediaObjects: GalleryMedia[];
};

export const TAG_STYLES: Record<string, string> = {
  party: "bg-accent-lime text-black",
  konzerte: "bg-accent text-black",
};

export function tagClasses(tag: string): string {
  return TAG_STYLES[tag.toLowerCase()] ?? "bg-foreground/10 text-foreground/70";
}

const TAG_ORDER = [
  "Main Floor",
  "Kleiner Club",
  "Terrasse",
  "Party",
  "Konzerte",
  "Comedy",
  "Lifestyle",
];

const TAG_ORDER_LOWER = TAG_ORDER.map((t) => t.toLowerCase());

export function sortTags(tags: string[]): string[] {
  return [...tags].sort((a, b) => {
    const ai = TAG_ORDER_LOWER.indexOf(a.toLowerCase());
    const bi = TAG_ORDER_LOWER.indexOf(b.toLowerCase());
    if (ai === -1 && bi === -1) return 0;
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

export function checkoutUrl(
  eventId: string,
  items: { poolId: string; qty: number }[]
): string {
  const params = new URLSearchParams({
    eventId,
    items: JSON.stringify(items),
  });
  return `/tickets-data?${params.toString()}`;
}

// Ein Ticket ist online kaufbar, wenn es nicht deaktiviert/ausverkauft ist und
// der Verkaufszeitraum laeuft (gleiche Regeln wie in der Ticketauswahl).
export function isPoolBuyable(pool: TicketPool, now: number): boolean {
  return (
    !pool.deactivated &&
    !hasCoupon(pool) &&
    pool.sold < pool.contingent &&
    new Date(pool.saleStart).getTime() <= now &&
    new Date(pool.saleEnd).getTime() >= now
  );
}

// Frühester Verkaufsstart eines Tickets, das noch nicht begonnen hat (und
// nicht deaktiviert/ausverkauft ist). null, wenn es keinen künftigen Start gibt.
export function nextSaleStart(pools: TicketPool[], now: number): number | null {
  const starts = pools
    .filter(
      (p) =>
        !p.deactivated &&
        !hasCoupon(p) &&
        p.sold < p.contingent &&
        new Date(p.saleStart).getTime() > now &&
        new Date(p.saleEnd).getTime() >= new Date(p.saleStart).getTime()
    )
    .map((p) => new Date(p.saleStart).getTime());
  return starts.length > 0 ? Math.min(...starts) : null;
}

export function priceToEuro(cents: number): string {
  return (cents / 100).toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export async function getEvents(): Promise<ClubscaleEvent[]> {
  const res = await fetch(`${API_BASE}/events?currentOrFuture=true`, {
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    return [];
  }

  const data = (await res.json()) as { events: ClubscaleEvent[] };
  return [...data.events].sort(
    (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()
  );
}

export async function getEvent(id: string): Promise<ClubscaleEvent | null> {
  const events = await getEvents();
  return events.find((e) => e.id === id) ?? null;
}

// true nur, wenn Clubscale gerade (ohne Cache) eine Eventliste liefert und
// die ID darin fehlt. Bei API-Fehler oder leerer Liste false, damit eine
// gueltige Eventseite nie versehentlich dauerhaft weitergeleitet wird.
export async function isEventGone(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/events?currentOrFuture=true`, {
      cache: "no-store",
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { events?: ClubscaleEvent[] };
    if (!data.events?.length) return false;
    return !data.events.some((e) => e.id === id);
  } catch {
    return false;
  }
}

export async function getArtist(id: string): Promise<Artist | null> {
  const res = await fetch(`${API_BASE}/artists/${id}`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) {
    return null;
  }
  return (await res.json()) as Artist;
}

export async function getArtists(ids: string[]): Promise<Artist[]> {
  const artists = await Promise.all(ids.map((id) => getArtist(id)));
  return artists.filter((a): a is Artist => a !== null);
}

export async function getGalleries(): Promise<Gallery[]> {
  const res = await fetch(`${API_BASE}/galleries?limit=100`, {
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    return [];
  }

  const data = (await res.json()) as { galleries: Gallery[] };
  return [...data.galleries].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export async function getGallery(id: string): Promise<Gallery | null> {
  const res = await fetch(`${API_BASE}/galleries/${id}`, {
    next: { revalidate: 300 },
  });
  if (!res.ok) {
    return null;
  }
  return (await res.json()) as Gallery;
}

export async function getGalleryMedia(id: string): Promise<GalleryMedia[]> {
  const res = await fetch(`${API_BASE}/galleries/${id}/media?limit=100`, {
    next: { revalidate: 300 },
  });
  if (!res.ok) {
    return [];
  }
  const data = (await res.json()) as { media: GalleryMedia[] };
  return data.media;
}

export async function getTicketPools(eventId: string): Promise<TicketPool[]> {
  const res = await fetch(`${API_BASE}/events/${eventId}/ticket-pools`, {
    cache: "no-store",
  });
  if (!res.ok) {
    return [];
  }
  const data = (await res.json()) as { ticketPools: TicketPool[] };
  return data.ticketPools;
}

export type Gender = "MALE" | "FEMALE" | "DIVERS" | "UNKNOWN";

export type PurchaseItemRequest = {
  id: string;
  ticketPoolID: string;
  quantity: number;
  free: boolean;
  pricePerUnit: number;
  priceTotal: number;
  communityFeePerUnit: number;
  communityFeeTotal: number;
};

export type PurchaseRequestStatus =
  | "UNCONFIRMED"
  | "PENDING"
  | "SUCCEEDED"
  | "CANCELLED";

export type PurchaseRequest = {
  id: string;
  status: PurchaseRequestStatus;
  eventID: string;
  mailRequest: string;
  firstNameRequest: string;
  lastNameRequest: string;
  purchaseItemRequests: PurchaseItemRequest[];
  price: number;
  communityFee: number;
  internalClubscaleFee: number;
  internalPaymentFee: number;
  total: number;
};

export type Ticket = {
  id: string;
  ticketPoolID: string;
  qrText: string;
};

export type GiftCardShort = {
  id: string;
  code: string;
  totalBalance: number;
};

export type Purchase = {
  id: string;
  status?: "PENDING" | "SUCCEEDED" | "CANCELED";
  clientSecret?: string;
  tickets?: Ticket[];
  giftCards?: GiftCardShort[];
};

export type DirectPurchaseResponse = {
  secret: string;
  purchaseRequest: PurchaseRequest;
  purchase?: Purchase;
  clientSecret?: string;
};

export async function createDirectPurchaseRequest(input: {
  eventId: string;
  birthday: string;
  mail: string;
  firstName: string;
  lastName: string;
  items: { ticketPoolID: string; quantity: number }[];
  code?: string;
}): Promise<DirectPurchaseResponse> {
  // phoneNumber/phoneVerificationCode duerfen hier nicht als leere Strings
  // mitgeschickt werden - schon ihre bloße Anwesenheit im Body loest bei der
  // Clubscale-API die Telefon-Verifizierungspflicht aus ("missing phone
  // verification code"), obwohl auf dieser Seite gar keine Telefonnummer
  // erhoben wird. Weggelassen statt leer gesetzt funktioniert.
  const res = await fetch(`${API_BASE}/purchase-requests/direct`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      event: input.eventId,
      birthday: input.birthday,
      mail: input.mail,
      firstname: input.firstName,
      lastname: input.lastName,
      gender: "UNKNOWN" satisfies Gender,
      address: { street: "", houseNumber: "", zip: "", city: "", country: "" },
      // codes nimmt Rabatt- und Gutscheincodes gemeinsam entgegen
      codes: input.code ? [input.code] : [],
      discountCodes: [], // deprecated bei Clubscale, bis zur Entfernung zur Sicherheit mitsenden
      dryRun: false,
      items: input.items,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message ?? "Purchase-Request fehlgeschlagen.");
  }
  return data as DirectPurchaseResponse;
}

export async function getPurchaseRequest(
  id: string,
  secret: string
): Promise<{ purchaseRequest: PurchaseRequest; purchase?: Purchase }> {
  const res = await fetch(`${API_BASE}/purchase-requests/${id}`, {
    headers: { "X-Purchaserequest-Secret": secret },
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message ?? "Purchase-Request konnte nicht geladen werden.");
  }
  return data;
}

export function ticketsPdfUrl(purchaseRequestId: string): string {
  return `${API_BASE}/purchase-requests/${purchaseRequestId}/tickets-pdf`;
}

export async function sendContactMail(input: {
  firstname: string;
  lastname: string;
  mail: string;
  phone: string;
  subject: string;
  body: string;
}): Promise<void> {
  const res = await fetch(`${API_BASE}/contact-mail`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message ?? "Nachricht konnte nicht gesendet werden.");
  }
}

export type Reservable = {
  id: string;
  name: string;
  minPersonCount: number;
  maxPersonCount: number;
  minConsumption: number;
  disabled: boolean;
  image: ClubscaleImage | null;
};

export async function getEventReservables(
  eventId: string
): Promise<Reservable[]> {
  const res = await fetch(`${API_BASE}/events/${eventId}/reservables`, {
    cache: "no-store",
  });
  if (!res.ok) {
    return [];
  }
  const data = (await res.json()) as { reservables: Reservable[] };
  return data.reservables.filter((r) => !r.disabled);
}

export type ReservationDrinkCategory = {
  id: string;
  text: string;
  sortIndex: number;
};

export type ReservationDrink = {
  id: string;
  text: string;
  subtext?: string;
  price: number;
  categoryID?: string;
};

// Optionale Vorbestellung (Getraenke) zur Reservierung. Die Public-API liefert
// nur aktive Produkte, bereits nach Kategorie und sortIndex sortiert. Bei
// Fehler oder wenn das Feature (enableReservationSubOrders) aus ist, kommt
// eine leere Liste - der Wizard blendet den Schritt dann aus.
export async function getReservationDrinks(): Promise<{
  categories: ReservationDrinkCategory[];
  products: ReservationDrink[];
}> {
  try {
    const res = await fetch(`${API_BASE}/reservation-sub-order-products`, {
      cache: "no-store",
    });
    if (!res.ok) return { categories: [], products: [] };
    const data = (await res.json()) as {
      reservationSubOrderProducts?: ReservationDrink[];
      reservationSubOrderProductCategories?: ReservationDrinkCategory[];
    };
    return {
      categories: data.reservationSubOrderProductCategories ?? [],
      products: data.reservationSubOrderProducts ?? [],
    };
  } catch {
    return { categories: [], products: [] };
  }
}

// Oeffentliche Reservierungs-API: Name/E-Mail/Telefon sind fuer die
// /public/ Variante Pflicht (siehe swagger_public.json), userID/vip/state/
// minConsumption sind dort admin/super-only und werden bewusst nicht
// gesendet.
export async function createReservation(input: {
  eventId: string | null;
  reservableId: string;
  name: string;
  email: string;
  phoneNumber: string;
  amountOfPersons: number;
  arrivalTime: string;
  additionalInformation: string;
  subOrders?: { productID: string; quantity: number }[];
}): Promise<void> {
  const res = await fetch(`${API_BASE}/reservations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      eventID: input.eventId ?? "",
      reservableID: input.reservableId,
      name: input.name,
      email: input.email,
      phoneNumber: input.phoneNumber,
      amountOfPersons: input.amountOfPersons,
      arrivalTime: input.arrivalTime,
      additionalInformation: input.additionalInformation,
      // nur mitsenden, wenn etwas gewaehlt wurde (Feature ist optional)
      ...(input.subOrders?.length ? { subOrderRequests: input.subOrders } : {}),
    }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message ?? "Reservierung fehlgeschlagen.");
  }
}

export type JobPosting = {
  id: string;
  title: string;
  text: { html: string; markdown: string; text: string };
};

export async function getJobPostings(): Promise<JobPosting[]> {
  const res = await fetch(`${API_BASE}/job-postings?limit=50`, {
    next: { revalidate: 300 },
  });
  if (!res.ok) {
    return [];
  }
  const data = (await res.json()) as { jobPostings: JobPosting[] };
  return data.jobPostings;
}

// Oeffentliche Job-Application-API: firstName/lastName/email/phoneNumber/
// text/jobPostingID sind fuer die /public/ Variante Pflicht, userID/state/
// favorite/apComment sind dort admin/super-only. image ist zusaetzlich
// Pflicht ("image is required for job applications in this community") -
// erwartet reinen Base64-String ohne data:-URL-Praefix.
//
// Nutzt XMLHttpRequest statt fetch, damit der Upload-Fortschritt (relevant
// bei groesseren Fotos) per onProgress-Callback ans UI gemeldet werden
// kann - das ist mit fetch nicht moeglich.
export function createJobApplication(
  input: {
    jobPostingId: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    text: string;
    imageBase64: string;
  },
  onProgress?: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE}/job-applications`);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.upload.onprogress = (e) => {
      if (onProgress && e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
        return;
      }
      let message = "Bewerbung konnte nicht gesendet werden.";
      try {
        const data = JSON.parse(xhr.responseText);
        if (data?.message) message = data.message;
      } catch {
        // Antwort war kein JSON - Standardmeldung verwenden.
      }
      reject(new Error(message));
    };
    xhr.onerror = () =>
      reject(new Error("Bewerbung konnte nicht gesendet werden."));
    xhr.send(
      JSON.stringify({
        jobPostingID: input.jobPostingId,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phoneNumber: input.phoneNumber,
        text: input.text,
        image: input.imageBase64,
      })
    );
  });
}

export type Faq = {
  id: string;
  question: string;
  answer: string;
  sortIndex: number;
};

export async function getFaqs(): Promise<Faq[]> {
  const res = await fetch(`${API_BASE}/faqs?limit=50`, {
    next: { revalidate: 300 },
  });
  if (!res.ok) {
    return [];
  }
  const data = (await res.json()) as { faqs: Faq[] };
  return [...data.faqs].sort((a, b) => a.sortIndex - b.sortIndex);
}

export type GiftCardTemplate = {
  id: string;
  name: string;
  description: string;
  balance: number;
  sortIndex: number;
  published: boolean;
  deactivated: boolean;
  image: ClubscaleImage | null;
};

export async function getGiftCardTemplates(): Promise<GiftCardTemplate[]> {
  try {
    const res = await fetch(`${API_BASE}/gift-card-templates?limit=100`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { giftCardTemplates: GiftCardTemplate[] };
    return data.giftCardTemplates
      .filter((t) => t.published && !t.deactivated)
      .sort((a, b) => a.sortIndex - b.sortIndex);
  } catch {
    return [];
  }
}

// Ein Gutschein-Kauf enthaelt nur Gutscheine, nie Tickets, und braucht kein
// Event. Pro Position entweder eine Vorlage (templateID) oder ein frei
// gewaehlter Betrag in Cent (balance).
export type GiftCardItemInput = {
  templateID?: string;
  balance?: number;
  quantity: number;
};

export async function createDirectGiftCardPurchase(input: {
  birthday: string;
  mail: string;
  firstName: string;
  lastName: string;
  items: GiftCardItemInput[];
}): Promise<DirectPurchaseResponse> {
  const res = await fetch(`${API_BASE}/purchase-requests/direct`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      birthday: input.birthday,
      mail: input.mail,
      firstname: input.firstName,
      lastname: input.lastName,
      gender: "UNKNOWN" satisfies Gender,
      address: { street: "", houseNumber: "", zip: "", city: "", country: "" },
      codes: [],
      discountCodes: [],
      dryRun: false,
      items: [],
      giftCardItems: input.items,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message ?? "Gutschein-Bestellung fehlgeschlagen.");
  }
  return data as DirectPurchaseResponse;
}
