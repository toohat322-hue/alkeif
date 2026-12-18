"use client";

import { happyHour } from "@/content/menu";
import { PricePair } from "@/components/shared/MenuPrices";

import { useRef, useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/Link";
import { site } from "@/content/site";
import { ButtonLink } from "@/components/ui/Button";
import { OpenStatus } from "@/components/shared/OpenStatus";
import { useDictionary } from "@/i18n/DictionaryProvider";

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [skyline, setSkyline] = useState<"photo" | "loading" | "playing" | "error">("photo");
  const active = skyline === "playing" || skyline === "loading";

  function toggleSkyline() {
    const video = videoRef.current;
    if (!video) return;
    if (active) {
      video.pause();
      setSkyline("photo");
      return;
    }

    // Keep the source unset until a guest taps play, including on mobile Safari.
    setSkyline("loading");
    video.muted = true;
    if (!video.src || video.error) {
      video.src = window.matchMedia("(max-width: 767px)").matches
        ? "/videos/hero-720.mp4"
        : "/videos/hero.mp4";
    }
    video.play().catch((error) => {
      if (error.name !== "AbortError") setSkyline("error");
    });
  }

  const dict = useDictionary();
  const t = dict.hero;
  return (
    <section
      aria-labelledby="hero-title"
      className="on-dark relative -mt-16 flex min-h-[100svh] flex-col overflow-hidden bg-background md:-mt-[88px]"
    >
      {/* Opens from black: the whole frame eases up over ~1.6s. */}
      <div className="absolute inset-0 md:motion-safe:animate-scale-in">
        <Image
          src="/media/alkeif-dining-room.jpg"
          alt={t.posterAlt}
          fill
          preload
          loading="eager"
          sizes="(max-width: 600px) 640px, 100vw"
          className="object-cover object-[36%_center] md:object-center"
        />
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setSkyline("playing")}
          onPause={() => setSkyline(state => state === "playing" ? "photo" : state)}
          onError={() => setSkyline("error")}
          data-ready={skyline === "playing"}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 motion-safe:transition-opacity motion-safe:duration-700 data-[ready=true]:opacity-100"
        />
      </div>

      {/* Cinematic grade: a floor for the headline, a soft crown for the
          header, and a vignette so the eye settles on the centre. */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-background via-background/50 md:via-background/20 to-background/5" />
      {/* Left-side shade behind the headline/subheading, so the longer copy
          stays readable over the dining room. */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-background/80 via-background/35 via-45% to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-background/70 to-transparent" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: "inset 0 0 min(20vw, 260px) rgba(10, 15, 30, 0.45)" }}
      />
      <div className="grain-overlay" />

      {/*
       * No separate logo mark here: the Header's own logo — visible above this
       * section because the Header stays transparent over the Hero — is the
       * brand mark and is rendered in white while it sits over the photograph
       * (see Header.tsx). A second copy in the middle of the frame read as
       * redundant.
       */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-6 pb-4 pt-24 md:pt-28 md:px-10 md:pb-5 lg:px-16">
        <p className="mb-4 flex items-center gap-4 text-xs font-medium uppercase tracking-[0.19em] text-[#c1dfff] motion-safe:animate-fade-up [animation-delay:150ms]">
          <span aria-hidden="true" className="h-px w-10 shrink-0 bg-accent/60" />
          {t.eyebrow}
        </p>

        <h1
          id="hero-title"
          className="max-w-[18ch] font-display text-[clamp(2.5rem,6.1vw,5.6rem)] leading-[1.02] tracking-[-0.025em] text-balance text-text-primary"
        >
          {t.title}
        </h1>

        <p className="mt-4 max-w-[600px] text-base leading-relaxed text-white/95 md:mt-6 md:max-w-[565px] md:text-subhead motion-safe:animate-fade-up [animation-delay:240ms]">
          {t.description}
        </p>

        {/*
         * Contact first, Menu second. Side by side from ~330px up (each
         * button grows to share the row); on narrower phones flex-wrap
         * stacks them full-width instead of squeezing the labels.
         */}
        <div className="mt-6 flex flex-wrap gap-3 motion-safe:animate-fade-up [animation-delay:320ms] md:mt-7 md:gap-4">
          <ButtonLink
            href="/location-contact"
            className="grow basis-36 whitespace-nowrap px-6 py-4 text-[15px] sm:grow-0 sm:px-10"
          >
            {dict.common.contactUs}
          </ButtonLink>
          <ButtonLink
            href="/menu"
            variant="secondary"
            className="grow basis-36 whitespace-nowrap px-6 py-4 text-[15px] sm:grow-0 sm:px-10"
          >
            {dict.common.viewMenu}
          </ButtonLink>
        </div>

        <Link
          href="/menu#hookah"
          className="group mt-5 flex w-fit flex-wrap items-center gap-x-5 gap-y-1 rounded-md border border-[#e9c98a]/60 bg-[#172e68]/95 px-4 py-3 text-white transition-colors hover:bg-[#254586] md:px-6 md:py-4"
        >
          <strong className="font-display text-[clamp(1.35rem,5.9vw,2rem)] leading-tight">
            Happy Hour <span className="ms-2 whitespace-nowrap text-[#ffe1ad]">{happyHour.schedule}</span>
          </strong>
          <span className="flex flex-wrap items-center gap-x-3 text-sm">
            <strong>{happyHour.item.name.en} only</strong>
            <PricePair prices={happyHour.prices} />
          </span>
        </Link>

        <button
          type="button"
          onClick={toggleSkyline}
          className="group mt-3 flex min-h-11 w-fit cursor-pointer items-center gap-3 rounded-full pe-3 text-sm tracking-wide text-white focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-full border border-white/60 bg-white/5 transition-colors group-hover:border-[#ffe1ad] group-hover:text-[#ffe1ad]">
            <svg viewBox="0 0 20 20" className="size-4" fill="currentColor">
              {active ? <path d="M5 4h3v12H5zm7 0h3v12h-3z" /> : <path d="M6 3v14l11-7z" />}
            </svg>
          </span>
          {active ? "Return to Restaurant Photo" : "Play Vegas Skyline"}
        </button>
        <span role="status" className="text-xs text-white">
          {skyline === "loading" && <span className="sr-only">Loading skyline…</span>}
          {skyline === "error" && "Skyline unavailable. Please try again."}
        </span>

        {/* md:pr-20 keeps the open/closed status clear of the floating WhatsApp button. */}
        <div className="mt-2 grid grid-cols-3 items-center gap-2 border-t border-white/15 pt-2 text-xs text-text-secondary motion-safe:animate-fade-in [animation-delay:400ms] md:mt-3 md:pr-20">
          <a href={site.address.mapsUrl} className="hidden hover:underline md:block">
            {site.address.line1} · {site.address.line2} ↗
          </a>
          <Link href="/gallery" className="col-span-2 flex min-h-11 items-center gap-2 text-sm text-white hover:underline md:col-span-1 md:justify-self-center">
            Inside Al Keif <span aria-hidden="true">→</span>
          </Link>
          <a href="#contact" className="self-center justify-self-end text-white hover:underline">
            <span className="md:hidden">Hours & map ↓</span>
            <span className="hidden md:block"><OpenStatus showHours={false} /></span>
          </a>
        </div>
      </div>
    </section>
  );
}
