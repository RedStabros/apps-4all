/**
 * Formats an internal "HH:MM" (24h) string into either 12h ("9:00 AM", "4:30 PM")
 * or 24h ("09:00", "16:30") depending on user preference.
 */
export function formatMedTime(hhmm: string, use24Hour: boolean): string {
  if (!hhmm) return "";
  const trimmed = hhmm.trim();
  const match = /^(\d{1,2}):(\d{2})$/.exec(trimmed);
  if (!match) return trimmed;
  const h = parseInt(match[1], 10);
  const m = match[2];
  if (Number.isNaN(h) || h < 0 || h > 23) return trimmed;
  if (use24Hour) {
    return `${String(h).padStart(2, "0")}:${m}`;
  }
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${suffix}`;
}

/** Returns current local time in "HH:MM" (24h) for accurate same-day comparisons. */
export function getCurrentHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}
