// Central SEO & i18n rollout configuration for apps4all.mauriciosg.com
// All 26 languages are 100% translated for human visitors.
// INDEXED_SEO_LOCALES controls which languages are exposed to Googlebot
// (self-canonical + hreflang + sitemap.xml). Non-indexed locales serve
// <meta name="robots" content="noindex, follow"> to prevent Scaled Content Abuse.
//
// Rollout schedule (add 4-6 locales every 1-2 weeks as Search Console indexes green):
//   Wave 1 (Active):  en, es, pt, de, fr, it, hi, id
//   Wave 2 (Europe):  tr, pl, ru, uk
//   Wave 3 (E. Asia): zh-CN, zh-TW, ja, ko
//   Wave 4 (SE Asia): vi, th, fil, ms
//   Wave 5 (S. Asia / Africa): bn, ta, te, mr, sw, ha

export const ALL_26_LOCALES = [
  'en', 'es', 'pt', 'it', 'tr', 'pl', 'hi', 'id',
  'ru', 'fr', 'de', 'zh-CN', 'zh-TW', 'ko', 'ja', 'vi',
  'th', 'bn', 'fil', 'sw', 'ha', 'ms', 'uk', 'ta', 'te', 'mr',
] as const;

export type WebLocale = (typeof ALL_26_LOCALES)[number];

export const INDEXED_SEO_LOCALES: readonly WebLocale[] = [
  'en',
  'es',
  'pt',
  'de',
  'fr',
  'it',
  'hi',
  'id',
];

export function isIndexedSeoLocale(lang: string): boolean {
  return (INDEXED_SEO_LOCALES as readonly string[]).includes(lang);
}

