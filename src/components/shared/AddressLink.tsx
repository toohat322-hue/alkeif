import { site } from "@/content/site";

/**
 * The full street address, clickable — opens the restaurant's Google Maps
 * place (site.address.mapsUrl) in a new tab — with a location-pin icon.
 * Used by the Footer, the home Contact section and the Location page so the
 * address reads identically everywhere.
 *
 * Plain component (no hooks): works from both Server and Client Components.
 * `ariaLabel` comes from the caller's dictionary (`common.addressAria`).
 */
export function AddressLink({
  ariaLabel,
  className = "",
  pinClassName = "mt-1 size-4",
}: {
  ariaLabel: string;
  className?: string;
  pinClassName?: string;
}) {
  const a = site.address;
  return (
    <address className={`not-italic ${className}`}>
      <a
        href={a.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-start gap-2 transition-colors hover:text-accent"
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`shrink-0 text-accent ${pinClassName}`}>
          <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="12" cy="9.5" r="2.3" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        <span className="underline decoration-transparent underline-offset-4 transition-[text-decoration-color] group-hover:decoration-current">
          <bdi className="block">
            {a.line1}, {a.line2}
          </bdi>
          <bdi className="block">
            {a.city}, {a.state} {a.zip}
          </bdi>
          <bdi className="block">{a.countryName}</bdi>
        </span>
        <span className="sr-only">{ariaLabel}</span>
      </a>
    </address>
  );
}
