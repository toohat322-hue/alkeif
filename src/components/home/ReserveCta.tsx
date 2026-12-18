"use client";

import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { TextLink } from "@/components/ui/TextLink";
import { OpenStatus } from "@/components/shared/OpenStatus";
import { interior } from "@/content/media";
import { useDictionary } from "@/i18n/DictionaryProvider";

export function ReserveCta() {
  const dict = useDictionary();
  const t = dict.home.reserve;

  return (
    <section
      id="reserve-cta"
      className="on-dark relative isolate overflow-hidden bg-background py-12 text-center md:py-20"
    >
      <div className="absolute inset-0 -z-10">
        <Media
          fill
          src={interior.barTable.src}
          objectPosition={interior.barTable.position}
          alt={t.imageAlt}
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-background/70" />
        <div
          className="absolute inset-0"
          style={{ backgroundImage: "radial-gradient(55% 55% at 50% 50%, rgba(10,15,30,0.35), rgba(10,15,30,0.85))" }}
        />
        <div className="grain-overlay" />
      </div>

      <Container className="relative z-10">
        <Reveal variant="fade">
          <Eyebrow align="center">{t.eyebrow}</Eyebrow>
        </Reveal>
        <h2 className="mx-auto text-display font-display text-text-primary">
          <RevealText text={t.title} />
        </h2>
        <Reveal variant="blur" delay={90}>
          <p className="mx-auto mt-7 max-w-md text-base leading-[1.8] text-text-secondary md:text-lg">{t.body}</p>
        </Reveal>
        <Reveal variant="fade-up" delay={120} className="mt-10">
          <ButtonLink
            href="/location-contact"
            arrow
            className="px-10 py-4 text-[15px]"
          >
            {dict.common.contactUs}
          </ButtonLink>
        </Reveal>
        <Reveal variant="fade" delay={170} className="mt-8 flex flex-col items-center gap-5 text-sm text-text-secondary">
          <OpenStatus />
          <TextLink href="/private-dining">{t.groups}</TextLink>
        </Reveal>
      </Container>
    </section>
  );
}
