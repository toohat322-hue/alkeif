import type { Metadata } from "next";
import { Email, LegalArticle, Phone } from "../LegalArticle";
import { Link } from "@/i18n/Link";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale, type Locale } from "@/i18n/config";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  return pageMetadata({
    title: dict.meta.terms.seoTitle,
    description: dict.meta.terms.description(site.name[locale]),
    path: "/legal/terms",
    locale,
  });
}

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  return (
    <LegalArticle title={dict.meta.terms.title}>
      <p>
        These terms cover your use of the {site.name[locale]} website to browse our menu, plan a
        visit and contact the restaurant. Please use the site lawfully and avoid interfering with
        its operation or other visitors’ access.
      </p>
      <h2>Table reservations and events</h2>
      <p>
        To reserve a table, call <Phone /> and confirm the date, time and party size with our team.
        Opening a contact link or sending a message does not reserve a table or secure an event date.
      </p>
      <p>
        For private dining, birthdays or venue rentals, call us or email <Email />. Please confirm
        availability, pricing and arrangements directly with the restaurant before making plans.
        For questions about changes or cancellations, call us or see our{" "}
        <Link href="/faq" className="underline underline-offset-4">frequently asked questions</Link>.
      </p>
      <h2>Menu, prices and hours</h2>
      <p>
        Menu prices are in US dollars. Each item lists separate cash and non-cash prices.
        Happy Hour pricing applies only to the item and times shown on the menu. Hours and
        availability can change. Please check with our team if your visit depends on a particular
        item, promotion or event.
      </p>
      <p>
        Menu descriptions may not list every ingredient. If you have a food allergy or dietary
        restriction, speak with our team before ordering.
      </p>
      <h2>Website content and outside services</h2>
      <p>
        Text, images and videos may be protected by copyright. Please check with the relevant rights
        holder before reusing material where permission is required.
      </p>
      <p>
        External maps, messaging platforms and social media sites have their own terms and
        privacy practices. Our{" "}
        <Link href="/legal/privacy-policy" className="underline underline-offset-4">Privacy Policy</Link>{" "}
        explains what happens when you use this site or contact us.
      </p>
    </LegalArticle>
  );
}
