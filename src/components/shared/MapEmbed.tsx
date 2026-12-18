import { site } from "@/content/site";
import type { Locale } from "@/i18n/config";

/**
 * Interactive Google Map of the restaurant (iframe embed — no API key).
 * `loading="lazy"` keeps it from loading until it's scrolled near, so pages
 * that don't reach it never pay for it. Rounded, soft shadow, full width;
 * 300px tall on mobile, 400px from `md` up.
 *
 * Note: the embed is served by Google and may set Google cookies — mention
 * it in the privacy policy (see CONTENT_TODO.md, C1).
 */
export function MapEmbed({ locale, title, className = "" }: { locale: Locale; title: string; className?: string }) {
  // `hl` localizes Google's own map labels/controls to the page language.
  const src = `${site.address.mapEmbedUrl}&hl=${locale}`;
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_12px_32px_-12px_rgba(10,15,30,0.35)] ${className}`}
    >
      <iframe
        src={src}
        title={title}
        width="100%"
        loading="lazy"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="block h-[300px] w-full border-0 md:h-[400px]"
      />
    </div>
  );
}
