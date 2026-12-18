/** A piece of user-facing copy, keyed by locale. The site is English-only,
 *  so `en` is the only key; the shape is kept so content files and
 *  components read copy the same way everywhere (`text[locale]`). */
export interface LocalizedText {
  en: string;
}

export type DietaryTag = "V" | "VG" | "GF" | "Nuts" | "Spicy";

export type MenuPrices = { cash: string; nonCash: string };

export interface MenuItem {
  slug: string;
  name: LocalizedText;
  /** Many items (salads, drinks…) are listed by name and price alone. */
  description?: LocalizedText;
  prices: MenuPrices;
  dietary?: DietaryTag[];
  /** Shown in the homepage's menu preview (src/components/home/MenuPreview.tsx). */
  featured?: boolean;
  available?: boolean; // false = 86'd / sold out, still rendered
}

export interface MenuCategory {
  slug: string;
  name: LocalizedText;
  note?: LocalizedText;
  items: MenuItem[];
  /** An unpriced list shown after the items (e.g. a list of flavors). */
  list?: {
    title: LocalizedText;
    items: LocalizedText[];
  };
}

export interface GalleryImage {
  id: string;
  category: "Food" | "Interior" | "Exterior" | "Lounge" | "Events";
  caption: LocalizedText;
  alt: LocalizedText;
  tone: "warm" | "cool" | "deep";
}

export interface Testimonial {
  id: string;
  quote: LocalizedText;
  author: string;
  source: string;
}

export interface EventItem {
  slug: string;
  title: LocalizedText;
  date: string; // ISO date
  endDate?: string;
  description: LocalizedText;
  rsvpRequired: boolean;
}

export interface FaqItem {
  question: LocalizedText;
  answer: LocalizedText;
  href?: string;
  linkLabel?: LocalizedText;
}

export interface HoursPeriod {
  /** 24h "HH:MM". */
  open: string;
  /** 24h "HH:MM" — may be numerically earlier than `open`, meaning the
   *  period runs past midnight into the next day (e.g. 17:00 -> 01:00). */
  close: string;
  /** Only set when a day has more than one distinct service (e.g. Sunday's
   *  brunch and dinner) — shown ahead of the time range. */
  label?: LocalizedText;
}

export interface DayHours {
  /** English weekday name — an internal matching key, never localized (see
   *  lib/hours.ts). */
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
  /** Empty = closed all day. */
  periods: HoursPeriod[];
}

export interface PrivateDiningSpace {
  slug: string;
  name: LocalizedText;
  capacityMin: number;
  capacityMax: number;
  description: LocalizedText;
  features: LocalizedText[];
}
