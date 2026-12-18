import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { site } from "@/content/site";

const linkStyle = "text-text-primary underline underline-offset-4 hover:text-accent";

export function Phone() {
  return (
    <a href={`tel:${site.contact.phoneHref}`} className={linkStyle}>
      {site.contact.phoneDisplay}
    </a>
  );
}

export function Email() {
  return (
    <a href={`mailto:${site.contact.email}`} className={linkStyle}>
      {site.contact.email}
    </a>
  );
}

export function LegalArticle({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Container className="max-w-2xl py-16 md:py-24">
      <Eyebrow>Legal</Eyebrow>
      <h1 className="text-3xl md:text-5xl">{title}</h1>
      <div className="mt-8 space-y-6 text-[15px] leading-relaxed text-text-secondary [&_h2]:text-xl [&_h2]:text-text-primary">
        {children}
      </div>
    </Container>
  );
}
