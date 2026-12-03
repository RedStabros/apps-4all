import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type CvTemplateId =
  | "ats-harvard"
  | "ats-tech"
  | "ats-executive"
  | "visual-modern"
  | "visual-editorial"
  | "visual-sidebar";

export type CvSectionKey =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages";

export interface CvPersonalInfo {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  photoDataUri?: string;
}

export interface CvExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string;
}

export interface CvEducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  details: string;
}

export interface CvProjectItem {
  id: string;
  name: string;
  role: string;
  url: string;
  description: string;
}

export interface CvCertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface CvLanguageItem {
  id: string;
  name: string;
  level: string;
}

export type CoverLetterStyle = "classic" | "tech" | "career-change";

export interface CvCoverLetter {
  style: CoverLetterStyle;
  recipientName: string;
  companyName: string;
  roleTitle: string;
  date: string;
  opening: string;
  body: string;
  closing: string;
}

export type SupportDocCategory =
  | "diploma"
  | "work"
  | "certification"
  | "recommendation"
  | "other";

export interface CvSupportDoc {
  id: string;
  name: string;
  category: SupportDocCategory;
  localUri: string;
  mimeType: string;
  sizeBytes: number;
  addedAt: number;
  includeInMerge: boolean;
}

export interface CvSavedPacket {
  id: string;
  name: string;
  localUri: string;
  sizeBytes: number;
  createdAt: number;
  supportsCount: number;
}

export interface CvProfile {
  id: string;
  profileName: string;
  updatedAt: number;
  templateId: CvTemplateId;
  accentColor: string;
  sectionOrder: CvSectionKey[];
  sectionTitles: Partial<Record<CvSectionKey, string>>;
  personal: CvPersonalInfo;
  summary: string;
  experience: CvExperienceItem[];
  education: CvEducationItem[];
  skills: string[];
  projects: CvProjectItem[];
  certifications: CvCertificationItem[];
  languages: CvLanguageItem[];
  coverLetter: CvCoverLetter;
  supportDocs: CvSupportDoc[];
  savedPackets: CvSavedPacket[];
}

export const DEFAULT_SECTION_ORDER: CvSectionKey[] = [
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "languages",
];

export const VISUAL_ACCENT_PRESETS = [
  "#2563EB", // Blue 600
  "#0F766E", // Teal 700
  "#18181B", // Zinc 900
  "#4F46E5", // Indigo 600
  "#B45309", // Amber 700
  "#BE123C", // Rose 700
];

const STORAGE_KEY = "@cv4all_profiles_v1";

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptyProfile(profileName: string): CvProfile {
  return {
    id: makeId("cv"),
    profileName,
    updatedAt: Date.now(),
    templateId: "ats-harvard",
    accentColor: "#2563EB",
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    sectionTitles: {},
    personal: {
      fullName: "",
      headline: "",
      email: "",
      phone: "",
      location: "",
      website: "",
      linkedin: "",
      github: "",
    },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    coverLetter: {
      style: "classic",
      recipientName: "",
      companyName: "",
      roleTitle: "",
      date: new Date().toISOString().slice(0, 10),
      opening: "",
      body: "",
      closing: "",
    },
    supportDocs: [],
    savedPackets: [],
  };
}

interface CvStoreState {
  profiles: CvProfile[];
  activeProfileId: string;
  hydrated: boolean;
  hydrate: (defaultName: string) => Promise<void>;
  selectProfile: (id: string) => void;
  createProfile: (name: string) => void;
  duplicateProfile: (id: string, copySuffix: string) => void;
  deleteProfile: (id: string, fallbackName: string) => void;
  updateActiveProfile: (updater: (p: CvProfile) => CvProfile) => void;
  moveSection: (key: CvSectionKey, direction: -1 | 1) => void;
  moveSupportDoc: (docId: string, direction: -1 | 1) => void;
  importProfilesJson: (raw: string) => { ok: boolean; count: number };
}

async function persist(profiles: CvProfile[], activeProfileId: string) {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ profiles, activeProfileId })
    );
  } catch {
    // Non-fatal local persistence error
  }
}

