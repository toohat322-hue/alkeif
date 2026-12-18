import type { MenuPrices } from "@/content/types";

export function priceLabels({ cash, nonCash }: MenuPrices) {
  return [`Cash $${cash}`, `Non-Cash $${nonCash}`];
}
