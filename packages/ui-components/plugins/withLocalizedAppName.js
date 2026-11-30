const fs = require("fs");
const path = require("path");
const { withDangerousMod } = require("@expo/config-plugins");

/**
 * Zero-KB Expo Config Plugin that writes Android localized `app_name` resources
 * into `android/app/src/main/res/values-<locale>/strings.xml` during `expo prebuild`.
 *
 * Usage in app.json:
 *   "plugins": [["../../packages/ui-components/plugins/withLocalizedAppName.js", { "es": "Apuntes 4All", "en": "Notes 4All", ... }]]
 */
function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"');
}

// Android resource qualifier mapping (Indonesian uses legacy "in" qualifier on Android)
const ANDROID_RES_QUALIFIER = {
  es: "es",
  pt: "pt",
  fr: "fr",
  de: "de",
  it: "it",
  hi: "hi",
  id: "in",
};

function withLocalizedAppName(config, localizedNames = {}) {
  return withDangerousMod(config, [
    "android",
    async (modConfig) => {
      const resRoot = path.join(
        modConfig.modRequest.platformProjectRoot,
        "app",
        "src",
        "main",
        "res",
      );

      for (const [lang, appName] of Object.entries(localizedNames)) {
        const qualifier = ANDROID_RES_QUALIFIER[lang];
        if (!qualifier || !appName) continue;
        const valuesDir = path.join(resRoot, `values-${qualifier}`);
        fs.mkdirSync(valuesDir, { recursive: true });
        const xml = `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <string name="app_name">${escapeXml(appName)}</string>\n</resources>\n`;
        fs.writeFileSync(path.join(valuesDir, "strings.xml"), xml, "utf8");
      }

      return modConfig;
    },
  ]);
}

module.exports = withLocalizedAppName;