export const useCvStore = create<CvStoreState>((set, get) => ({
  profiles: [],
  activeProfileId: "",
  hydrated: false,

  hydrate: async (defaultName: string) => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.profiles) && parsed.profiles.length > 0) {
          const normalized: CvProfile[] = parsed.profiles.map((p: CvProfile) => ({
            ...createEmptyProfile(p.profileName || defaultName),
            ...p,
            coverLetter: {
              ...createEmptyProfile(defaultName).coverLetter,
              ...(p.coverLetter || {}),
            },
            supportDocs: Array.isArray(p.supportDocs) ? p.supportDocs : [],
            savedPackets: Array.isArray(p.savedPackets) ? p.savedPackets : [],
          }));
          const validId = normalized.some(
            (p) => p.id === parsed.activeProfileId
          )
            ? parsed.activeProfileId
            : normalized[0].id;
          set({
            profiles: normalized,
            activeProfileId: validId,
            hydrated: true,
          });
          return;
        }
      }
    } catch {
      // Fallback to fresh profile
    }
    const initial = createEmptyProfile(defaultName);
    set({
      profiles: [initial],
      activeProfileId: initial.id,
      hydrated: true,
    });
    persist([initial], initial.id);
  },

  selectProfile: (id: string) => {
    const { profiles } = get();
    if (!profiles.some((p) => p.id === id)) return;
    set({ activeProfileId: id });
    persist(profiles, id);
  },

  createProfile: (name: string) => {
    const created = createEmptyProfile(name.trim() || "CV");
    const next = [created, ...get().profiles];
    set({ profiles: next, activeProfileId: created.id });
    persist(next, created.id);
  },

  duplicateProfile: (id: string, copySuffix: string) => {
    const src = get().profiles.find((p) => p.id === id);
    if (!src) return;
    const clone: CvProfile = {
      ...JSON.parse(JSON.stringify(src)),
      id: makeId("cv"),
      profileName: `${src.profileName} (${copySuffix})`,
      updatedAt: Date.now(),
    };
    const next = [clone, ...get().profiles];
    set({ profiles: next, activeProfileId: clone.id });
    persist(next, clone.id);
  },

  deleteProfile: (id: string, fallbackName: string) => {
    const remaining = get().profiles.filter((p) => p.id !== id);
    if (remaining.length === 0) {
      const fresh = createEmptyProfile(fallbackName);
      set({ profiles: [fresh], activeProfileId: fresh.id });
      persist([fresh], fresh.id);
      return;
    }
    const nextActive =
      get().activeProfileId === id ? remaining[0].id : get().activeProfileId;
    set({ profiles: remaining, activeProfileId: nextActive });
    persist(remaining, nextActive);
  },

  updateActiveProfile: (updater) => {
    const { profiles, activeProfileId } = get();
    const next = profiles.map((p) =>
      p.id === activeProfileId
        ? { ...updater(p), updatedAt: Date.now() }
        : p
    );
    set({ profiles: next });
    persist(next, activeProfileId);
  },

  moveSection: (key, direction) => {
    get().updateActiveProfile((p) => {
      const order = [...(p.sectionOrder || DEFAULT_SECTION_ORDER)];
      const idx = order.indexOf(key);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= order.length) return p;
      const tmp = order[idx];
      order[idx] = order[target];
      order[target] = tmp;
      return { ...p, sectionOrder: order };
    });
  },

  moveSupportDoc: (docId, direction) => {
    get().updateActiveProfile((p) => {
      const list = [...(p.supportDocs || [])];
      const idx = list.findIndex((d) => d.id === docId);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= list.length) return p;
      const tmp = list[idx];
      list[idx] = list[target];
      list[target] = tmp;
      return { ...p, supportDocs: list };
    });
  },

  importProfilesJson: (raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      const incoming: CvProfile[] = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.profiles)
          ? parsed.profiles
          : parsed?.personal
            ? [parsed]
            : [];
      if (incoming.length === 0) return { ok: false, count: 0 };
      const normalized = incoming.map((item) => ({
        ...createEmptyProfile(item.profileName || "CV"),
        ...item,
        id: makeId("cv"),
        updatedAt: Date.now(),
      }));
      const next = [...normalized, ...get().profiles];
      set({ profiles: next, activeProfileId: normalized[0].id });
      persist(next, normalized[0].id);
      return { ok: true, count: normalized.length };
    } catch {
      return { ok: false, count: 0 };
    }
  },
}));

