"use client";

import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { useDictionary } from "@/i18n/DictionaryProvider";

export default function NotFound() {
  const dict = useDictionary();
  const t = dict.notFound;

  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">{t.eyebrow}</p>
      <h1 className="mt-3 text-4xl md:text-5xl">{t.title}</h1>
      <p className="mt-4 max-w-sm text-text-secondary">
        {t.description}
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/">{t.backHome}</ButtonLink>
        <ButtonLink href="/menu" variant="secondary">
          {t.viewMenu}
        </ButtonLink>
        <ButtonLink href="/location-contact" variant="secondary">
          {dict.common.contactUs}
        </ButtonLink>
      </div>
    </Container>
  );
}
