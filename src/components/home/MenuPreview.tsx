"use client";

import { Link } from "@/i18n/Link";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { menuCategories } from "@/content/menu";
import { PricePair } from "@/components/shared/MenuPrices";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";

// The first four dishes flagged `featured` in src/content/menu.ts (and still
// available) — each links to its category on /menu.
const dishes = menuCategories
  .flatMap((category) =>
    category.items
      .filter((item) => item.featured && item.available !== false)
      .map((item) => ({ item, categorySlug: category.slug }))
  )
  .slice(0, 4);

/** The menu, told as typography: a headline, four signature dishes, one button. */
export function MenuPreview() {
  const dict = useDictionary();
  const locale = useLocale();
  const t = dict.home.cuisine;

  return (
    <section id="menu" className="relative scroll-mt-16 bg-background py-11 md:py-16">
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal variant="fade">
              <Eyebrow>{t.eyebrow}</Eyebrow>
            </Reveal>
            <h2 className="text-headline font-display text-text-primary">
              <RevealText text={t.title} />
            </h2>
            <Reveal variant="fade-up" delay={90} className="mt-5 md:mt-7">
              <ButtonLink href="/menu" arrow className="px-8 py-3.5">
                {dict.common.viewMenu}
              </ButtonLink>
            </Reveal>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-sm text-accent underline underline-offset-4">
              <Link href="/menu#hookah">Hookah & Happy Hour</Link>
              <Link href="/menu#hot-coffee">Fresh coffee</Link>
              <Link href="/menu#fruit-blends">Handcrafted smoothies</Link>
            </div>
          </div>

          <ol className="lg:col-span-7 rounded-lg border border-border bg-surface px-4 md:px-7">
            {dishes.map(({ item, categorySlug }, i) => {
              const name = item.name[locale];
              return (
                <Reveal
                  as="li"
                  key={item.slug}
                  variant="fade-up"
                  delay={i * 45}
                  className="border-b border-border last:border-0"
                >
                  <Link
                    href={`/menu#${categorySlug}`}
                    className="group flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between py-4 md:py-5"
                  >
                    <span className="min-w-0">
                      <span className="block font-display text-xl leading-snug text-text-primary transition-transform duration-500 ease-out group-hover:translate-x-1.5 md:text-[1.75rem]">
                        {name}
                      </span>
                      {item.description && (
                        <span className="mt-1 block max-w-md text-[15px] leading-relaxed text-text-secondary">
                          {item.description[locale]}
                        </span>
                      )}
                    </span>
                    <span dir="ltr" className="shrink-0 rounded-full bg-white px-2.5 py-1 text-sm font-medium tabular-nums text-primary ring-1 ring-border transition-colors group-hover:bg-primary group-hover:text-white">
                      <PricePair prices={item.prices} />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
}
