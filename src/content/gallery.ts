import type { GalleryImage } from "./types";

// Gallery entries — real photos of ALKEIF only (see content/media.ts).
// Add an entry here together with its photo slot when a new photo arrives.
export const galleryImages: GalleryImage[
  ] = [
  {
    id: "g1",
    category: "Interior",
    caption: { en: "Main Dining Room" },
    alt: {
      en: "The ALKEIF dining room with the illuminated ALKEIF sign, patterned chairs, round marble tables and gold table lamps.",
    },
    tone: "warm",
  },
  {
    id: "g3",
    category: "Lounge",
    caption: { en: "Beverage Counter" },
    alt: {
      en: "The ALKEIF beverage counter with backlit shelves, crystal pendant lights and a marble table in the foreground.",
    },
    tone: "cool",
  },
  {
    id: "g4",
    category: "Lounge",
    caption: { en: "Lounge Seating" },
    alt: {
      en: "A lounge corner with cream armchairs around a marble table, gold accents and a backlit marble wall.",
    },
    tone: "deep",
  },
  {
    id: "g7",
    category: "Lounge",
    caption: { en: "Lounge Table" },
    alt: {
      en: "A marble table in the lounge with a gold lamp and the ALKEIF menu card.",
    },
    tone: "warm",
  },
  {
    id: "g11",
    category: "Interior",
    caption: { en: "The Dining Room" },
    alt: {
      en: "The ALKEIF dining room with a wall-mounted screen, patterned chairs and warm lighting.",
    },
    tone: "warm",
  },
];

/** Filter tabs: "All" plus only the categories that currently have photos. */
export const galleryCategories = ["All", "Interior", "Lounge"] as const;
