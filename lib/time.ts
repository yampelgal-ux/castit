// Dates and durations as people say them, in the app's language.

export const dateLocale = (he: boolean) => (he ? "he-IL" : "en-US");

/** "3 days", "יומיים", "an hour". Never "1 days". */
export function duration(ms: number, he: boolean): string {
  const min = Math.floor(Math.abs(ms) / 60_000);
  const h = Math.floor(min / 60);
  const d = Math.floor(h / 24);
  if (d >= 1) return he ? (d === 1 ? "יום" : d === 2 ? "יומיים" : `${d} ימים`) : d === 1 ? "1 day" : `${d} days`;
  if (h >= 1) return he ? (h === 1 ? "שעה" : h === 2 ? "שעתיים" : `${h} שעות`) : h === 1 ? "1 hour" : `${h} hours`;
  if (min >= 1) return he ? (min === 1 ? "דקה" : `${min} דקות`) : `${min} min`;
  return "";
}

/** "just now", "3 hours ago", then a plain date once it is over a week old. */
export function ago(iso: string, he: boolean): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (ms > 7 * 86400_000) {
    return new Date(iso).toLocaleDateString(dateLocale(he), { month: "short", day: "numeric" });
  }
  const text = duration(ms, he);
  if (ms < 60_000 || !text) return he ? "הרגע" : "just now";
  return he ? `לפני ${text}` : `${text} ago`;
}
