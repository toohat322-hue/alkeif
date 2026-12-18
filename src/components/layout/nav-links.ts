// `key` maps to a field in dict.nav (see src/i18n/dictionaries) — hrefs stay
// locale-agnostic ("/menu", not "/en/menu"); the locale-aware <Link>
// wrapper (src/i18n/Link.tsx) adds the prefix at render time.
//
export const navLinks = [
  { href: "/", key: "home" },
  { href: "/our-story", key: "about" },
  { href: "/menu", key: "menu" },
  { href: "/events", key: "events" },
  { href: "/gallery", key: "gallery" },
  { href: "/private-dining", key: "privateDining" },
  { href: "/location-contact", key: "contact" },
] as const;

/** Secondary destinations — footer only, so the main navigation stays short. */
export const moreLinks = [
  { href: "/faq", key: "faq" },
] as const;
