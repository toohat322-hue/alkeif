import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { MapEmbed } from "@/components/shared/MapEmbed";
import { AddressLink } from "@/components/shared/AddressLink";
import { SocialLinks } from "@/components/shared/SocialLinks";
import { OpenStatus } from "@/components/shared/OpenStatus";
import { ButtonLink } from "@/components/ui/Button";
import { ContactActions } from "@/components/shared/ContactActions";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd } from "@/lib/schema";
import { weekHours } from "@/lib/hours";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale, type Locale } from "@/i18n/config";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  return pageMetadata({
    title: dict.meta.locationContact.seoTitle,
    description: dict.meta.locationContact.description(site.name[locale]),
    path: "/location-contact",
    locale,
  });
}

const sectionHeading = "text-[11px] font-medium uppercase tracking-[0.25em] text-text-muted";

export default async function LocationContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  const t = dict.pages.locationContact;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: dict.common.home, href: "/" },
            { name: dict.meta.locationContact.title, href: "/location-contact" },
          ],
          locale
        )}
      />

      <PageHero eyebrow={t.eyebrow} title={t.title} />

      <section className="py-16 md:py-24">
        <Container className="grid gap-16 lg:grid-cols-2 lg:gap-24">
          <div className="min-w-0 space-y-14">
            <div>
              <h2 className={sectionHeading}>{t.addressTitle}</h2>
              <AddressLink
                ariaLabel={dict.common.addressAria}
                className="mt-4 font-display text-2xl leading-snug text-text-primary md:text-3xl"
                pinClassName="mt-1.5 size-6"
              />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-secondary">{site.address.landmark[locale]}</p>
            </div>

            <div>
              <h2 className={sectionHeading}>{t.contactTitle}</h2>
              <dl className="mt-4 space-y-3 text-base text-text-secondary">
                <div className="flex gap-4">
                  <dt className="w-32 shrink-0 text-text-muted">{t.general}</dt>
                  <dd className="min-w-0 break-words">
                    <a href={`tel:${site.contact.phoneHref}`} dir="ltr" className="hover:text-accent">
                      {site.contact.phoneDisplay}
                    </a>
                  </dd>
                </div>
                <div className="flex gap-4">
                  <dt className="w-32 shrink-0 text-text-muted">{t.email}</dt>
                  <dd className="min-w-0 break-words">
                    <a href={`mailto:${site.contact.email}`} className="hover:text-accent">
                      <bdi>{site.contact.email}</bdi>
                    </a>
                  </dd>
                </div>
              </dl>
              <SocialLinks className="mt-8" />
            </div>

          </div>

          <div className="flex min-w-0 flex-col gap-12">
            <div>
              <MapEmbed locale={locale} title={dict.common.mapTitle} />
              <ButtonLink
                href={site.address.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                arrow
                className="mt-6 w-full px-8 py-3.5 sm:w-auto"
                ariaLabel={dict.locationHours.mapAria(site.name[locale])}
              >
                {dict.common.getDirections}
              </ButtonLink>
            </div>

            <div>
              <h2 className={sectionHeading}>{t.hoursTitle}</h2>
              {/* Live: evaluated on the client, in Las Vegas time (this page
                  is statically generated, so it can't be computed here). */}
              <OpenStatus className="mt-3 text-sm text-text-secondary" />
              <p className="mt-1 text-xs text-text-muted">{t.pacificTime}</p>
              <table className="mt-5 w-full text-sm">
                <caption className="sr-only">{t.hoursTitle}</caption>
                <tbody>
                  {weekHours(locale, dict.locationHours.closed).map((row) => (
                    <tr key={row.day} className="border-b border-border last:border-0">
                      <th scope="row" className="py-3 pe-4 text-start font-normal text-text-secondary">
                        {dict.common.days[row.day]}
                      </th>
                      <td className="py-3 text-end text-text-primary">
                        {row.lines.map((line) => (
                          <span key={line} className="block">
                            {line}
                          </span>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-secondary">{site.walkInPolicy[locale]}</p>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-border bg-surface py-16 md:py-28">
        <Container className="mx-auto max-w-2xl">
          <h2 className="text-headline font-display text-text-primary">{t.getInTouch}</h2>
          <p className="mt-4 text-base leading-relaxed text-text-secondary">
            {t.contactIntro}
          </p>
          <p className="mt-4 text-base leading-relaxed text-text-secondary">
            For table reservations, call us directly at{" "}
            <a href={`tel:${site.contact.phoneHref}`} className="whitespace-nowrap text-primary underline underline-offset-4">
              {site.contact.phoneDisplay}
            </a>. For questions, comments, concerns or special events, call or email{" "}
            <a href={`mailto:${site.contact.email}`} className="text-primary underline underline-offset-4">
              {site.contact.email}
            </a>.
          </p>
          <ContactActions />
        </Container>
      </section>
    </>
  );
}
