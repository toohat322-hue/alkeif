import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't advertise the framework/version in an `X-Powered-By` header.
  poweredByHeader: false,
  // Match legacy links once, before rewriting clean URLs into the English route.
  async redirects() {
    return [
      ...["/reservations", "/en/reservations", "/ar/reservations"].map(source => ({
        source, destination: "/location-contact", permanent: false,
      })),
      { source: "/en/:path((?!opengraph-image|twitter-image).*)", destination: "/:path", permanent: true },
      { source: "/en", destination: "/", permanent: true },
      { source: "/ar/:path*", destination: "/:path*", statusCode: 301 },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/en" },
        { source: "/:path((?!(?:en|api|_next|brand|media|videos|icon|apple-icon)(?:/|$))[^.]+)", destination: "/en/:path" },
      ],
    };
  },
  images: {
    // AVIF first, WebP fallback — the cinematic stills are large, full-bleed
    // photographs where AVIF's savings are substantial.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [420, 640, 768, 1024, 1280, 1600, 1920, 2560],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    // Preview builds default to noindex. Keep hosted previews protected even
    // when a production artifact is reused for a branch deployment.
    const indexable = process.env.SITE_INDEXABLE === "true" && process.env.NODE_ENV === "production";
    return [
      {
        source: "/:path*",
        ...(indexable ? {
          missing: [{ type: "host" as const, value: "(?:alkeiflv\\.com|localhost|127\\.0\\.0\\.1)" }],
        } : {}),
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
      {
        // Baseline hardening headers on every response. Deliberately no
        // Content-Security-Policy here: the site relies on inline
        // `<script type="application/ld+json">` (JsonLd.tsx, layout.tsx) for
        // structured data, and a CSP tight enough to matter would need
        // nonce/hash wiring through Next's metadata APIs to avoid breaking
        // that — a bigger, separate change, not a drop-in header.
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          // HTTPS only, for 2 years, subdomains included, eligible for the
          // browser preload list. Once a browser has seen this, the site (and
          // every subdomain) is unreachable over plain HTTP — make sure all
          // subdomains serve HTTPS before going live. Browsers ignore it on
          // http://localhost, so local dev is unaffected.
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
      {
        // Cache the heavy static media for a day and serve it stale while
        // revalidating for a week: repeat visits (and the hero video's range
        // requests) are effectively free, but a replaced file under the same
        // name still reaches guests within a day — `immutable` would not,
        // since these filenames aren't content-hashed.
        source: "/:dir(videos|media|brand)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
