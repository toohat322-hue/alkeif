"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/Link";
import { useLocalizedPathname } from "@/i18n/useLocalizedPathname";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { site } from "@/content/site";
import { navLinks } from "./nav-links";
import { MobileNav } from "./MobileNav";

export function Header() {
  const pathname = useLocalizedPathname();
  const dict = useDictionary();
  const locale = useLocale();
  // Only the homepage has a full-bleed Hero for the nav to sit transparently
  // over; every interior page starts with the solid bar.
  const transparent = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [overNight, setOverNight] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 96);
      // Which chapter is under the bar right now? A night-navy one gets the
      // light-on-dark treatment, a paper one the light bar. (State only
      // changes when the answer does, so this is not a re-render per frame.)
      const probe = 44;
      const night = Array.from(document.querySelectorAll("main .on-dark, footer.on-dark")).some((el) => {
        const rect = el.getBoundingClientRect();
        return rect.top <= probe && rect.bottom >= probe;
      });
      setOverNight(night);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    // Deferred into a frame callback (rather than run synchronously here) so
    // state updates never happen directly in the effect body.
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // Over the Hero footage the bar is fully transparent; anywhere else it is a
  // bar — translucent night-navy over a night chapter, paper-white otherwise.
  const heroOverlay = transparent && !scrolled;
  const overDark = heroOverlay || overNight || mobileOpen;

  return (
    <>
      <header
        // Only exempt from the gallery/mobile-nav focus-trap's "inert
        // everything else" sweep while *this* header's own mobile dialog is
        // the one open — otherwise (e.g. the gallery lightbox open instead)
        // the header must be inerted like any other background content.
        data-focus-trap-exempt={mobileOpen || undefined}
        className={`sticky top-0 z-50 w-full transition-[background-color,box-shadow,border-color] duration-500 ease-out ${
          mobileOpen || heroOverlay
            ? "on-dark border-b border-transparent bg-transparent shadow-none"
            : overNight
              ? "on-dark border-b border-white/10 bg-background/70 backdrop-blur-md"
              : "border-b border-border bg-background/90 shadow-[0_1px_24px_-4px_rgba(27,42,94,0.1)] backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:h-[88px] md:px-10 xl:px-16">
          {/*
           * `useFocusTrap` exempts <header> itself (see data-focus-trap-exempt
           * above) so this toggle button stays clickable to close the menu —
           * but everything else in the header should still go inert while the
           * mobile dialog is open, hence `inert` here and below.
           */}
          <Link
            href="/"
            aria-label={dict.nav.homeAria(site.name[locale])}
            className="flex items-center"
            inert={mobileOpen}
          >
            <Image
              src="/brand/logo.png"
              alt={site.name[locale]}
              width={1055}
              sizes="(max-width: 767px) 116px, 150px"
              height={586}
              preload
              // `brightness-0 invert` turns every opaque pixel pure white
              // (alpha/shape untouched) without a separate white asset —
              // active while the header sits over the Hero footage (or the
              // open night-navy menu), where the logo's own navy ink would
              // disappear. It's also larger there, so over the film the mark
              // reads as part of the opening frame; on the switch to the
              // solid bar it eases down to the standard size and back to the
              // original brand colour on the same timeline as the bar's own
              // background/shadow transition.
              className={`w-auto transition-[filter,height] duration-500 ease-out ${
                heroOverlay
                  ? "h-14 brightness-0 invert md:h-[76px]"
                  : overDark
                    ? "h-12 brightness-0 invert md:h-16"
                    : "h-12 md:h-16"
              }`}
            />
          </Link>

          <nav aria-label={dict.nav.primaryLabel} className="hidden items-center gap-6 xl:gap-9 lg:flex" inert={mobileOpen}>
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative py-1 text-[13px] font-medium tracking-[0.06em] transition-colors hover:text-accent ${
                    active ? "text-accent" : "text-text-primary"
                  }`}
                >
                  {dict.nav[link.key]}
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-0.5 start-0 h-px bg-accent transition-all duration-500 ease-out ${
                      active ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 xl:gap-6">
            <button
              type="button"
              aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((v) => !v)}
              className="-me-2 flex h-11 w-11 items-center justify-center rounded-full text-text-primary lg:hidden"
            >
              {/* Two hairlines that cross into an X. Icon-only on purpose: the
                  word "Menu" now means the food menu, so it can't also label
                  this toggle. */}
              <span aria-hidden="true" className="relative block h-3 w-7">
                <span
                  className={`absolute inset-x-0 h-px bg-current transition-all duration-500 ease-out ${
                    mobileOpen ? "top-1/2 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute inset-x-0 h-px bg-current transition-all duration-500 ease-out ${
                    mobileOpen ? "top-1/2 -rotate-45" : "bottom-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/*
       * Rendered as a sibling of <header>, not nested inside it: Header
       * gets backdrop-blur (a real backdrop-filter) once it goes solid, and
       * backdrop-filter on an ancestor establishes a new containing block
       * for position:fixed descendants. Nested here, MobileNav's fixed
       * inset-0 box would resolve against Header's own ~64-88px box instead
       * of the viewport, collapsing it to zero height.
       */}
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
