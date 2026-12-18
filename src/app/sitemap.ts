import { pageUrl } from "@/lib/url";
import type { MetadataRoute } from "next";

const routes = [
  "",
  "/menu",
  "/our-story",
  "/gallery",
  "/private-dining",
  "/events",
  "/location-contact",
  "/faq",
  "/legal/privacy-policy",
  "/legal/terms",
  "/legal/accessibility",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((path) => ({ url: pageUrl(path) }));
}
