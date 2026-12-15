import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const i18nRoot = path.resolve(__dirname, '../src/i18n');

const ALL_26 = [
  'en', 'es', 'pt', 'it', 'tr', 'pl', 'hi', 'id',
  'ru', 'fr', 'de', 'zh-CN', 'zh-TW', 'ko', 'ja', 'vi',
  'th', 'bn', 'fil', 'sw', 'ha', 'ms', 'uk', 'ta', 'te', 'mr',
];

const uiEn = JSON.parse(fs.readFileSync(path.join(i18nRoot, 'ui/en.json'), 'utf8'));
const appsEn = JSON.parse(fs.readFileSync(path.join(i18nRoot, 'apps/en.json'), 'utf8'));
const uiKeys = Object.keys(uiEn).sort();
const appSlugs = Object.keys(appsEn).sort();

let errors = 0;

for (const lang of ALL_26) {
  const uiPath = path.join(i18nRoot, `ui/${lang}.json`);
  const appsPath = path.join(i18nRoot, `apps/${lang}.json`);

  for (const [label, filePath] of [['ui', uiPath], ['apps', appsPath]]) {
    if (!fs.existsSync(filePath)) {
      console.error(`[MISSING] ${label}/${lang}.json`);
      errors++;
      continue;
    }
    const buf = fs.readFileSync(filePath);
    if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
      console.error(`[BOM] ${label}/${lang}.json`);
      errors++;
    }
    let parsed;
    try {
      parsed = JSON.parse(buf.toString('utf8'));
    } catch (e) {
      console.error(`[JSON] ${label}/${lang}.json:`, e.message);
      errors++;
      continue;
    }

    if (label === 'ui') {
      const missing = uiKeys.filter((k) => !parsed[k] || !String(parsed[k]).trim());
      if (missing.length) {
        console.error(`[UI KEYS] ${lang}: missing/empty`, missing);
        errors++;
      }
    } else {
      for (const slug of appSlugs) {
        const ref = appsEn[slug];
        const entry = parsed[slug];
        if (!entry) {
          console.error(`[APP MISSING] ${lang}/${slug}`);
          errors++;
          continue;
        }
        for (const field of ['name', 'tagline', 'summary', 'accountExplanation']) {
          if (!entry[field] || !String(entry[field]).trim()) {
            console.error(`[APP FIELD] ${lang}/${slug}.${field}`);
            errors++;
          }
        }
        if ((entry.features?.length ?? 0) !== ref.features.length) {
          console.error(`[FEATURES LEN] ${lang}/${slug}: ${entry.features?.length} vs ${ref.features.length}`);
          errors++;
        }
        if ((entry.manualSteps?.length ?? 0) !== ref.manualSteps.length) {
          console.error(`[STEPS LEN] ${lang}/${slug}: ${entry.manualSteps?.length} vs ${ref.manualSteps.length}`);
          errors++;
        }
        if ((entry.permissions?.length ?? 0) !== ref.permissions.length) {
          console.error(`[PERMS LEN] ${lang}/${slug}: ${entry.permissions?.length} vs ${ref.permissions.length}`);
          errors++;
        }
      }
    }
  }
}

console.log(`check-web-i18n: ${ALL_26.length} locales, ${uiKeys.length} UI keys, ${appSlugs.length} apps, errors=${errors}`);
if (errors > 0) process.exit(1);

