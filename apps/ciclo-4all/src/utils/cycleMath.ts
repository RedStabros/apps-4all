export type FlowLevel =
  | "none"
  | "spotting"
  | "light"
  | "medium"
  | "heavy"
  | "very_heavy";

export type SymptomGroup = "pain" | "mood" | "energy" | "body";

export interface DayLog {
  date: string; // YYYY-MM-DD
  flow: FlowLevel;
  symptoms: string[];
  note: string;
}

export interface CycleRecord {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  periodLength: number;
  cycleLength: number | null; // days until next cycle start
  excluded: boolean;
}

export interface CycleStats {
  cycles: CycleRecord[];
  activeCycle: CycleRecord | null;
  currentCycleDay: number | null;
  isOnPeriodToday: boolean;
  medianCycleLength: number;
  minCycleLength: number;
  maxCycleLength: number;
  avgPeriodLength: number;
  isIrregular: boolean;
  nextPeriodMinDate: string | null;
  nextPeriodMaxDate: string | null;
  daysUntilNextMin: number | null;
  fertileStartDate: string | null;
  fertileEndDate: string | null;
  topSymptoms: { id: string; count: number }[];
}

export const SYMPTOM_CATALOG: Record<SymptomGroup, string[]> = {
  pain: ["cramps", "headache", "backache", "tender_breasts"],
  mood: ["calm", "anxious", "irritable", "sensitive"],
  energy: ["high_energy", "fatigue", "insomnia", "good_sleep"],
  body: ["bloating", "acne", "nausea", "cravings"],
};

export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(key: string, days: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + days);
  return toDateKey(d);
}

export function diffDays(startKey: string, endKey: string): number {
  const a = parseDateKey(startKey).getTime();
  const b = parseDateKey(endKey).getTime();
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

export function isRealPeriodFlow(flow: FlowLevel | undefined): boolean {
  return (
    flow === "light" ||
    flow === "medium" ||
    flow === "heavy" ||
    flow === "very_heavy"
  );
}

function median(values: number[]): number {
  if (values.length === 0) return 28;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

/**
 * Computes cycle history & honest irregular-safe predictions.
 * Spotting NEVER starts or resets a menstrual cycle.
 */
export function computeCycleStats(
  dayLogs: Record<string, DayLog>,
  excludedStarts: string[],
  defaultCycleLength = 28,
  defaultPeriodLength = 5,
  referenceToday = todayKey()
): CycleStats {
  const excludedSet = new Set(excludedStarts);
  const flowDates = Object.values(dayLogs)
    .filter((l) => isRealPeriodFlow(l.flow))
    .map((l) => l.date)
    .sort();

  // Segment consecutive real flow days (allowing a 1-day pause inside the same period)
  const rawPeriods: { startDate: string; endDate: string }[] = [];
  for (const date of flowDates) {
    if (rawPeriods.length === 0) {
      rawPeriods.push({ startDate: date, endDate: date });
    } else {
      const last = rawPeriods[rawPeriods.length - 1];
      const gap = diffDays(last.endDate, date);
      if (gap <= 2) {
        last.endDate = date;
      } else {
        rawPeriods.push({ startDate: date, endDate: date });
      }
    }
  }

  // Build chronological CycleRecords (oldest -> newest)
  const cyclesAsc: CycleRecord[] = rawPeriods.map((p, idx) => {
    const next = rawPeriods[idx + 1];
    const cycleLength = next ? diffDays(p.startDate, next.startDate) : null;
    const periodLength = diffDays(p.startDate, p.endDate) + 1;
    return {
      startDate: p.startDate,
      endDate: p.endDate,
      periodLength,
      cycleLength,
      excluded: excludedSet.has(p.startDate),
    };
  });

  // Valid completed cycles (18..60 days, not excluded) — use up to last 6
  const validLengths = cyclesAsc
    .filter(
      (c) =>
        !c.excluded &&
        c.cycleLength !== null &&
        c.cycleLength >= 18 &&
        c.cycleLength <= 60
    )
    .slice(-6)
    .map((c) => c.cycleLength as number);

  const validPeriodLengths = cyclesAsc
    .filter((c) => !c.excluded && c.periodLength >= 1 && c.periodLength <= 14)
    .slice(-6)
    .map((c) => c.periodLength);

  const medianCycleLength =
    validLengths.length > 0 ? median(validLengths) : defaultCycleLength;
  const minCycleLength =
    validLengths.length > 0
      ? Math.min(...validLengths)
      : Math.max(21, defaultCycleLength - 2);
  const maxCycleLength =
    validLengths.length > 0
      ? Math.max(...validLengths)
      : defaultCycleLength + 2;
  const avgPeriodLength =
    validPeriodLengths.length > 0
      ? Math.round(
          validPeriodLengths.reduce((a, b) => a + b, 0) /
            validPeriodLengths.length
        )
      : defaultPeriodLength;

  const isIrregular =
    validLengths.length >= 2 && maxCycleLength - minCycleLength >= 5;

  const latestCycle =
    cyclesAsc.length > 0 ? cyclesAsc[cyclesAsc.length - 1] : null;
  const currentCycleDay = latestCycle
    ? Math.max(1, diffDays(latestCycle.startDate, referenceToday) + 1)
    : null;
  const isOnPeriodToday = isRealPeriodFlow(dayLogs[referenceToday]?.flow);

  let nextPeriodMinDate: string | null = null;
  let nextPeriodMaxDate: string | null = null;
  let daysUntilNextMin: number | null = null;
  let fertileStartDate: string | null = null;
  let fertileEndDate: string | null = null;

  if (latestCycle) {
    const spreadLow = isIrregular ? minCycleLength : medianCycleLength;
    const spreadHigh = isIrregular ? maxCycleLength : medianCycleLength;
    nextPeriodMinDate = addDays(latestCycle.startDate, spreadLow);
    nextPeriodMaxDate = addDays(latestCycle.startDate, spreadHigh);
    daysUntilNextMin = diffDays(referenceToday, nextPeriodMinDate);

    // Optional fertile estimate (median - 16 to median - 11)
    fertileStartDate = addDays(latestCycle.startDate, medianCycleLength - 16);
    fertileEndDate = addDays(latestCycle.startDate, medianCycleLength - 11);
  }

  // Top symptoms across all logs
  const symFreq = new Map<string, number>();
  for (const log of Object.values(dayLogs)) {
    for (const s of log.symptoms || []) {
      symFreq.set(s, (symFreq.get(s) || 0) + 1);
    }
  }
  const topSymptoms = [...symFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([id, count]) => ({ id, count }));

  return {
    cycles: [...cyclesAsc].reverse(), // newest first for UI
    activeCycle: latestCycle,
    currentCycleDay,
    isOnPeriodToday,
    medianCycleLength,
    minCycleLength,
    maxCycleLength,
    avgPeriodLength,
    isIrregular,
    nextPeriodMinDate,
    nextPeriodMaxDate,
    daysUntilNextMin,
    fertileStartDate,
    fertileEndDate,
    topSymptoms,
  };
}

