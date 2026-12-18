"use client";

import Image from "next/image";
import { Link } from "@/i18n/Link";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { site } from "@/content/site";
import { navLinks, moreLinks } from "./nav-links";
import { Container } from "@/components/ui/Container";
import { HoursSummary } from "@/components/shared/HoursSummary";
import { OpenStatus } from "@/components/shared/OpenStatus";
import { SocialLinks } from "@/components/shared/SocialLinks";
import { AddressLink } from "@/components/shared/AddressLink";

const legalLinks = [
  { href: "/legal/privacy-policy", key: "privacyPolicy" },
  { href: "/legal/terms", key: "termsOfUse" },
  { href: "/legal/accessibility", key: "accessibilityStatement" },
] as const;

// "Home" is the logo; every other primary and secondary destination is listed.
const exploreLinks = [...navLinks.filter((l) => l.href !== "/"), ...moreLinks];

const columnHeading = "mb-5 text-[11px] font-medium uppercase tracking-[0.25em] text-text-muted";
const footerLink = "text-sm text-text-secondary transition-colors hover:text-accent";

/**
 * A short footer: brand, every page, socials, legal. Address, phone, e-mail
 * and hours are shown on every page *except* the homepage, where the Contact
 * section directly above already carries them — so nothing repeats.
 */
export function Footer() {
  const dict = useDictionary();
  const locale = useLocale();
  // The full NAP (name, address, phone) and hours appear in the footer on
  // every page, homepage included — consistent NAP is a local-SEO signal.
  const showVisit = true;

  return (
    <footer className="on-dark relative overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pattern-star pointer-events-none absolute inset-0 opacity-[0.03] [mask-image:radial-gradient(60%_60%_at_100%_0%,black,transparent)]"
      />
      <Container className="relative pt-14 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className={showVisit ? "lg:col-span-4" : "lg:col-span-6"}>
            <Link href="/" aria-label={dict.nav.homeAria(site.name[locale])} className="inline-flex">
              <Image
                src="/brand/logo.png"
                alt={site.name[locale]}
                width={1055}
                sizes="(max-width: 767px) 116px, 150px"
                height={586}
                className="h-16 w-auto brightness-0 invert md:h-20"
              />
            </Link>
            <p className="mt-6 max-w-sm font-display text-xl leading-snug text-balance text-text-primary md:text-2xl">
              {dict.footer.statement}
            </p>
            <SocialLinks className="mt-7" />
          </div>

          <div
            className={`grid grid-cols-2 gap-x-8 gap-y-12 ${
              showVisit ? "sm:grid-cols-3 lg:col-span-8" : "lg:col-span-6 lg:justify-items-end"
            }`}
          >
            <nav aria-label={dict.footer.navLabel} className={`min-w-0 ${showVisit ? "" : "col-span-2 lg:col-span-1"}`}>
              <h2 className={columnHeading}>{dict.footer.explore}</h2>
              <ul className={showVisit ? "space-y-3" : "grid grid-cols-2 gap-x-10 gap-y-3"}>
                {exploreLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={footerLink}>
                      {dict.nav[l.key]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {showVisit && (
              <>
                <div className="min-w-0">
                  <h2 className={columnHeading}>{dict.footer.visit}</h2>
                  <div className="space-y-1 break-words text-sm text-text-secondary">
                    <AddressLink ariaLabel={dict.common.addressAria} className="leading-relaxed" />
                    <p className="pt-3">
                      <a href={`tel:${site.contact.phoneHref}`} dir="ltr" className="transition-colors hover:text-accent">
                        {site.contact.phoneDisplay}
                      </a>
                    </p>
                    <p>
                      <a href={`mailto:${site.contact.email}`} className="transition-colors hover:text-accent">
                        <bdi>{site.contact.email}</bdi>
                      </a>
                    </p>
                    <p className="pt-3">
                      <a
                        href={site.address.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-text-primary underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                      >
                        {dict.common.getDirections}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="col-span-2 min-w-0 sm:col-span-1">
                  <h2 className={columnHeading}>{dict.footer.hours}</h2>
                  <OpenStatus showHours={false} className="mb-4 text-sm text-text-secondary" />
                  <HoursSummary />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Physical right padding (in both LTR and RTL) keeps this last row
            clear of the floating WhatsApp button, which sits bottom-right. */}
        <div className="mt-14 flex flex-col-reverse items-start justify-between gap-6 border-t border-white/10 py-7 pr-20 sm:flex-row sm:items-center md:mt-16 md:pr-24">
          <p className="text-xs text-text-muted">
            © {new Date().getFullYear()} {site.name[locale]}. {dict.footer.allRightsReserved}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-xs text-text-muted transition-colors hover:text-accent">
                  {dict.footer[l.key]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
