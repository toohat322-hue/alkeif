import type { DayHours, LocalizedText } from "./types";

// Shared facts for visible copy, links, email, booking rules and JSON-LD.
const phoneDisplay = "(702) 640-9999";
const phoneHref = "+1" + phoneDisplay.replace(/\D/g, "");
const email = "alkeifrestaurantandloungevegas@gmail.com";
const mapsUrl = "https://maps.app.goo.gl/HFZ8TcefY5WuKbrQ6";
const location = {
  line1: "3650 S Jones Blvd",
  line2: "Suite 11",
  city: "Las Vegas",
  state: "NV",
  zip: "89103",
  country: "US",
  countryName: "United States",
};
export const street = `${location.line1}, ${location.line2}`;
export const fullAddress = `${street}, ${location.city}, ${location.state} ${location.zip}`;
const service = { open: "18:00", close: "01:00" };
const saturday = { ...service, close: "02:00" };

export const site = {
  // Public business name — use it exactly, everywhere (NAP consistency for
  // local SEO). `legalName` (with LLC) is for legal text only.
  name: { en: "Alkeif Restaurant & Lounge" } satisfies LocalizedText,
  /** Short form for tight spaces (app short_name). */
  shortName: "Alkeif",
  legalName: "Alkeif Restaurant & Lounge LLC",
  tagline: {
    en: "International fusion restaurant & lounge in Las Vegas",
  } satisfies LocalizedText,
  shortDescription: {
    en: "Burgers, Italian pasta, salads, sharing platters, desserts, fresh coffee, handcrafted smoothies and hookah in Las Vegas.",
  } satisfies LocalizedText,
  priceRange: "$$",
  /** schema.org servesCuisine. */
  cuisines: ["International", "Fusion", "Mediterranean"],

  // Canonical origin, no trailing slash, no www (www should redirect here at
  // the host/DNS level). Feeds canonical URLs, hreflang, sitemap.xml,
  // robots.txt, Open Graph and JSON-LD.
  url: "https://alkeiflv.com",

  contact: {
    phoneDisplay,
    phoneHref,
    reservationsPhoneDisplay: phoneDisplay,
    reservationsPhoneHref: phoneHref,
    email,
    privateDiningEmail: email,
    pressEmail: email,
  },
  address: {
    ...location,
    mapsUrl,
    mapEmbedUrl: `https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&output=embed`,
    lat: 36.1231,
    lng: -115.2242,
    // Shown directly under the address block, which already states the
    // suite number — this note adds an arrival cue, not another repetition
    // of it.
    landmark: {
      en: "Look for the ALKEIF signage at the entrance.",
    } satisfies LocalizedText,
  },

  // Parking / valet / rideshare details were removed: they described a
  // previous fictional address. Re-add a `parking` block (and the Parking
  // section on the Location page + the FAQ entry) once the client confirms
  // the real arrangements — see CONTENT_TODO.md.

  // `day` is an internal English matching key (see lib/hours.ts /
  // lib/reservations.ts) — never localize it. There's no `label` field
  // here anymore: display labels are always computed fresh from open/close
  // via formatDayHours(day, locale, closedLabel), so the two locales can
  // never drift out of sync with each other.
  //
  // Each day is a list of `periods` (usually one) so a day can be closed
  // (empty array), a single continuous service, or multiple separate
  // services in the same day (Sunday's brunch + dinner). A period's `close`
  // may be numerically *earlier* than its `open` — that means it runs past
  // midnight into the next calendar day (e.g. Mon–Thu run 17:00 to 01:00);
  // every consumer of this data (isOpenNow, reservation slot generation,
  // JSON-LD) is written to handle that correctly, so don't "fix" a close
  // time that looks smaller than its open time.
  //
  // Display order everywhere (one row per day, see lib/hours.ts weekHours).
  hours: [
    { day: "Sunday", periods: [service] },
    { day: "Monday", periods: [service] },
    { day: "Tuesday", periods: [service] },
    { day: "Wednesday", periods: [service] },
    { day: "Thursday", periods: [service] },
    { day: "Friday", periods: [service] },
    { day: "Saturday", periods: [saturday] },
  ] satisfies DayHours[],

  holidayOverrides: [
    // { date: "2026-12-24", label: "Christmas Eve — 5:00 PM – 9:00 PM" },
  ],

  walkInPolicy: {
    en: "Walk-ins welcome in the lounge as space allows.",
  } satisfies LocalizedText,

  // Official profiles, as supplied by the client. Rendered as brand icons by
  // components/shared/SocialLinks.tsx (footer, home Contact section, Location
  // page) and listed in the JSON-LD `sameAs`. Remove a key to hide it.
  social: {
    tiktok: "https://www.tiktok.com/@alkeiflv",
    instagram: "https://www.instagram.com/alkeiflv",
    facebook: "https://www.facebook.com/share/1HBRTUiy1i/",
    whatsapp: `https://wa.me/${phoneHref.slice(1)}`,
    googleMaps: mapsUrl,
  } as { tiktok?: string; instagram?: string; facebook?: string; whatsapp?: string; googleMaps?: string },

  reservations: {
    // Email requests only. Staff must confirm the table.
    slotMinutes: 30,
    lastSeatingBufferMinutes: 30,
    calendarDurationMinutes: 90,
    privateDiningSuggestion: 8,
    partySizeMin: 1,
    partySizeMax: 12,
    leadTimeMinutesMinimum: 90,
    // The homepage promises "reservations open 60 days out" — enforced in
    // the form (max date) and re-checked by the API.
    maxAdvanceDays: 60,
  },
} as const;

export type SiteContent = typeof site;
