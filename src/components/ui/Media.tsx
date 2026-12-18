import Image from "next/image";

/**
 * The single place every picture on the site is rendered. With a `src` it is
 * a real, optimized photograph (next/image → AVIF/WebP, responsive `sizes`).
 * Without one — restaurant food/interior photography is still pending — it
 * renders an art-directed night-navy plate with the brand's star lattice, so
 * each slot already has its final size, crop and motion and real photography
 * drops in by adding a file path in src/content/media.ts, with no layout
 * change.
 *
 * Deliberately not stock photography: a slot with no real picture is honest
 * about it (a designed plate, hidden from assistive tech because it carries
 * no information) instead of showing an unrelated image.
 */
const tones: Record<string, string> = {
  warm: "from-[#2c4c8f] via-[#182752] to-[#0a0f1e]",
  cool: "from-[#1b3a6b] via-[#12203e] to-[#0a0f1e]",
  deep: "from-[#123456] via-[#0d2033] to-[#0a0f1e]",
};

// Inner octagon of the emblem, computed once (radius 52, offset half a step).
const octagon = Array.from({ length: 8 }, (_, k) => {
  const angle = (Math.PI / 4) * k + Math.PI / 8;
  return `${(100 + 52 * Math.cos(angle)).toFixed(1)},${(100 + 52 * Math.sin(angle)).toFixed(1)}`;
}).join(" ");

const glowPosition: Record<string, string> = {
  warm: "70% 15%",
  cool: "20% 85%",
  deep: "85% 80%",
};

export function Media({
  src,
  alt,
  tone = "warm",
  aspect = "aspect-[4/5]",
  fill = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  caption,
  className = "",
  objectPosition,
}: {
  src?: string;
  alt: string;
  tone?: "warm" | "cool" | "deep";
  /** Tailwind aspect-ratio class. Ignored with `fill`. */
  aspect?: string;
  /** Absolutely fills its positioned ancestor instead of sizing by aspect-ratio. */
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  caption?: string;
  className?: string;
  /** CSS object-position for real photographs, e.g. "50% 30%". */
  objectPosition?: string;
}) {
  // `relative` and `absolute` carry equal specificity, so which one wins when
  // both are present depends on Tailwind's internal declaration order, not on
  // className order — `fill` picks the right base class instead.
  const frame = fill ? "absolute inset-0" : `relative w-full ${aspect}`;

  return (
    <div
      aria-hidden={src && alt ? undefined : true}
      className={`${frame} group isolate overflow-hidden bg-[#0a0f1e] ${className}`}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={priority}
          className="object-cover"
          style={objectPosition ? { objectPosition } : undefined}
        />
      ) : (
        <>
          <div className={`absolute inset-0 bg-linear-to-br ${tones[tone]}`} />
          <div
            className="pointer-events-none absolute inset-0 opacity-30 transition-transform duration-[1.6s] ease-out group-hover:scale-110"
            style={{
              backgroundImage: `radial-gradient(60% 55% at ${glowPosition[tone]}, rgba(111, 179, 232, 0.55), transparent 70%)`,
            }}
          />
          <div className="pattern-star pointer-events-none absolute inset-0 opacity-[0.06]" />
          {/* An emblem plate: concentric circles around two interlocked
              squares (an eight-point star) — the geometry of Arabian
              latticework — so an empty slot reads as a deliberate art panel
              rather than a blank box. */}
          <svg
            viewBox="0 0 200 200"
            preserveAspectRatio="xMidYMid meet"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.55"
            aria-hidden="true"
            className="pointer-events-none absolute inset-[9%] h-[82%] w-[82%] text-white opacity-[0.17] transition-transform duration-[2400ms] ease-out group-hover:rotate-[22.5deg]"
          >
            <circle cx="100" cy="100" r="93.3" />
            <circle cx="100" cy="100" r="70" opacity="0.55" />
            <rect x="33.7" y="33.7" width="132.6" height="132.6" />
            <rect x="33.7" y="33.7" width="132.6" height="132.6" transform="rotate(45 100 100)" />
            <polygon points={octagon} opacity="0.8" />
            <circle cx="100" cy="100" r="3" />
          </svg>
          <div className="grain-overlay" />
        </>
      )}
      {/* Soft vignette so overlaid type/nav always has something to sit on. */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-black/10" />
      {caption && (
        <span className="absolute bottom-4 start-4 z-10 max-w-[80%] bg-[#0a0f1e]/65 px-3 py-1.5 text-xs font-medium text-[#dbe5f7] backdrop-blur-sm">
          {caption}
        </span>
      )}
    </div>
  );
}
