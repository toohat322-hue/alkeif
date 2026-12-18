"use client";

import { siWhatsapp } from "simple-icons";
import { BrandIcon } from "@/components/shared/SocialLinks";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { site } from "@/content/site";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { useLocalizedPathname } from "@/i18n/useLocalizedPathname";

const barLayoutClass = "flex items-stretch gap-2 border-t border-border p-3 lg:hidden";
// iOS reserves a swipe-up home-indicator strip below the viewport's visual
// bottom; without this the bar would sit flush against it instead of
// floating clear of it.
const barPadding = { paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" };

function BarButtons() {
  const dict = useDictionary();
  const locale = useLocale();
  return (
    <>
      <a
        href={`tel:${site.contact.phoneHref}`}
        aria-label={dict.common.callAria(site.name[locale], site.contact.phoneDisplay)}
        className="flex min-h-11 w-14 items-center justify-center rounded-md border border-border text-text-primary"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M6.6 10.8c1.4 2.8 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.9 21 3 13.1 3 3.9c0-.6.4-1 1-1h3.4c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.4 0 .8-.2 1L6.6 10.8Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      </a>
      {site.social.whatsapp && (
        <a href={site.social.whatsapp} target="_blank" rel="noopener noreferrer"
          aria-label={dict.common.social.whatsapp}
          className="grid min-h-11 w-11 place-items-center rounded-md border border-border text-primary">
          <BrandIcon icon={siWhatsapp} size={22} />
        </a>
      )}
      <ButtonLink href="/location-contact" className="flex-1 px-2">
        {dict.common.contactUs}
      </ButtonLink>
    </>
  );
}

/** Keep the mobile contact bar clear of the homepage contact buttons. */
export function StickyReserveBar() {
  const pathname = useLocalizedPathname();
  const isHome = pathname === "/";
  const [pastHero, setPastHero] = useState(false);
  const [overCta, setOverCta] = useState(false);

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.85);
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });

    const cta = document.getElementById("reserve-cta");
    const observer = cta
      ? new IntersectionObserver(([entry]) => setOverCta(entry.isIntersecting), { threshold: 0.25 })
      : null;
    if (cta) observer?.observe(cta);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, [isHome]);

  const hidden = isHome && (!pastHero || overCta);

  return (
    <>
      {/*
       * The real bar below is `fixed`, so it never reserves its own space in
       * the document flow. Without this invisible twin — same size, sitting
       * in normal flow right after the Footer — page content (a form's
       * submit button, the Footer's legal links) can end up permanently
       * trapped underneath it, since the browser stops scrolling once real
       * document height is exhausted. Hidden from assistive tech and from
       * tab order via `invisible` (visibility:hidden), not just visually.
       */}
      <div aria-hidden="true" className="bg-[#0a0f1e] lg:hidden">
        <div className={`invisible ${barLayoutClass}`} style={barPadding}>
          <BarButtons />
        </div>
      </div>
      {/* Also hidden via a CSS :has() rule (globals.css) whenever the mobile
          menu is open. */}
      <div
        data-hidden={hidden ? "true" : "false"}
        inert={hidden}
        className={`sticky-reserve-bar fixed inset-x-0 bottom-0 z-40 bg-background/95 backdrop-blur-sm ${barLayoutClass}`}
        style={barPadding}
      >
        <BarButtons />
      </div>
    </>
  );
}
