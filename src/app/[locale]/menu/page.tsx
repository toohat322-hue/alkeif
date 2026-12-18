import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { MenuNav } from "@/components/shared/MenuNav";
import { happyHour, menuCategories } from "@/content/menu";
import { pageMetadata } from "@/lib/metadata";
import { PricePair } from "@/components/shared/MenuPrices";
import { menuJsonLd, breadcrumbJsonLd } from "@/lib/schema";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale, type Locale } from "@/i18n/config";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  return pageMetadata({
    title: dict.meta.menu.seoTitle,
    description: dict.meta.menu.description,
    path: "/menu",
    locale,
  });
}

/**
 * The full menu: one calm, centred column — a printed menu, not a gallery.
 * Server-rendered text only (no imagery, no scroll-triggered reveals), so it
 * is fast, fully readable and indexable before any script runs. Categories,
 * dishes, prices and (when set) dietary tags all come from src/content/menu.ts.
 */
export default async function MenuPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const dict = getDictionary(locale);
  const t = dict.pages.menu;

  return (
    <>
      <JsonLd data={menuJsonLd(locale)} />
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: dict.common.home, href: "/" },
            { name: dict.meta.menu.title, href: "/menu" },
          ],
          locale
        )}
      />

      <PageHero size="compact" eyebrow={t.eyebrow} title={t.title} />

      <MenuNav
        label={t.categoriesLabel}
        categories={menuCategories.map((c) => ({ slug: c.slug, name: c.name[locale] }))}
      />

      <Container>
        <div className="mx-auto max-w-3xl">
          {menuCategories.map((cat) => (
            <section
              key={cat.slug}
              id={cat.slug}
              aria-labelledby={`${cat.slug}-title`}
              className="scroll-mt-36 border-b border-border py-10 md:scroll-mt-44 md:py-14"
            >
              <h2 id={`${cat.slug}-title`} className="text-3xl font-display text-text-primary md:text-4xl">
                {cat.name[locale]}
              </h2>
              {cat.note && <p className="mt-3 max-w-md text-sm leading-relaxed text-text-secondary">{cat.note[locale]}</p>}

              <ul className="mt-6 divide-y divide-border md:mt-8">
                {cat.items.map((item) => {
                  const unavailable = item.available === false;
                  const strike = "text-text-muted line-through decoration-1";
                  return (
                    <li key={item.slug} className="py-4 first:pt-0 last:pb-0 md:py-5">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-5">
                        <h3
                          className={`min-w-0 font-display text-xl leading-snug md:text-2xl ${
                            unavailable ? strike : "text-text-primary"
                          }`}
                        >
                          {item.name[locale]}
                        </h3>
                        <span className={unavailable ? strike : "text-detail"}>
                          {item === happyHour.item && <span className="block text-sm">Regular price</span>}
                          <PricePair prices={item.prices} />
                        </span>
                      </div>
                      {item === happyHour.item && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md bg-[#172e68] px-4 py-3 text-white">
                          <strong className="text-[#ffe1ad]">Happy Hour · {happyHour.schedule} · {item.name[locale]} only</strong>
                          <PricePair prices={happyHour.prices} />
                        </div>
                      )}
                      {item.description && (
                        <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-text-secondary">
                          {item.description[locale]}
                        </p>
                      )}
                      {(unavailable || item.dietary?.length) && (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {unavailable && <Badge tone="error">{t.currentlyUnavailable}</Badge>}
                          {item.dietary?.map((tag) => (
                            <Badge key={tag}>{dict.common.dietary[tag]}</Badge>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              {cat.list && (
                <div className="mt-10 md:mt-12">
                  <h3 className="text-sm font-medium uppercase tracking-[0.14em] text-text-secondary">
                    {cat.list.title[locale]}
                  </h3>
                  <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-[15px] text-text-primary sm:grid-cols-3">
                    {cat.list.items.map((flavor) => (
                      <li key={flavor.en}>{flavor[locale]}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          ))}

          <div className="py-14 text-center md:py-20">
            <p className="mx-auto max-w-sm text-sm leading-relaxed text-text-muted">{t.allergyNote}</p>
            <ButtonLink href="/location-contact" arrow className="mt-8 px-9 py-4">
              {dict.common.contactUs}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </>
  );
}
