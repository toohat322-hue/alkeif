import type { MenuPrices } from "@/content/types";
import { priceLabels } from "@/lib/price";

export function PricePair({ prices }: { prices: MenuPrices }) {
  return (
    <span dir="ltr" className="flex shrink-0 flex-wrap gap-x-4 gap-y-1 text-sm font-medium tabular-nums sm:text-base">
      {priceLabels(prices).map(label => <span key={label} className="whitespace-nowrap">{label}</span>)}
    </span>
  );
}
