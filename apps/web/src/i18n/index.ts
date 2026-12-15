import type { AppData, AppFeature, AppManualStep, AppPermission } from '../data/appsData';

export interface WebUiStrings {
  // Footer / Layout
  stats: string;
  zeroTel: string;
  terms: string;
  privacy: string;
  license: string;
  press: string;
  madeBy: string;
  noncommercial: string;
  // App Detail Page
  titleSuffix: string;
  backToApps: string;
  breadcrumbHome: string;
  breadcrumbApps: string;
  offlineBadge: string;
  downloadApk: string;
  obtainiumBtn: string;
  reportBtn: string;
  sha256Label: string;
  copySha: string;
  copiedSha: string;
  sectionManualTitle: string;
  sectionManualSub: string;
  sectionStepsTitle: string;
  sectionAccountTitle: string;
  sectionPermissionsTitle: string;
  sectionSpecsTitle: string;
  relatedAppsTitle: string;
  permissionSafe: string;
  noAccountBadge: string;
  catProductivity: string;
  catUtilities: string;
  catTimeMath: string;
}

export interface LocalizedAppEntry {
  name: string;
  tagline: string;
  summary: string;
  accountExplanation: string;
  features: Array<{ title: string; description: string }>;
  manualSteps: Array<{ title: string; description: string }>;
  permissions: Array<{ name: string; usage: string }>;
}

const uiModules = import.meta.glob<{ default: WebUiStrings }>('./ui/*.json', {
  eager: true,
});

const appModules = import.meta.glob<{ default: Record<string, LocalizedAppEntry> }>(
  './apps/*.json',
  { eager: true }
);

function loadLocaleMap<T>(modules: Record<string, { default: T }>): Record<string, T> {
  const out: Record<string, T> = {};
  for (const [filePath, mod] of Object.entries(modules)) {
    const match = filePath.match(/\/([^/]+)\.json$/);
    if (match) {
      out[match[1]] = mod.default;
    }
  }
  return out;
}

const UI_BY_LOCALE = loadLocaleMap(uiModules);
const APPS_BY_LOCALE = loadLocaleMap(appModules);

export function getWebUi(lang: string): WebUiStrings {
  return UI_BY_LOCALE[lang] ?? UI_BY_LOCALE.en;
}

export interface ResolvedLocalizedApp {
  name: string;
  tagline: string;
  summary: string;
  accountExplanation: string;
  features: AppFeature[];
  manualSteps: AppManualStep[];
  permissions: AppPermission[];
}

export function getLocalizedAppData(app: AppData, lang: string): ResolvedLocalizedApp {
  const fallbackLang: 'es' | 'en' = lang === 'es' ? 'es' : 'en';
  const entry = APPS_BY_LOCALE[lang]?.[app.slug];

  if (!entry) {
    return {
      name: app.name,
      tagline: app.tagline[fallbackLang],
      summary: app.summary[fallbackLang],
      accountExplanation: app.accountExplanation[fallbackLang],
      features: app.features[fallbackLang],
      manualSteps: app.manualSteps[fallbackLang],
      permissions: app.permissions[fallbackLang],
    };
  }

  return {
    name: entry.name || app.name,
    tagline: entry.tagline || app.tagline[fallbackLang],
    summary: entry.summary || app.summary[fallbackLang],
    accountExplanation: entry.accountExplanation || app.accountExplanation[fallbackLang],
    features: app.features.en.map((base, idx) => ({
      icon: base.icon,
      title: entry.features?.[idx]?.title ?? base.title,
      description: entry.features?.[idx]?.description ?? base.description,
    })),
    manualSteps: app.manualSteps.en.map((base, idx) => ({
      step: base.step,
      title: entry.manualSteps?.[idx]?.title ?? base.title,
      description: entry.manualSteps?.[idx]?.description ?? base.description,
    })),
    permissions: app.permissions.en.map((base, idx) => ({
      name: entry.permissions?.[idx]?.name ?? base.name,
      usage: entry.permissions?.[idx]?.usage ?? base.usage,
    })),
  };
}

