import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  DayLog,
  FlowLevel,
  SymptomGroup,
  todayKey,
  addDays,
  isRealPeriodFlow,
} from "../utils/cycleMath";
import type { CycleThemeId } from "../utils/themeTokens";

export interface CycleVisibleModules {
  mucus: boolean;
  water: boolean;
  vitals: boolean;
  tests: boolean;
  intimacy: boolean;
  breastExam: boolean;
}

export interface CycleSettings {
  showFertileWindow: boolean;
  biometricLock: boolean;
  flagSecure: boolean;
  reminderEnabled: boolean;
  reminderDaysBefore: number;
  reminderText: string;
  hiddenSymptomGroups: SymptomGroup[];
  defaultCycleLength: number;
  defaultPeriodLength: number;
  lutealPhaseLength: number;
  autoAdjustPrediction: boolean;
  weekStartsOnMonday: boolean;
  themeId: CycleThemeId;
  onboardingCompleted: boolean;
  pregnancyMode: boolean;
  pregnancyStartDate: string | null;
  waterGoalMl: number;
  visibleModules: CycleVisibleModules;
}

const DEFAULT_VISIBLE_MODULES: CycleVisibleModules = {
  mucus: true,
  water: true,
  vitals: true,
  tests: false,
  intimacy: false,
  breastExam: false,
};

const DEFAULT_SETTINGS: CycleSettings = {
  showFertileWindow: true,
  biometricLock: false,
  flagSecure: true,
  reminderEnabled: false,
  reminderDaysBefore: 2,
  reminderText: "",
  hiddenSymptomGroups: [],
  defaultCycleLength: 28,
  defaultPeriodLength: 5,
  lutealPhaseLength: 14,
  autoAdjustPrediction: true,
  weekStartsOnMonday: true,
  themeId: "teal",
  onboardingCompleted: false,
  pregnancyMode: false,
  pregnancyStartDate: null,
  waterGoalMl: 2000,
  visibleModules: DEFAULT_VISIBLE_MODULES,
};

const STORAGE_KEY = "@ciclo4all_v1";

interface CycleStoreState {
  dayLogs: Record<string, DayLog>;
  excludedCycleStarts: string[];
  settings: CycleSettings;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  togglePeriodToday: () => void;
  startPeriodBlock: (startDate: string) => void;
  endPeriodOnDate: (endDate: string) => void;
  batchUpdatePeriodDates: (datesToAdd: string[], datesToRemove: string[]) => void;
  seedInitialPeriod: (params: {
    startDate: string | null;
    periodLength: number;
    cycleLength: number;
    enableReminder: boolean;
  }) => void;
  setDayFlow: (date: string, flow: FlowLevel) => void;
  patchDayLog: (date: string, patch: Partial<Omit<DayLog, "date">>) => void;
  toggleDaySymptom: (date: string, symptomId: string) => void;
  toggleBreastExamOption: (date: string, option: string) => void;
  toggleVisibleModule: (mod: keyof CycleVisibleModules) => void;
  setDayNote: (date: string, note: string) => void;
  toggleExcludeCycle: (startDate: string) => void;
  updateSettings: (patch: Partial<CycleSettings>) => void;
  toggleHiddenSymptomGroup: (group: SymptomGroup) => void;
  getSerializableState: () => {
    dayLogs: Record<string, DayLog>;
    excludedCycleStarts: string[];
    settings: CycleSettings;
  };
  restoreFromBackup: (data: unknown) => boolean;
  wipeAllData: () => Promise<void>;
}

async function persist(
  dayLogs: Record<string, DayLog>,
  excludedCycleStarts: string[],
  settings: CycleSettings
) {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ dayLogs, excludedCycleStarts, settings })
    );
  } catch {
    // Non-fatal local storage error
  }
}

function getOrCreateLog(
  dayLogs: Record<string, DayLog>,
  date: string
): DayLog {
  return (
    dayLogs[date] || {
      date,
      flow: "none",
      symptoms: [],
      note: "",
    }
  );
}

