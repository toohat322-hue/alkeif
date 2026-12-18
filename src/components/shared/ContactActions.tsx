import { ButtonLink } from "@/components/ui/Button";
import { site } from "@/content/site";

export function ContactActions() {
  return (
    <div className="mt-7 grid max-w-sm gap-3 sm:grid-cols-2">
      <ButtonLink href={`tel:${site.contact.phoneHref}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path strokeLinejoin="round" d="M5 3h4l1.5 5-2.3 2.3a15 15 0 0 0 5.5 5.5l2.3-2.3 5 1.5v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2Z" />
        </svg>
        Call Us
      </ButtonLink>
      <ButtonLink href={`mailto:${site.contact.email}`} variant="secondary">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="m3 6 9 7 9-7" />
        </svg>
        Email Us
      </ButtonLink>
    </div>
  );
}
