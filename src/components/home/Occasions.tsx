import Image from "next/image";
import { Link } from "@/i18n/Link";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { interior } from "@/content/media";

const occasions = [
  {
    title: "Birthday dinners",
    href: "/private-dining#birthdays",
    detail: "Plan a dinner for friends or a larger celebration.",
    photo: interior.lounge,
    alt: "Cream lounge chairs and gold lamps around a table at Al Keif",
  },
  {
    title: "Game nights",
    href: "/events",
    detail: "Check the game and seating before kickoff.",
    photo: interior.diningRoom2,
    alt: "A screen overlooking tables in the Al Keif dining room",
  },
  {
    title: "Private venue rentals",
    href: "/private-dining#venue",
    detail: "Ask about space and pricing for your date.",
    photo: interior.barTable,
    alt: "A group table with patterned chairs and warm pendant lighting",
  },
];

export function Occasions() {
  return (
    <section className="bg-background py-10 md:py-16" aria-labelledby="occasions">
      <Container>
        <Eyebrow>Gather at Al Keif</Eyebrow>
        <h2 id="occasions" className="font-display text-headline">Make a night of it.</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3 lg:gap-6">
          {occasions.map(({ title, href, detail, photo, alt }) => (
            <Link key={title} href={href} className="group relative isolate flex min-h-56 flex-col justify-end overflow-hidden rounded-lg bg-[#172e68] p-5 text-white md:min-h-72 lg:min-h-80 lg:p-6">
              <Image
                src={photo.src}
                alt={alt}
                fill
                sizes="(max-width: 767px) 95vw, (max-width: 1440px) 32vw, 420px"
                className="-z-20 object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                style={{ objectPosition: photo.position }}
              />
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#0a1638] via-[#0a1638]/70 via-35% to-transparent" />
              <h3 className="flex items-center justify-between gap-2 font-display text-2xl lg:text-3xl">
                {title}
                <span aria-hidden="true" className="text-[#ffe1ad] motion-safe:transition-transform motion-safe:group-hover:translate-x-1">→</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/95">{detail}</p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
