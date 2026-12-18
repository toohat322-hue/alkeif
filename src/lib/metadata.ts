import { pageUrl } from "@/lib/url";
import type { Metadata } from "next";
import { site } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { ogImageAlt, ogImageSize } from "@/lib/ogImage";

export function pageMetadata({
  title,
  description,
  path,
  locale,
}: {
  title: string;
  description: string;
  /** Site path, e.g. "/menu" (public URLs have no language prefix). */
  path: string;
  locale: Locale;
}): Metadata {
  const url = pageUrl(path);
  const name = site.name[locale];
  // A page that defines its own `openGraph`/`twitter` replaces the layout's
  // wholesale, which drops the file-based share image — so set it explicitly.
  // The image route lives at its internal path (next.config.ts serves it as-is).
  const image = { url: `${site.url}/${locale}/opengraph-image`, ...ogImageSize, alt: ogImageAlt };
  const twitterImage = `${site.url}/${locale}/twitter-image`;
  return {
    // Full, hand-written page title (≤60 chars) — not run through the
    // layout's title template.
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: name,
      type: "website",
      locale: "en_US",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [twitterImage],
    },
  };
}
