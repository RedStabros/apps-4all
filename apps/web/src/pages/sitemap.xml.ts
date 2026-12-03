import type { APIRoute } from 'astro';
import { APPS_DATA } from '../data/appsData';
import { PRIORITY_8_LOCALES } from '../data/appTranslations8';

const SITE = import.meta.env.PUBLIC_SITE_URL || 'https://apps4all.mauriciosg.com';
const ALL_LOCALES = [
  'en', 'es', 'pt', 'it', 'tr', 'pl', 'hi', 'id', 'ru', 'fr', 'de',
  'zh-CN', 'zh-TW', 'ko', 'ja', 'vi', 'th', 'bn', 'fil', 'sw', 'ha',
  'ms', 'uk', 'ta', 'te', 'mr',
];
const CANONICAL_APP_LOCALES = [...PRIORITY_8_LOCALES];
const CANONICAL_LEGAL_LOCALES = ['en', 'es'];
const LEGAL_PAGES = ['terms', 'privacy', 'license'];

export const GET: APIRoute = () => {
  const urls: Array<{ loc: string; priority: string; changefreq: string }> = [];

  for (const lang of ALL_LOCALES) {
    urls.push({
      loc: `${SITE}/${lang}/`,
      priority: lang === 'en' || lang === 'es' ? '1.0' : '0.8',
      changefreq: 'weekly',
    });
  }

  for (const lang of CANONICAL_APP_LOCALES) {
    for (const app of APPS_DATA) {
      urls.push({
        loc: `${SITE}/${lang}/apps/${app.slug}/`,
        priority: lang === 'en' || lang === 'es' ? '0.9' : '0.85',
        changefreq: 'monthly',
      });
    }
  }

  for (const lang of CANONICAL_LEGAL_LOCALES) {
    urls.push({
      loc: `${SITE}/${lang}/feedback/`,
      priority: '0.6',
      changefreq: 'monthly',
    });
    urls.push({
      loc: `${SITE}/${lang}/press/`,
      priority: '0.7',
      changefreq: 'monthly',
    });
    for (const legal of LEGAL_PAGES) {
      urls.push({
        loc: `${SITE}/${lang}/legal/${legal}/`,
        priority: '0.4',
        changefreq: 'yearly',
      });
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};

