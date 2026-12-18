"use client";

import { useCallback, useEffect, useRef } from "react";
import { Link } from "@/i18n/Link";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { TextLink } from "@/components/ui/TextLink";
import { galleryImages } from "@/content/gallery";
import { restaurant } from "@/content/media";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";

const items = galleryImages.slice(0, 6);
const aspects = ["aspect-[4/5]", "aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[3/4]", "aspect-[5/6]"];
const offsets = ["", "md:mt-14", "md:mt-6", "md:mt-20", "md:mt-3", "md:mt-16"];

/**
 * A horizontal photography "exhibition": large frames at varied heights on a
 * native, snap-scrolling track (touch, trackpad, keyboard, mouse-drag, and
 * prev/next buttons all work). Direction-aware: in Arabic the track starts at
 * the right and the buttons/progress bar follow.
 */
export function GalleryStrip() {
  const dict = useDictionary();
  const locale = useLocale();
  const t = dict.home.gallery;
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });

  const updateProgress = useCallback(() => {
    const el = track.current;
    const fill = bar.current;
    if (!el || !fill) return;
    const max = el.scrollWidth - el.clientWidth;
    const progress = max > 0 ? Math.abs(el.scrollLeft) / max : 1;
    fill.style.transform = `scaleX(${Math.min(1, Math.max(0.06, progress)).toFixed(3)})`;
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    updateProgress();
    el.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      el.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [updateProgress]);

  const page = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = track.current;
    if (!el) return;
    drag.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft, moved: false };
    el.style.scrollSnapType = "none";
    el.style.cursor = "grabbing";

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - drag.current.startX;
      if (Math.abs(dx) > 5) drag.current.moved = true;
      el.scrollLeft = drag.current.startScroll - dx;
    };
    const onUp = () => {
      drag.current.active = false;
      el.style.scrollSnapType = "";
      el.style.cursor = "";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  return (
    <section id="gallery" className="relative scroll-mt-16 overflow-hidden bg-surface py-11 md:py-16">
      <Container>
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <Reveal variant="fade">
              <Eyebrow>{t.eyebrow}</Eyebrow>
            </Reveal>
            <h2 className="text-statement font-display text-text-primary">
              <RevealText text={t.title} />
            </h2>
          </div>
          <Reveal variant="fade-up" delay={150}>
            <TextLink href="/gallery">{t.cta}</TextLink>
          </Reveal>
        </div>
      </Container>

      <div
        ref={track}
        role="region"
        aria-label={t.regionLabel}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        className="no-scrollbar mt-10 flex cursor-grab snap-x snap-mandatory items-start gap-4 overflow-x-auto scroll-ps-6 px-6 pb-4 md:mt-14 md:gap-8 md:scroll-ps-10 md:px-10 lg:scroll-ps-16 lg:px-16"
      >
        {items.map((image, i) => {
          const caption = image.caption[locale];
          const photo = restaurant.gallery[image.id];
          return (
            <Reveal
              as="div"
              key={image.id}
              variant="fade-up"
              delay={(i % 3) * 80}
              className={`w-[72vw] shrink-0 snap-start sm:w-[40vw] lg:w-[25vw] xl:w-[21vw] ${offsets[i]}`}
            >
              <Link href="/gallery" draggable={false} className="group block">
                <div className="overflow-hidden">
                  <Media
                    aspect={aspects[i]}
                    src={photo?.src}
                    objectPosition={photo?.position}
                    // TODO(content): real photography pending — a slot with no
                    // photo is a decorative tile, so it gets no alt text.
                    alt={photo?.src ? image.alt[locale] : ""}
                    tone={image.tone}
                    sizes="(min-width: 1280px) 21vw, (min-width: 1024px) 25vw, (min-width: 640px) 40vw, 72vw"
                    className="transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <span className="mt-4 flex items-baseline justify-between gap-4 text-sm text-text-secondary">
                  <span>{caption}</span>
                  <span aria-hidden="true" className="text-xs tabular-nums text-text-muted">
                    0{i + 1}
                  </span>
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>

      <Container className="mt-8 md:mt-10">
        <div className="flex items-center gap-8">
          <div aria-hidden="true" className="relative h-px flex-1 bg-border">
            <span
              ref={bar}
              className="absolute inset-0 origin-left bg-accent transition-transform duration-300 ease-out"
              style={{ transform: "scaleX(0.06)" }}
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => page(-1)}
              aria-label={dict.gallery.previousImage}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-border text-text-primary transition-colors hover:border-accent hover:text-accent"
            >
              <svg width="18" height="12" viewBox="0 0 20 12" fill="none" aria-hidden="true" className="rotate-180">
                <path d="M0 6h18M13 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => page(1)}
              aria-label={dict.gallery.nextImage}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-border text-text-primary transition-colors hover:border-accent hover:text-accent"
            >
              <svg width="18" height="12" viewBox="0 0 20 12" fill="none" aria-hidden="true">
                <path d="M0 6h18M13 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </Container>
    </section>
  );
}
