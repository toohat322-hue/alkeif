"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Link } from "@/i18n/Link";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { OpenStatus } from "@/components/shared/OpenStatus";
import { site } from "@/content/site";
import { navLinks } from "./nav-links";
import { useFocusTrap } from "@/lib/useFocusTrap";

/**
 * Full-screen night-navy menu. A circular curtain opens from the header's
 * toggle button (the end edge — right in LTR, left in RTL; see .mobile-nav in
 * globals.css) and the entries rise in one after another. Large editorial
 * type, numbered, with the language switch, phone and address kept in easy
 * reach at the bottom.
 */
export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const dict = useDictionary();

  useFocusTrap(navRef, open);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <div
      id="mobile-nav"
      ref={navRef}
      role="dialog"
      aria-modal="true"
      aria-label={dict.nav.mobileLabel}
      data-open={open ? "true" : "false"}
      // Closed = not focusable and not in the accessibility tree (the
      // visibility transition alone would only hide it visually).
      inert={!open}
      className="mobile-nav on-dark fixed inset-0 z-40 overflow-y-auto bg-background lg:hidden"
    >
      <div
        aria-hidden="true"
        className="pattern-star pointer-events-none absolute inset-0 opacity-[0.04] [mask-image:radial-gradient(70%_50%_at_100%_0%,black,transparent)]"
      />
      <div className="grain-overlay" />

      <div className="relative flex min-h-full flex-col px-6 pb-8 pt-28 md:px-10">
        <button ref={closeRef} className="sr-only" onClick={onClose}>
          {dict.common.close}
        </button>

        <nav aria-label={dict.nav.primaryLabel} className="flex-1">
          <ul>
            {navLinks.map((link, i) => (
              <li key={link.href} className="mn-item border-b border-white/10" style={{ "--i": i } as CSSProperties}>
                <Link
                  href={link.href}
                  onClick={onClose}
                  className="group flex items-baseline gap-5 py-[0.7rem] font-display text-[clamp(1.9rem,1.2rem+3.4vw,3.4rem)] leading-tight transition-colors hover:text-accent text-text-primary"
                >
                  <span aria-hidden="true" className="w-6 shrink-0 font-sans text-xs tabular-nums tracking-widest text-text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="transition-transform duration-500 ease-out group-hover:translate-x-2">
                    {dict.nav[link.key]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mn-item mt-10 space-y-5" style={{ "--i": navLinks.length + 1 } as CSSProperties}>
          <div className="space-y-1 text-sm text-text-secondary">
            <p>
              <a href={`tel:${site.contact.phoneHref}`} dir="ltr" className="hover:text-accent">
                {site.contact.phoneDisplay}
              </a>
            </p>
            <p className="text-text-muted">
              <bdi>
                {site.address.line1}, {site.address.city}, {site.address.state}
              </bdi>
            </p>
            <OpenStatus showHours={false} className="pt-1 text-text-muted" />
          </div>
        </div>
      </div>
    </div>
  );
}
