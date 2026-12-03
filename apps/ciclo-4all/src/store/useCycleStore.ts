import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  DayLog,
  FlowLevel,
  SymptomGroup,
  todayKey,
  isRealPeriodFlow,
} from "../utils/cycleMath";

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
}

const DEFAULT_SETTINGS: CycleSettings = {
  showFertileWindow: false,
  biometricLock: false,
  flagSecure: true,
  reminderEnabled: false,
  reminderDaysBefore: 2,
  reminderText: "",
  hiddenSymptomGroups: [],
  defaultCycleLength: 28,
  defaultPeriodLength: 5,
};

const STORAGE_KEY = "@ciclo4all_v1";

interface CycleStoreState {
  dayLogs: Record<string, DayLog>;
  excludedCycleStarts: string[];
  settings: CycleSettings;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  togglePeriodToday: () => void;
  setDayFlow: (date: string, flow: FlowLevel) => void;
  toggleDaySymptom: (date: string, symptomId: string) => void;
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
        set({
          dayLogs:
            parsed?.dayLogs && typeof parsed.dayLogs === "object"
              ? parsed.dayLogs
              : {},
          excludedCycleStarts: Array.isArray(parsed?.excludedCycleStarts)
            ? parsed.excludedCycleStarts
            : [],
          settings: {
            ...DEFAULT_SETTINGS,
            ...(parsed?.settings || {}),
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
    get().setDayFlow(today, isRealPeriodFlow(current) ? "none" : "medium");
  },

  setDayFlow: (date, flow) => {
    const { dayLogs, excludedCycleStarts, settings } = get();
    const cur = getOrCreateLog(dayLogs, date);
    const updated: DayLog = { ...cur, flow };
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

