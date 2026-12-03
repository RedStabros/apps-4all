import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";

export type MedScheduleType = "interval" | "fixed" | "prn";
export type FoodInstruction = "any" | "before_food" | "with_food" | "after_food";
export type PillForm = "tablet" | "capsule" | "drops" | "syrup" | "injection";
export type MedDocCategory =
  | "prescription"
  | "lab"
  | "order"
  | "history"
  | "other";

export interface PatientProfile {
  id: string;
  name: string;
  relation: string;
  photoDataUri?: string;
  birthDate: string;
  bloodType: string;
  insurance: string;
  allergies: string;
  conditions: string;
  doctor: string;
  emergencyContact: string;
}

export interface Medication {
  id: string;
  patientId: string;
  name: string;
  dosage: string; // e.g. "500 mg · 1 pastilla"
  pillForm: PillForm;
  pillColor: string;
  foodInstruction: FoodInstruction;
  scheduleType: MedScheduleType;
  intervalHours: number;
  times: string[]; // ["08:00", "16:00", "00:00"]
  stockCount: number;
  lowStockThreshold: number;
  active: boolean;
  notes: string;
  createdAt: number;
}

export interface DoseLog {
  id: string;
  medId: string;
  patientId: string;
  dateKey: string; // YYYY-MM-DD
  scheduledTime: string; // HH:MM or "PRN"
  status: "taken" | "skipped" | "snoozed";
  loggedAt: number;
}

export interface MedicalAppointment {
  id: string;
  patientId: string;
  type: "appointment" | "exam";
  title: string;
  location: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  prepNotes: string;
  alertHoursBefore: number;
}

export interface MedicalDoc {
  id: string;
  patientId: string | null; // null = Unassigned ("Sin asignar")
  name: string;
  category: MedDocCategory;
  localUri: string;
  mimeType: string;
  sizeBytes: number;
  addedAt: number;
}

export interface MedSettings {
  seniorMode: boolean;
  biometricLock: boolean;
  flagSecure: boolean;
  use24Hour: boolean;
}

const DEFAULT_SETTINGS: MedSettings = {
  seniorMode: false,
  biometricLock: false,
  flagSecure: true,
  use24Hour: false,
};

export const PILL_COLORS = [
  "#FFFFFF",
  "#2DD4BF",
  "#60A5FA",
  "#FBBF24",
  "#FB7185",
  "#A78BFA",
];

const STORAGE_KEY = "@medicinas4all_v1";

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createDefaultPatient(name: string): PatientProfile {
  return {
    id: makeId("pat"),
    name,
    relation: "",
    birthDate: "",
    bloodType: "",
    insurance: "",
    allergies: "",
    conditions: "",
    doctor: "",
    emergencyContact: "",
  };
}

interface MedStoreState {
  patients: PatientProfile[];
  activePatientId: string;
  medications: Medication[];
  doseLogs: DoseLog[];
  appointments: MedicalAppointment[];
  medicalDocs: MedicalDoc[];
  settings: MedSettings;
  hydrated: boolean;
  hydrate: (defaultPatientName: string) => Promise<void>;
  selectPatient: (id: string) => void;
  upsertPatient: (p: Omit<PatientProfile, "id"> & { id?: string }) => PatientProfile;
  deletePatient: (id: string, fallbackName: string) => void;
  upsertMedication: (m: Omit<Medication, "id" | "createdAt"> & { id?: string }) => Medication;
  deleteMedication: (id: string) => void;
  logDose: (
    medId: string,
    patientId: string,
    dateKey: string,
    scheduledTime: string,
    status: "taken" | "skipped" | "snoozed"
  ) => void;
  upsertAppointment: (a: Omit<MedicalAppointment, "id"> & { id?: string }) => MedicalAppointment;
  deleteAppointment: (id: string) => void;
  addMedicalDocs: (docs: MedicalDoc[]) => void;
  assignDocToPatient: (docId: string, patientId: string | null) => void;
  updateDocCategory: (docId: string, category: MedDocCategory) => void;
  deleteMedicalDoc: (docId: string) => void;
  updateSettings: (patch: Partial<MedSettings>) => void;
  getSerializableBackup: () => unknown;
  restoreFromBackup: (data: unknown) => boolean;
}

