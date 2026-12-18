"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";

const id = process.env.NEXT_PUBLIC_GA4_ID;
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  alkeifAnalyticsConsent?: boolean;
};

let initialized = false;
let active = false;

function tag(...args: unknown[]) {
  // gtag's command queue requires an Arguments object.
  void args;
  // eslint-disable-next-line prefer-rest-params -- gtag consumes Arguments, not arrays
  (window as AnalyticsWindow).dataLayer?.push(arguments);
}

export function Analytics() {
  const pathname = usePathname();
  useEffect(() => {
    if (!id || !/^G-[A-Z0-9]+$/.test(id) || location.origin !== site.url) return;
    const w = window as AnalyticsWindow;
    function update() {
      const granted = w.alkeifAnalyticsConsent === true;
      if (!granted && !initialized) return;
      if (!initialized) {
        w.dataLayer ??= [];
        tag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });
        tag("js", new Date());
        const script = document.createElement("script");
        script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
        script.async = true;
        document.head.appendChild(script);
        initialized = true;
      }
      if (granted !== active) {
        active = granted;
        tag("consent", "update", { analytics_storage: granted ? "granted" : "denied" });
        if (granted) tag("config", id, { send_page_view: false, allow_google_signals: false });
      }
      send("page_view");
    }
    function send(name: string) {
      if (active) tag("event", name, { page_location: location.origin + pathname });
    }
    function click(e: MouseEvent) {
      const a = e.target instanceof Element && e.target.closest("a");
      if (!a) return;
      if (a.protocol === "tel:") send("phone_click");
      if (a.href === site.address.mapsUrl) send("directions_click");
      if (a.href === site.social.whatsapp) send("whatsapp_click");
    }
    function lead(e: Event) {
      const name = (e as CustomEvent).detail;
      if (["reservation_request", "contact_request", "private_event_inquiry"].includes(name)) send(name);
    }
    update();
    window.addEventListener("alkeif:consent", update);
    window.addEventListener("alkeif:lead", lead);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("alkeif:consent", update);
      window.removeEventListener("alkeif:lead", lead);
      document.removeEventListener("click", click, true);
    };
  }, [pathname]);
  return null;
}
