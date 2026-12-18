"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Drives the [data-reveal]/[data-reveal-in] CSS contract in globals.css.
 * Fires once when the element crosses into the viewport, then disconnects —
 * this is a one-time entrance reveal, not a repeating scroll effect, so it
 * never fights the user's scroll direction or re-triggers on scroll-back.
 *
 * Respects prefers-reduced-motion by marking elements "in view" immediately
 * (globals.css also collapses the transition duration for that media query,
 * so this just skips the artificial delay too).
 */
export function useReveal<T extends HTMLElement>(options?: { delay?: number; rootMargin?: string }) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      // Deferred into a callback (rather than calling setInView synchronously
      // here) so the state update never happens directly in the effect body.
      const raf = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(raf);
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const delay = options?.delay ?? 0;
        if (delay > 0) {
          timer = setTimeout(() => setInView(true), delay);
        } else {
          setInView(true);
        }
      },
      { threshold: 0.05, rootMargin: options?.rootMargin ?? "0px 0px 4% 0px" }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ref, inView };
}