export const useCycleStore = create<CycleStoreState>((set, get) => ({
  dayLogs: {},
  excludedCycleStarts: [],
  settings: DEFAULT_SETTINGS,
  hydrated: false,

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const loadedLogs: Record<string, DayLog> =
          parsed?.dayLogs && typeof parsed.dayLogs === "object"
            ? parsed.dayLogs
            : {};
        const parsedSettings = parsed?.settings || {};
        const hasExistingLogs = Object.keys(loadedLogs).length > 0;
        const onboardingCompleted =
          typeof parsedSettings.onboardingCompleted === "boolean"
            ? parsedSettings.onboardingCompleted
            : hasExistingLogs;
        set({
          dayLogs: loadedLogs,
          excludedCycleStarts: Array.isArray(parsed?.excludedCycleStarts)
            ? parsed.excludedCycleStarts
            : [],
          settings: {
            ...DEFAULT_SETTINGS,
            ...parsedSettings,
            visibleModules: {
              ...DEFAULT_VISIBLE_MODULES,
              ...(parsedSettings.visibleModules || {}),
            },
            onboardingCompleted,
          },
          hydrated: true,
        });
        return;
      }
    } catch {
      // Fallback
    }
    set({ hydrated: true });
  },

  togglePeriodToday: () => {
    const today = todayKey();
    const { dayLogs } = get();
    const current = dayLogs[today]?.flow;
    if (isRealPeriodFlow(current)) {
      get().setDayFlow(today, "none");
    } else {
      get().startPeriodBlock(today);
    }
  },

  startPeriodBlock: (startDate) => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    const days = Math.max(1, Math.min(10, settings.defaultPeriodLength || 5));
    const next: Record<string, DayLog> = { ...dayLogs };
    for (let i = 0; i < days; i++) {
      const date = addDays(startDate, i);
      const cur = getOrCreateLog(next, date);
      if (!isRealPeriodFlow(cur.flow)) {
        next[date] = { ...cur, flow: "medium" };
      }
    }
    set({ dayLogs: next });
    persist(next, excludedCycleStarts, settings);
  },

  endPeriodOnDate: (endDate) => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    const next: Record<string, DayLog> = { ...dayLogs };
    // Ensure endDate itself is not cleared unless it wasn't a period day;
    // clear any pre-marked real flow days immediately following endDate (up to 10 days).
    for (let i = 1; i <= 10; i++) {
      const d = addDays(endDate, i);
      const cur = next[d];
      if (cur && isRealPeriodFlow(cur.flow)) {
        next[d] = { ...cur, flow: "none" };
      } else if (i > 1) {
        break;
      }
    }
    set({ dayLogs: next });
    persist(next, excludedCycleStarts, settings);
  },

  batchUpdatePeriodDates: (datesToAdd, datesToRemove) => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    const next: Record<string, DayLog> = { ...dayLogs };
    for (const date of datesToAdd) {
      const cur = getOrCreateLog(next, date);
      if (!isRealPeriodFlow(cur.flow)) {
        next[date] = { ...cur, flow: "medium" };
      }
    }
    for (const date of datesToRemove) {
      const cur = next[date];
      if (cur && isRealPeriodFlow(cur.flow)) {
        next[date] = { ...cur, flow: "none" };
      }
    }
    set({ dayLogs: next });
    persist(next, excludedCycleStarts, settings);
  },

  seedInitialPeriod: ({ startDate, periodLength, cycleLength, enableReminder }) => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    const safePeriod = Math.max(2, Math.min(10, periodLength || 5));
    const safeCycle = Math.max(21, Math.min(45, cycleLength || 28));
    const nextSettings: CycleSettings = {
      ...settings,
      defaultPeriodLength: safePeriod,
      defaultCycleLength: safeCycle,
      reminderEnabled: enableReminder,
      onboardingCompleted: true,
    };
    const nextLogs: Record<string, DayLog> = { ...dayLogs };
    if (startDate) {
      for (let i = 0; i < safePeriod; i++) {
        const date = addDays(startDate, i);
        const cur = getOrCreateLog(nextLogs, date);
        nextLogs[date] = { ...cur, flow: "medium" };
      }
    }
    set({ dayLogs: nextLogs, settings: nextSettings });
    persist(nextLogs, excludedCycleStarts, nextSettings);
  },

  setDayFlow: (date, flow) => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    const cur = getOrCreateLog(dayLogs, date);
    const updated: DayLog = { ...cur, flow };
    const next = { ...dayLogs, [date]: updated };
    set({ dayLogs: next });
    persist(next, excludedCycleStarts, settings);
  },

  patchDayLog: (date, patch) => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    const cur = getOrCreateLog(dayLogs, date);
    const updated: DayLog = { ...cur, ...patch };
    const next = { ...dayLogs, [date]: updated };
    set({ dayLogs: next });
    persist(next, excludedCycleStarts, settings);
  },

  toggleDaySymptom: (date, symptomId) => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    const cur = getOrCreateLog(dayLogs, date);
    const exists = cur.symptoms.includes(symptomId);
    const symptoms = exists
      ? cur.symptoms.filter((s) => s !== symptomId)
      : [...cur.symptoms, symptomId];
    const next = { ...dayLogs, [date]: { ...cur, symptoms } };
    set({ dayLogs: next });
    persist(next, excludedCycleStarts, settings);
  },

  toggleBreastExamOption: (date, option) => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    const cur = getOrCreateLog(dayLogs, date);
    const list = cur.breastExam || [];
    const exists = list.includes(option);
    const breastExam = exists
      ? list.filter((o) => o !== option)
      : [...list, option];
    const next = { ...dayLogs, [date]: { ...cur, breastExam } };
    set({ dayLogs: next });
    persist(next, excludedCycleStarts, settings);
  },

  toggleVisibleModule: (mod) => {
    const { settings } = get();
    get().updateSettings({
      visibleModules: {
        ...settings.visibleModules,
        [mod]: !settings.visibleModules[mod],
      },
    });
  },

  setDayNote: (date, note) => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    const cur = getOrCreateLog(dayLogs, date);
    const next = { ...dayLogs, [date]: { ...cur, note } };
    set({ dayLogs: next });
    persist(next, excludedCycleStarts, settings);
  },

  toggleExcludeCycle: (startDate) => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    const exists = excludedCycleStarts.includes(startDate);
    const nextEx = exists
      ? excludedCycleStarts.filter((d) => d !== startDate)
      : [...excludedCycleStarts, startDate];
    set({ excludedCycleStarts: nextEx });
    persist(dayLogs, nextEx, settings);
  },

  updateSettings: (patch) => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    const nextSettings = { ...settings, ...patch };
    set({ settings: nextSettings });
    persist(dayLogs, excludedCycleStarts, nextSettings);
  },

  toggleHiddenSymptomGroup: (group) => {
    const { settings } = get();
    const exists = settings.hiddenSymptomGroups.includes(group);
    const nextGroups = exists
      ? settings.hiddenSymptomGroups.filter((g) => g !== group)
      : [...settings.hiddenSymptomGroups, group];
    get().updateSettings({ hiddenSymptomGroups: nextGroups });
  },

  getSerializableState: () => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    return { dayLogs, excludedCycleStarts, settings };
  },

  restoreFromBackup: (data) => {
    if (!data || typeof data !== "object") return false;
    const obj = data as {
      dayLogs?: Record<string, DayLog>;
      excludedCycleStarts?: string[];
      settings?: Partial<CycleSettings>;
    };
    if (!obj.dayLogs || typeof obj.dayLogs !== "object") return false;
    const nextSettings: CycleSettings = {
      ...DEFAULT_SETTINGS,
      ...(obj.settings || {}),
      visibleModules: {
        ...DEFAULT_VISIBLE_MODULES,
        ...(obj.settings?.visibleModules || {}),
      },
      onboardingCompleted: true,
    };
    const nextEx = Array.isArray(obj.excludedCycleStarts)
      ? obj.excludedCycleStarts
      : [];
    set({
      dayLogs: obj.dayLogs,
      excludedCycleStarts: nextEx,
      settings: nextSettings,
    });
    persist(obj.dayLogs, nextEx, nextSettings);
    return true;
  },

  wipeAllData: async () => {
    set({
      dayLogs: {},
      excludedCycleStarts: [],
      settings: DEFAULT_SETTINGS,
    });
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  },
}));

