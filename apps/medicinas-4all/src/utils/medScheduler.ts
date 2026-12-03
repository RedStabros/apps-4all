export type TimeBand = "morning" | "afternoon" | "evening" | "night";

export function todayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatHHMM(hours: number, minutes: number): string {
  const h = ((hours % 24) + 24) % 24;
  const m = ((minutes % 60) + 60) % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * "Comienza ya" interval auto-scheduler:
 * e.g. every 4h starting at 10:15 -> ["02:15", "06:15", "10:15", "14:15", "18:15", "22:15"]
 */
export function generateIntervalTimes(
  startHour: number,
  startMinute: number,
  intervalHours: number
): string[] {
  const safeInterval = Math.max(1, Math.min(24, Math.round(intervalHours || 8)));
  const count = Math.max(1, Math.floor(24 / safeInterval));
  const set = new Set<string>();
  for (let i = 0; i < count; i++) {
    set.add(formatHHMM(startHour + i * safeInterval, startMinute));
  }
  return [...set].sort();
}

export function getTimeBand(hhmm: string): TimeBand {
  const h = parseInt((hhmm || "08:00").split(":")[0], 10);
  if (h >= 5 && h < 12) return "morning";
  if (h >= 12 && h < 18) return "afternoon";
  if (h >= 18 && h < 22) return "evening";
  return "night";
}

export function nextTriggerTimestamp(hhmm: string, now = new Date()): number {
  const [h, m] = (hhmm || "08:00").split(":").map((n) => parseInt(n, 10) || 0);
  const target = new Date(now);
  target.setHours(h, m, 0, 0);
  if (target.getTime() <= now.getTime() + 1000) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
}

export function estimateTreatmentDays(
  stockCount: number,
  dosesPerDay: number
): number | null {
  if (stockCount <= 0 || dosesPerDay <= 0) return null;
  return Math.ceil(stockCount / dosesPerDay);
}

export function formatElapsedSince(timestampMs: number, nowMs = Date.now()): string {
  const diffMin = Math.max(0, Math.floor((nowMs - timestampMs) / 60000));
  if (diffMin < 60) return `${diffMin} min`;
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function stableAlarmId(seed: string): number {
  let hash = 5381;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) + hash + seed.charCodeAt(i)) | 0;
  }
  return 1000 + (Math.abs(hash) % 80000);
}

