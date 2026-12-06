export type FlowLevel =
  | "none"
  | "spotting"
  | "light"
  | "medium"
  | "heavy"
  | "very_heavy";

export type SymptomGroup = "pain" | "mood" | "energy" | "body";

export type CervicalMucusType =
  | "dry"
  | "sticky"
  | "creamy"
  | "watery"
  | "egg_white";

export type OvulationTestResult = "positive" | "negative";
export type PregnancyTestResult = "positive" | "faint" | "negative";
export type SexualActivityType = "none" | "protected" | "unprotected";
export type FertilityChance = "low" | "medium" | "high";

export interface DayLog {
  date: string; // YYYY-MM-DD
  flow: FlowLevel;
  symptoms: string[];
  note: string;
  cervicalMucus?: CervicalMucusType | null;
  ovulationTest?: OvulationTestResult | null;
  pregnancyTest?: PregnancyTestResult | null;
  temperature?: number | null;
  weight?: number | null;
  waterMl?: number;
  sexualActivity?: SexualActivityType | null;
  breastExam?: string[];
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
  ovulationDate: string | null;
  topSymptoms: { id: string; count: number }[];
}

export interface ProjectedDayInfo {
  cycleDay: number;
  isPredictedPeriod: boolean;
  isFertile: boolean;
  isOvulation: boolean;
}

export const SYMPTOM_CATALOG: Record<SymptomGroup, string[]> = {
  pain: [
    "cramps",
    "headache",
    "migraine",
    "backache",
    "lower_back",
    "tender_breasts",
    "ovulation_pain",
  ],
  mood: [
    "calm",
    "happy",
    "anxious",
    "irritable",
    "sensitive",
    "mood_swings",
    "stressed",
  ],
  energy: [
    "high_energy",
    "medium_energy",
    "low_energy",
    "fatigue",
    "insomnia",
    "good_sleep",
  ],
  body: ["bloating", "constipation", "acne", "nausea", "cravings"],
};

export const BREAST_EXAM_OPTIONS = [
  "ok",
  "swelling",
  "tender",
  "lump",
  "skin_irritation",
] as const;

export const MUCUS_OPTIONS: CervicalMucusType[] = [
  "dry",
  "sticky",
  "creamy",
  "watery",
  "egg_white",
];

export interface PregnancyProgress {
  lmpDate: string;
  dueDate: string;
  gestationDays: number;
  weeks: number;
  extraDays: number;
  daysRemaining: number;
  trimester: 1 | 2 | 3;
  progressPct: number;
}

export function computePregnancyProgress(
  lmpDate: string | null,
  referenceToday = todayKey()
): PregnancyProgress | null {
  if (!lmpDate) return null;
  const gestationDays = Math.max(0, Math.min(294, diffDays(lmpDate, referenceToday)));
  const weeks = Math.floor(gestationDays / 7);
  const extraDays = gestationDays % 7;
  const dueDate = addDays(lmpDate, 280);
  const daysRemaining = Math.max(0, diffDays(referenceToday, dueDate));
  const trimester: 1 | 2 | 3 = weeks < 13 ? 1 : weeks < 27 ? 2 : 3;
  const progressPct = Math.max(2, Math.min(100, (gestationDays / 280) * 100));
  return {
    lmpDate,
    dueDate,
    gestationDays,
    weeks,
    extraDays,
    daysRemaining,
    trimester,
    progressPct,
  };
}

