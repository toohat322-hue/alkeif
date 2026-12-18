import type { Metadata } from "next";
import { Email, LegalArticle, Phone } from "../LegalArticle";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/content/site";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale, type Locale } from "@/i18n/config";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  return pageMetadata({
    title: dict.meta.privacyPolicy.seoTitle,
    description: dict.meta.privacyPolicy.description(site.name[locale]),
    path: "/legal/privacy-policy",
    locale,
  });
}

export default async function PrivacyPolicyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  return (
    <LegalArticle title={dict.meta.privacyPolicy.title}>
      <p>
        This policy explains what information {site.name[locale]} may receive when you visit our website
        or use its links to contact our Las Vegas restaurant.
      </p>
      <h2>When you contact us</h2>
      <p>
        We take table reservations by phone. The call, email and WhatsApp links open your device’s
        calling or messaging service. Selecting a link alone does not send a message or book a table.
      </p>
      <p>
        When you call or send a message, we may receive your name, phone number, email address or
        messaging profile and the details you share, such as a date, party size or seating request.
        We use these details to respond, arrange your visit or discuss an event. Please avoid sending
        payment card details or sensitive documents by email or WhatsApp.
      </p>
      <h2>Website visits and embedded maps</h2>
      <p>
        Our hosting provider may process your IP address, browser information, the pages requested
        and request times to deliver the site, troubleshoot errors and protect the service.
      </p>
      <p>
        When an embedded Google Map loads, your browser connects directly to Google. Google may
        receive your IP address, browser details and the referring site, and may use cookies even
        if you do not interact with the map.
      </p>
      <h2>Optional analytics and your choices</h2>
      <p>
        If Google Analytics is enabled, the site loads it only after you opt in. It may use cookies
        and device identifiers to measure page views and clicks on phone, directions and WhatsApp
        links. These click events do not include the contents of your calls or messages.
      </p>
      <p>
        You can block or clear cookies in your browser. This may affect embedded maps. Google’s{" "}
        <a className="underline underline-offset-4" href="https://policies.google.com/privacy">Privacy Policy</a>{" "}
        explains how Google handles data. Phone, email, WhatsApp and social media providers handle
        information under their own privacy policies when you use their services.
      </p>
      <h2>Privacy questions and requests</h2>
      <p>
        To ask how information about you is used or retained, or to request access, correction or
        deletion, email <Email /> or call <Phone />. Tell us how you contacted us and the approximate
        date so we can identify the relevant conversation.
      </p>
    </LegalArticle>
  );
}
