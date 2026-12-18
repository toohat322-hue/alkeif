import type { Metadata } from "next";
import { Email, LegalArticle, Phone } from "../LegalArticle";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale, type Locale } from "@/i18n/config";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  return pageMetadata({
    title: dict.meta.accessibility.seoTitle,
    description: dict.meta.accessibility.description(site.name[locale]),
    path: "/legal/accessibility",
    locale,
  });
}

export default async function AccessibilityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  return (
    <LegalArticle title={dict.meta.accessibility.title}>
      <p>
        If you have difficulty using the {site.name[locale]} website, call <Phone /> or email{" "}
        <Email />. You can ask for menu details, prices, hours, directions or help planning your visit.
        For table reservations, please call the restaurant directly.
      </p>
      <h2>Using the website</h2>
      <p>
        Press Tab near the start of a page to reach the “Skip to content” link. The menu lists
        items and both payment prices as text. You can read the restaurant address and hours
        without interacting with the embedded map.
      </p>
      <p>
        The homepage shows a still photograph until you select “Play Vegas Skyline”. Select
        “Return to Restaurant Photo” to stop playback. The video is decorative and you can use
        the site without playing it.
      </p>
      <h2>Reporting a barrier</h2>
      <p>
        Please tell us which page you were using, what you were trying to do and where you ran
        into difficulty. If helpful, include your browser or assistive technology and the format
        you prefer for a reply.
      </p>
      <h2>Access at the restaurant</h2>
      <p>
        Before your visit, contact us about entrance access, seating, restrooms or event spaces
        so you can discuss your specific needs with our team.
      </p>
    </LegalArticle>
  );
}
