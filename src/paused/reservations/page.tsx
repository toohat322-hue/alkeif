import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { ReservationForm } from "@/components/forms/ReservationForm";
import { OpenStatus } from "@/components/shared/OpenStatus";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd } from "@/lib/schema";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale, type Locale } from "@/i18n/config";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  return pageMetadata({
    title: dict.meta.reservations.seoTitle,
    description: dict.meta.reservations.description(site.name[locale]),
    path: "/reservations",
    locale,
  });
}

/**
 * A short hero and one form — the reservation card is the page. Everything a
 * guest needs (hours status, a phone fallback, the large-party redirect) sits
 * either right in the form or in a single line underneath it, instead of a
 * separate sidebar of supporting copy.
 */
export default async function ReservationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  const t = dict.pages.reservations;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: dict.common.home, href: "/" },
            { name: dict.meta.reservations.title, href: "/reservations" },
          ],
          locale
        )}
      />

      <PageHero size="compact" eyebrow={t.eyebrow} title={t.title} description={t.subtitle} />

      <Container className="pb-16 md:pb-24">
        <ReservationForm />

        <p className="mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center text-sm text-text-secondary">
          <OpenStatus showHours={false} />
          {site.social.whatsapp && (
            <a href={site.social.whatsapp} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 lg:hidden">Chat on WhatsApp</a>
          )}
          <span aria-hidden="true" className="opacity-50">
            ·
          </span>
          <span>
            {t.byPhone}{" "}
            <a
              href={`tel:${site.contact.reservationsPhoneHref}`}
              dir="ltr"
              className="whitespace-nowrap font-medium text-text-primary underline underline-offset-4 hover:text-accent"
            >
              {site.contact.reservationsPhoneDisplay}
            </a>
          </span>
        </p>
      </Container>
    </>
  );
}