export function getFertilityChance(
  stats: CycleStats,
  referenceDate = todayKey()
): FertilityChance | null {
  if (!stats.ovulationDate || !stats.fertileStartDate || !stats.fertileEndDate) {
    return null;
  }
  const distToOv = Math.abs(diffDays(referenceDate, stats.ovulationDate));
  if (distToOv <= 1) return "high";
  if (
    referenceDate >= stats.fertileStartDate &&
    referenceDate <= stats.fertileEndDate
  ) {
    return "medium";
  }
  return "low";
}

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
  referenceToday = todayKey(),
  lutealPhaseLength = 14,
  autoAdjustPrediction = true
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

  const computedMedian =
    validLengths.length > 0 ? median(validLengths) : defaultCycleLength;
  const medianCycleLength = autoAdjustPrediction
    ? computedMedian
    : defaultCycleLength;
  const minCycleLength =
    validLengths.length > 0
      ? Math.min(...validLengths)
      : Math.max(21, defaultCycleLength - 2);
  const maxCycleLength =
    validLengths.length > 0
      ? Math.max(...validLengths)
      : defaultCycleLength + 2;
  const computedAvgPeriod =
    validPeriodLengths.length > 0
      ? Math.round(
          validPeriodLengths.reduce((a, b) => a + b, 0) /
            validPeriodLengths.length
        )
      : defaultPeriodLength;
  const avgPeriodLength = autoAdjustPrediction
    ? computedAvgPeriod
    : defaultPeriodLength;

  const isIrregular =
    autoAdjustPrediction &&
    validLengths.length >= 2 &&
    maxCycleLength - minCycleLength >= 5;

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
  let ovulationDate: string | null = null;

  if (latestCycle) {
    const spreadLow = isIrregular ? minCycleLength : medianCycleLength;
    const spreadHigh = isIrregular ? maxCycleLength : medianCycleLength;
    nextPeriodMinDate = addDays(latestCycle.startDate, spreadLow);
    nextPeriodMaxDate = addDays(latestCycle.startDate, spreadHigh);
    daysUntilNextMin = diffDays(referenceToday, nextPeriodMinDate);

    const safeLuteal = Math.max(10, Math.min(18, lutealPhaseLength || 14));
    const ovOffset = Math.max(8, medianCycleLength - safeLuteal);
    ovulationDate = addDays(latestCycle.startDate, ovOffset);
    fertileStartDate = addDays(ovulationDate, -5);
    fertileEndDate = addDays(ovulationDate, 1);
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
    ovulationDate,
    topSymptoms,
  };
}

/**
 * Builds a lookup map of cycleDay, predicted period days, fertile window, and ovulation
 * across historical cycles and future projected cycles (~6 months ahead).
 */
export function buildCycleDayMap(
  stats: CycleStats,
  lutealPhaseLength = 14,
  futureCyclesCount = 7
): Record<string, ProjectedDayInfo> {
  const map: Record<string, ProjectedDayInfo> = {};
  if (stats.cycles.length === 0) return map;

  const cyclesAsc = [...stats.cycles].reverse();
  const cycleLen = Math.max(18, Math.min(60, stats.medianCycleLength || 28));
  const periodLen = Math.max(1, Math.min(12, stats.avgPeriodLength || 5));
  const safeLuteal = Math.max(10, Math.min(18, lutealPhaseLength || 14));
  const ovOffset = Math.max(8, cycleLen - safeLuteal);

  // 1. Historical & current cycle day numbers + current fertile/ovulation window
  for (let i = 0; i < cyclesAsc.length; i++) {
    const c = cyclesAsc[i];
    const next = cyclesAsc[i + 1];
    const span = next ? Math.min(90, diffDays(c.startDate, next.startDate)) : cycleLen;
    const isLatest = i === cyclesAsc.length - 1;
    const ovDate = addDays(c.startDate, ovOffset);
    const fertStart = addDays(ovDate, -5);
    const fertEnd = addDays(ovDate, 1);

    for (let d = 0; d < span; d++) {
      const key = addDays(c.startDate, d);
      map[key] = {
        cycleDay: d + 1,
        isPredictedPeriod: false,
        isFertile: isLatest ? key >= fertStart && key <= fertEnd : false,
        isOvulation: isLatest ? key === ovDate : false,
      };
    }
  }

  // 2. Future projected cycles (6+ months ahead)
  const latest = cyclesAsc[cyclesAsc.length - 1];
  for (let k = 1; k <= futureCyclesCount; k++) {
    const projStart = addDays(latest.startDate, k * cycleLen);
    const ovDate = addDays(projStart, ovOffset);
    const fertStart = addDays(ovDate, -5);
    const fertEnd = addDays(ovDate, 1);

    for (let d = 0; d < cycleLen; d++) {
      const key = addDays(projStart, d);
      map[key] = {
        cycleDay: d + 1,
        isPredictedPeriod: d < periodLen,
        isFertile: key >= fertStart && key <= fertEnd,
        isOvulation: key === ovDate,
      };
    }
  }

  return map;
}

