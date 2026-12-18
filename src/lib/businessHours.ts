import { site } from "@/content/site";
import { formatTime12 } from "./hours";

const shortTime = (time: string) => formatTime12(time, "en").replace(":00", "");
export const openingTime = shortTime(site.hours[0].periods[0].open);

const groups: { days: string[]; times: string }[] = [];
for (const { day, periods } of site.hours) {
  const times = periods.map(({ open, close }) => `${shortTime(open)}–${shortTime(close)}`).join(", ") || "Closed";
  const last = groups.at(-1);
  if (last?.times === times) last.days.push(day.slice(0, 3));
  else groups.push({ days: [day.slice(0, 3)], times });
}

export const hoursSummary = groups.map(({ days, times }) =>
  `${days[0]}${days.length > 1 ? "–" + days.at(-1) : ""} ${times}`
).join(", ");
