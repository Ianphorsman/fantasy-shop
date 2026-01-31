import type { SeasonalEvent } from "@/lib/db/schema";

export function getCurrentSeasonalEvent(now: Date = new Date()): SeasonalEvent | null {
  const month = now.getMonth();
  const day = now.getDate();

  if (month === 9 && day === 31) {
    return "halloween";
  }

  if (month === 11 && day === 25) {
    return "christmas";
  }

  return null;
}