async function persist(state: {
  patients: PatientProfile[];
  activePatientId: string;
  medications: Medication[];
  doseLogs: DoseLog[];
  appointments: MedicalAppointment[];
  medicalDocs: MedicalDoc[];
  settings: MedSettings;
}) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Non-fatal
  }
}

export const useMedStore = create<MedStoreState>((set, get) => ({
  patients: [],
  activePatientId: "",
  medications: [],
  doseLogs: [],
  appointments: [],
  medicalDocs: [],
  settings: DEFAULT_SETTINGS,
  hydrated: false,

  hydrate: async (defaultPatientName) => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (Array.isArray(p?.patients) && p.patients.length > 0) {
          const validActive = p.patients.some(
            (x: PatientProfile) => x.id === p.activePatientId
          )
            ? p.activePatientId
            : p.patients[0].id;
          set({
            patients: p.patients,
            activePatientId: validActive,
            medications: Array.isArray(p.medications) ? p.medications : [],
            doseLogs: Array.isArray(p.doseLogs) ? p.doseLogs : [],
            appointments: Array.isArray(p.appointments) ? p.appointments : [],
            medicalDocs: Array.isArray(p.medicalDocs) ? p.medicalDocs : [],
            settings: { ...DEFAULT_SETTINGS, ...(p.settings || {}) },
            hydrated: true,
          });
          return;
        }
      }
    } catch {
      // Fallback
    }
    const initial = createDefaultPatient(defaultPatientName);
    const initState = {
      patients: [initial],
      activePatientId: initial.id,
      medications: [],
      doseLogs: [],
      appointments: [],
      medicalDocs: [],
      settings: DEFAULT_SETTINGS,
    };
    set({ ...initState, hydrated: true });
    persist(initState);
  },

  selectPatient: (id) => {
    const s = get();
    if (!s.patients.some((p) => p.id === id)) return;
    set({ activePatientId: id });
    persist({ ...s, activePatientId: id });
  },

  upsertPatient: (data) => {
    const s = get();
    if (data.id) {
      let updated!: PatientProfile;
      const patients = s.patients.map((p) => {
        if (p.id === data.id) {
          updated = { ...p, ...data, id: p.id };
          return updated;
        }
        return p;
      });
      set({ patients });
      persist({ ...s, patients });
      return updated;
    }
    const created: PatientProfile = { ...data, id: makeId("pat") };
    const patients = [...s.patients, created];
    set({ patients, activePatientId: created.id });
    persist({ ...s, patients, activePatientId: created.id });
    return created;
  },

  deletePatient: (id, fallbackName) => {
    const s = get();
    let patients = s.patients.filter((p) => p.id !== id);
    if (patients.length === 0) {
      patients = [createDefaultPatient(fallbackName)];
    }
    const activePatientId =
      s.activePatientId === id ? patients[0].id : s.activePatientId;
    const medications = s.medications.filter((m) => m.patientId !== id);
    const appointments = s.appointments.filter((a) => a.patientId !== id);
    const medicalDocs = s.medicalDocs.map((d) =>
      d.patientId === id ? { ...d, patientId: null } : d
    );
    set({ patients, activePatientId, medications, appointments, medicalDocs });
    persist({
      ...s,
      patients,
      activePatientId,
      medications,
      appointments,
      medicalDocs,
    });
  },

  upsertMedication: (data) => {
    const s = get();
    if (data.id) {
      let updated!: Medication;
      const medications = s.medications.map((m) => {
        if (m.id === data.id) {
          updated = { ...m, ...data, id: m.id };
          return updated;
        }
        return m;
      });
      set({ medications });
      persist({ ...s, medications });
      return updated;
    }
    const created: Medication = {
      ...data,
      id: makeId("med"),
      createdAt: Date.now(),
    };
    const medications = [created, ...s.medications];
    set({ medications });
    persist({ ...s, medications });
    return created;
  },

  deleteMedication: (id) => {
    const s = get();
    const medications = s.medications.filter((m) => m.id !== id);
    set({ medications });
    persist({ ...s, medications });
  },

  logDose: (medId, patientId, dateKey, scheduledTime, status) => {
    const s = get();
    const log: DoseLog = {
      id: makeId("log"),
      medId,
      patientId,
      dateKey,
      scheduledTime,
      status,
      loggedAt: Date.now(),
    };
    // Keep last 600 logs to stay lightweight
    const doseLogs = [log, ...s.doseLogs].slice(0, 600);
    // Decrement stock automatically when marked taken
    const medications =
      status === "taken"
        ? s.medications.map((m) =>
            m.id === medId && m.stockCount > 0
              ? { ...m, stockCount: Math.max(0, m.stockCount - 1) }
              : m
          )
        : s.medications;
    set({ doseLogs, medications });
    persist({ ...s, doseLogs, medications });
  },

  upsertAppointment: (data) => {
    const s = get();
    if (data.id) {
      let updated!: MedicalAppointment;
      const appointments = s.appointments.map((a) => {
        if (a.id === data.id) {
          updated = { ...a, ...data, id: a.id };
          return updated;
        }
        return a;
      });
      set({ appointments });
      persist({ ...s, appointments });
      return updated;
    }
    const created: MedicalAppointment = { ...data, id: makeId("appt") };
    const appointments = [...s.appointments, created].sort((a, b) =>
      `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
    );
    set({ appointments });
    persist({ ...s, appointments });
    return created;
  },

  deleteAppointment: (id) => {
    const s = get();
    const appointments = s.appointments.filter((a) => a.id !== id);
    set({ appointments });
    persist({ ...s, appointments });
  },

  addMedicalDocs: (docs) => {
    const s = get();
    const medicalDocs = [...docs, ...s.medicalDocs];
    set({ medicalDocs });
    persist({ ...s, medicalDocs });
  },

  assignDocToPatient: (docId, patientId) => {
    const s = get();
    const medicalDocs = s.medicalDocs.map((d) =>
      d.id === docId ? { ...d, patientId } : d
    );
    set({ medicalDocs });
    persist({ ...s, medicalDocs });
  },

  updateDocCategory: (docId, category) => {
    const s = get();
    const medicalDocs = s.medicalDocs.map((d) =>
      d.id === docId ? { ...d, category } : d
    );
    set({ medicalDocs });
    persist({ ...s, medicalDocs });
  },

  deleteMedicalDoc: (docId) => {
    const s = get();
    const target = s.medicalDocs.find((d) => d.id === docId);
    if (target?.localUri) {
      FileSystem.deleteAsync(target.localUri, { idempotent: true }).catch(
        () => {}
      );
    }
    const medicalDocs = s.medicalDocs.filter((d) => d.id !== docId);
    set({ medicalDocs });
    persist({ ...s, medicalDocs });
  },

  updateSettings: (patch) => {
    const s = get();
    const settings = { ...s.settings, ...patch };
    set({ settings });
    persist({ ...s, settings });
  },

  getSerializableBackup: () => {
    const s = get();
    return {
      patients: s.patients,
      activePatientId: s.activePatientId,
      medications: s.medications,
      doseLogs: s.doseLogs,
      appointments: s.appointments,
      settings: s.settings,
    };
  },

  restoreFromBackup: (data) => {
    if (!data || typeof data !== "object") return false;
    const p = data as Partial<MedStoreState>;
    if (!Array.isArray(p.patients) || p.patients.length === 0) return false;
    const s = get();
    const next = {
      patients: p.patients,
      activePatientId: p.activePatientId || p.patients[0].id,
      medications: Array.isArray(p.medications) ? p.medications : [],
      doseLogs: Array.isArray(p.doseLogs) ? p.doseLogs : [],
      appointments: Array.isArray(p.appointments) ? p.appointments : [],
      medicalDocs: s.medicalDocs,
      settings: { ...DEFAULT_SETTINGS, ...(p.settings || {}) },
    };
    set(next);
    persist(next);
    return true;
  },
}));

