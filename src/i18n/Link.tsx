"use client";

import NextLink from "next/link";
import { forwardRef } from "react";
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof NextLink>, "href"> & { href: string };

/**
 * The site's internal link. Public URLs carry no language prefix ("/menu",
 * "/reservations" — next.config.ts rewrites them to the internal `/en/…`
 * routes), so hrefs pass straight through to next/link. Kept as its own
 * component so every call site imports one Link and a future locale prefix
 * could be reintroduced in a single place.
 */
export const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, ...rest }, ref) {
  return <NextLink ref={ref} href={href} {...rest} />;
});
