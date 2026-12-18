import { happyHour } from "./menu";
import { priceLabels } from "@/lib/price";
import { site, street } from "./site";
import { hoursSummary } from "@/lib/businessHours";
import type { FaqItem } from "./types";

export const faqItems: FaqItem[] = [
  {
    question: { en: "How late is Al Keif open?" },
    answer: { en: `${hoursSummary}, Las Vegas time. Closing times are the following morning.` },
    href: "/location-contact",
    linkLabel: { en: `Get directions to ${street}` },
  },
  {
    question: { en: "What’s included in Happy Hour at your Las Vegas hookah lounge?" },
    answer: { en: `${happyHour.schedule} Las Vegas time, Happy Hour applies only to ${happyHour.item.name.en} (${priceLabels(happyHour.prices).join(", ")}). Regular prices are ${priceLabels(happyHour.item.prices).join(", ")}.` },
    href: "/menu#hookah",
    linkLabel: { en: "See hookah prices" },
  },
  {
    question: { en: "What kind of food and drinks are on the menu?" },
    answer: { en: "Our international fusion menu includes sharing platters, burgers, pasta and desserts, alongside fresh coffee and handcrafted smoothies." },
    href: "/menu",
    linkLabel: { en: "Browse dishes and prices" },
  },
  {
    question: { en: "Can I watch a particular game?" },
    answer: { en: "Please check with us before you travel. Tell us the teams, date and kickoff time so we can confirm the game and seating availability." },
    href: "/events",
    linkLabel: { en: "Plan a game night" },
  },
  {
    question: { en: "How do I reserve a table?" },
    answer: { en: "For table reservations, please call Al Keif directly." },
    href: `tel:${site.contact.phoneHref}`,
    linkLabel: { en: site.contact.phoneDisplay },
  },
  {
    question: {
      en: "Are walk-ins welcome?",
    },
    answer: {
      en: site.walkInPolicy.en,
    },
    href: "/location-contact",
    linkLabel: { en: "Contact Us" },
  },
  {
    question: { en: "Is there a dress code?" },
    answer: {
      en: "We suggest smart casual to upscale attire. We don't require jackets, but most guests dress for the occasion.",
    },
  },
  {
    question: {
      en: "Can you accommodate dietary restrictions and allergies?",
    },
    answer: {
      en: "Please tell us about allergies or dietary needs before you visit and speak with your server before ordering so we can check your options.",
    },
    href: "/menu",
    linkLabel: { en: "View the menu" },
  },
  {
    question: {
      en: "Do you have private dining or event space?",
    },
    answer: {
      en: "Yes — we host private events and group gatherings. Call or email our team with your preferred date and guest count.",
    },
    href: "/private-dining",
    linkLabel: { en: "Explore private dining" },
  },
  {
    question: { en: "What is your cancellation policy?" },
    answer: {
      en: "We ask for at least 4 hours' notice for parties of up to 6, and 48 hours' notice for parties of 7 or more, so we can offer the table to another guest.",
    },
  },
  {
    question: { en: "Can you accommodate a special occasion?" },
    answer: {
      en: "Contact us about your birthday, anniversary or other celebration to check what is possible for your date.",
    },
  },
  {
    question: { en: "Is the restaurant accessible?" },
    answer: {
      en: "Please contact us before visiting to confirm wheelchair access and discuss any seating or restroom requirements.",
    },
  },
];
