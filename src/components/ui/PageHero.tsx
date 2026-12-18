import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";

/**
 * The opening of every interior page: an eyebrow, one large headline that
 * renders on first paint, and an optional supporting line and
 * actions. `tone="night"` swaps to the night-navy treatment (optionally over
 * a photograph) for the more cinematic pages.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  children,
  tone = "paper",
  size = "default",
  image,
}: {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  /** Actions/links rendered under the description. */
  children?: ReactNode;
  tone?: "paper" | "night";
  /** `compact` trims the vertical padding of the paper tone — for pages whose
   *  content (the menu) should start high on the screen. */
  size?: "default" | "compact";
  /** Background photograph for the night tone. */
  image?: { src: string; position?: string; alt: string };
}) {
  const night = tone === "night";

  return (
    <header
      className={`relative isolate overflow-hidden ${
        night
          ? "on-dark bg-background pb-20 pt-24 md:pb-32 md:pt-40"
          : `border-b border-border bg-background ${
              size === "compact" ? "pb-10 pt-12 md:pb-14 md:pt-20" : "pb-16 pt-16 md:pb-24 md:pt-28"
            }`
      }`}
    >
      {night ? (
        <div className="absolute inset-0 -z-10">
          {image && <Media fill src={image.src} objectPosition={image.position} alt={image.alt} sizes="100vw" priority />}
          <div className="absolute inset-0 bg-background/70" />
          <div className="absolute inset-0 bg-linear-to-t from-background via-background/30 to-background/60" />
          <div className="grain-overlay" />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pattern-star-navy pointer-events-none absolute inset-0 -z-10 opacity-[0.05] [mask-image:radial-gradient(50%_90%_at_95%_0%,black,transparent)]"
        />
      )}
      <Container>
        <Reveal variant="fade">
          <Eyebrow>{eyebrow}</Eyebrow>
        </Reveal>
        <h1 className="max-w-[20ch] text-statement font-display text-text-primary md:max-w-[24ch]">
          {title}
        </h1>
        {description && (
          <div className="mt-7 max-w-xl text-base leading-[1.8] text-text-secondary md:text-lg">{description}</div>
        )}
        {children && (
          <Reveal variant="fade-up" delay={350} className="mt-9">
            {children}
          </Reveal>
        )}
      </Container>
    </header>
  );
}
