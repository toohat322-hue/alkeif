import { Analytics } from "@/components/seo/Analytics";
import { pageUrl } from "@/lib/url";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import "../globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { StickyReserveBar } from "@/components/layout/StickyReserveBar";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { DictionaryProvider } from "@/i18n/DictionaryProvider";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { site } from "@/content/site";
import { restaurantJsonLd } from "@/lib/schema";

const fraunces = localFont({
  src: "../../fonts/fraunces-latin-full-normal.woff2",
  variable: "--font-fraunces",
  weight: "100 900",
  display: "swap",
});

const inter = localFont({
  src: "../../fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  const name = site.name[locale];

  return {
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
    metadataBase: new URL(site.url),
    title: {
      default: dict.meta.siteTitleDefault(name),
      template: `%s | ${name}`,
    },
    description: dict.meta.siteDescription(name),
    alternates: {
      canonical: pageUrl("/"),
    },
    openGraph: {
      url: pageUrl("/"),
      siteName: name,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
    },
    robots: {
      index: process.env.SITE_INDEXABLE === "true" && process.env.NODE_ENV === "production",
      follow: true,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#1b2a5e",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const dict = getDictionary(locale);

  return (
    <html
      lang="en"
      dir="ltr"
      // Smooth anchor scrolling is set in globals.css; Next needs this flag
      // to know so it can disable it during route transitions (and to stop
      // warning about it in the console).
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-text-primary">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantJsonLd(locale)) }}
        />
        <DictionaryProvider locale={locale}>
          <a href="#main-content" className="skip-link">
            {dict.common.skipToContent}
          </a>
          <Analytics />
          <Header />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
          <StickyReserveBar />
          <WhatsAppButton />
        </DictionaryProvider>
      </body>
    </html>
  );
}
