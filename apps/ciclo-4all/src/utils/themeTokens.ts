export type CycleThemeId =
  | "teal"
  | "light"
  | "dark"
  | "rose"
  | "lavender"
  | "plum"
  | "sky"
  | "coral"
  | "sage";

export interface ResolvedCycleTheme {
  isDarkSurface: boolean;
  pageBg: string;
  surfaceBg: string;
  subtleBg: string;
  border: string;
  textPrimary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  accentBorder: string;
  accentText: string;
  periodFill: string;
  periodSoft: string;
  periodText: string;
}

export interface CycleThemeOption {
  id: CycleThemeId;
  labelKey: string;
  swatch: string;
  bgPreview: string;
}

export const CYCLE_THEMES: CycleThemeOption[] = [
  { id: "teal", labelKey: "ciclo_theme_teal", swatch: "#0F766E", bgPreview: "#FAFAFA" },
  { id: "light", labelKey: "ciclo_theme_light", swatch: "#18181B", bgPreview: "#FFFFFF" },
  { id: "dark", labelKey: "ciclo_theme_dark", swatch: "#2DD4BF", bgPreview: "#09090B" },
  { id: "rose", labelKey: "ciclo_theme_rose", swatch: "#DB2777", bgPreview: "#FFF1F5" },
  { id: "lavender", labelKey: "ciclo_theme_lavender", swatch: "#7C3AED", bgPreview: "#F5F3FF" },
  { id: "plum", labelKey: "ciclo_theme_plum", swatch: "#C084FC", bgPreview: "#1A0B2E" },
  { id: "sky", labelKey: "ciclo_theme_sky", swatch: "#0284C7", bgPreview: "#F0F9FF" },
  { id: "coral", labelKey: "ciclo_theme_coral", swatch: "#EA580C", bgPreview: "#FFF7ED" },
  { id: "sage", labelKey: "ciclo_theme_sage", swatch: "#059669", bgPreview: "#ECFDF5" },
];

const TEAL_LIGHT: ResolvedCycleTheme = {
  isDarkSurface: false,
  pageBg: "#FAFAFA",
  surfaceBg: "#FFFFFF",
  subtleBg: "#F4F4F5",
  border: "#E4E4E7",
  textPrimary: "#18181B",
  textMuted: "#71717A",
  accent: "#0F766E",
  accentSoft: "#F0FDFA",
  accentBorder: "#5EEAD4",
  accentText: "#115E59",
  periodFill: "#F43F5E",
  periodSoft: "#FFE4E6",
  periodText: "#E11D48",
};

const TEAL_DARK: ResolvedCycleTheme = {
  isDarkSurface: true,
  pageBg: "#09090B",
  surfaceBg: "#18181B",
  subtleBg: "#27272A",
  border: "#27272A",
  textPrimary: "#FAFAFA",
  textMuted: "#A1A1AA",
  accent: "#2DD4BF",
  accentSoft: "#042F2E",
  accentBorder: "#115E59",
  accentText: "#5EEAD4",
  periodFill: "#FB7185",
  periodSoft: "#4C0519",
  periodText: "#FDA4AF",
};

const FIXED_THEMES: Record<Exclude<CycleThemeId, "teal">, ResolvedCycleTheme> = {
  light: TEAL_LIGHT,
  dark: TEAL_DARK,
  rose: {
    isDarkSurface: false,
    pageBg: "#FFF1F5",
    surfaceBg: "#FFFFFF",
    subtleBg: "#FCE7F3",
    border: "#FBCFE8",
    textPrimary: "#4C0519",
    textMuted: "#9D174D",
    accent: "#DB2777",
    accentSoft: "#FCE7F3",
    accentBorder: "#F472B6",
    accentText: "#BE185D",
    periodFill: "#E11D48",
    periodSoft: "#FFE4E6",
    periodText: "#BE123C",
  },
  lavender: {
    isDarkSurface: false,
    pageBg: "#F5F3FF",
    surfaceBg: "#FFFFFF",
    subtleBg: "#EDE9FE",
    border: "#DDD6FE",
    textPrimary: "#2E1065",
    textMuted: "#6D28D9",
    accent: "#7C3AED",
    accentSoft: "#EDE9FE",
    accentBorder: "#C4B5FD",
    accentText: "#6D28D9",
    periodFill: "#EC4899",
    periodSoft: "#FCE7F3",
    periodText: "#BE185D",
  },
  plum: {
    isDarkSurface: true,
    pageBg: "#1A0B2E",
    surfaceBg: "#261240",
    subtleBg: "#361A59",
    border: "#4C1D95",
    textPrimary: "#FAF5FF",
    textMuted: "#C4B5FD",
    accent: "#C084FC",
    accentSoft: "#3B0764",
    accentBorder: "#7E22CE",
    accentText: "#E9D5FF",
    periodFill: "#FB7185",
    periodSoft: "#500724",
    periodText: "#FDA4AF",
  },
  sky: {
    isDarkSurface: false,
    pageBg: "#F0F9FF",
    surfaceBg: "#FFFFFF",
    subtleBg: "#E0F2FE",
    border: "#BAE6FD",
    textPrimary: "#0C4A6E",
    textMuted: "#0369A1",
    accent: "#0284C7",
    accentSoft: "#E0F2FE",
    accentBorder: "#7DD3FC",
    accentText: "#0369A1",
    periodFill: "#F43F5E",
    periodSoft: "#FFE4E6",
    periodText: "#E11D48",
  },
  coral: {
    isDarkSurface: false,
    pageBg: "#FFF7ED",
    surfaceBg: "#FFFFFF",
    subtleBg: "#FFEDD5",
    border: "#FED7AA",
    textPrimary: "#431407",
    textMuted: "#9A3412",
    accent: "#EA580C",
    accentSoft: "#FFEDD5",
    accentBorder: "#FDBA74",
    accentText: "#C2410C",
    periodFill: "#E11D48",
    periodSoft: "#FFE4E6",
    periodText: "#BE123C",
  },
  sage: {
    isDarkSurface: false,
    pageBg: "#ECFDF5",
    surfaceBg: "#FFFFFF",
    subtleBg: "#D1FAE5",
    border: "#A7F3D0",
    textPrimary: "#064E3B",
    textMuted: "#047857",
    accent: "#059669",
    accentSoft: "#D1FAE5",
    accentBorder: "#6EE7B7",
    accentText: "#047857",
    periodFill: "#F43F5E",
    periodSoft: "#FFE4E6",
    periodText: "#E11D48",
  },
};

export function getCycleTheme(
  themeId: CycleThemeId | undefined,
  systemIsDark: boolean
): ResolvedCycleTheme {
  if (!themeId || themeId === "teal") {
    return systemIsDark ? TEAL_DARK : TEAL_LIGHT;
  }
  return FIXED_THEMES[themeId] || (systemIsDark ? TEAL_DARK : TEAL_LIGHT);
}
