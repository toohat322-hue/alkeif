"use client";

import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { TextLink } from "@/components/ui/TextLink";
import { HoursSummary } from "@/components/shared/HoursSummary";
import { OpenStatus } from "@/components/shared/OpenStatus";
import { AddressLink } from "@/components/shared/AddressLink";
import { MapEmbed } from "@/components/shared/MapEmbed";
import { SocialLinks } from "@/components/shared/SocialLinks";
import { site } from "@/content/site";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";

const label = "text-[11px] font-medium uppercase tracking-[0.25em] text-text-muted";

/**
 * Everything a guest needs to find and reach the restaurant, once: address
 * and directions, phone and email, opening hours. The Footer leaves these out
 * on the homepage (it shows them on every other page) so nothing repeats.
 */
export function Contact() {
  const dict = useDictionary();
  const locale = useLocale();
  const t = dict.home.contact;

  return (
    <section id="contact" className="scroll-mt-16 bg-background py-11 md:py-16">
      <Container>
        <div>
          <Reveal variant="fade">
            <Eyebrow>{t.eyebrow}</Eyebrow>
          </Reveal>
          <h2 className="text-headline font-display text-text-primary">
            <RevealText text={t.title} />
          </h2>
        </div>

        {/* Two columns on desktop (details | map), stacked on mobile. */}
        <div className="mt-8 grid gap-8 border-t border-border pt-6 md:mt-10 md:pt-8 lg:grid-cols-2 lg:gap-16">
          <Reveal variant="fade-up" delay={100} className="grid content-start gap-10 sm:grid-cols-2">
          <div>
            <h3 className={label}>{dict.footer.visit}</h3>
            <AddressLink ariaLabel={dict.common.addressAria} className="mt-4 text-base leading-relaxed text-text-primary" />
          </div>

          <div>
            <h3 className={label}>{dict.pages.locationContact.contactTitle}</h3>
            <div className="mt-4 space-y-1 text-base text-text-primary">
              <p className="text-sm text-text-secondary">Call for table reservations</p>
              <a
                href={`tel:${site.contact.phoneHref}`}
                dir="ltr"
                className="block w-fit py-1 font-display text-2xl transition-colors hover:text-accent"
              >
                {site.contact.phoneDisplay}
              </a>
              <a
                href={`mailto:${site.contact.email}`}
                className="block w-fit break-all py-1 text-text-secondary transition-colors hover:text-accent"
              >
                <bdi>{site.contact.email}</bdi>
              </a>
            </div>
          </div>

          <div>
            <h3 className={label}>{dict.footer.hours}</h3>
            <OpenStatus showHours={false} className="mt-4 text-sm text-text-primary" />
            <HoursSummary className="mt-4" />
          </div>

          <div>
            <h3 className={label}>{dict.common.social.heading}</h3>
            <SocialLinks className="mt-4" compact />
          </div>
          </Reveal>

          <Reveal variant="fade-up" delay={90} className="min-w-0">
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
          </Reveal>
        </div>

        <Reveal variant="fade" delay={90} className="mt-12">
          <TextLink href="/location-contact">{t.more}</TextLink>
        </Reveal>
      </Container>
    </section>
  );
}
