# Para Todos (4All) Ecosystem

**20 lightweight, 100% offline, privacy-first Android apps — built for everyday life with zero ads, zero subscriptions, zero `INTERNET` permission, and zero tracking.**

🌐 **Official Web Portal:** [https://apps4all.mauriciosg.com/](https://apps4all.mauriciosg.com/)  
📦 **Releases & Direct APKs:** [GitHub Releases](https://github.com/RedStabros/apps-4all/releases)  
⚖️ **License:** [PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0/)

---

## Why 4All Exists

Modern mobile app stores have turned the simplest everyday tools — a music player, a QR scanner, a PDF editor, a photo studio, a medication tracker, a recipe book — into bloated, ad-riddled subscription traps that harvest personal data and stop working the moment you lose signal.

**Para Todos (4All)** was built on a clear conviction: **essential daily utilities should belong to the user.**

- **100% Offline-First by architecture:** Every single core feature runs locally on the device CPU/GPU. All 20 signed APKs ship with **zero `android.permission.INTERNET`** and **zero `LOCATION` permissions**.
- **Privacy without compromise:** Zero third-party analytics SDKs (no Firebase, no Google Analytics, no ad networks), zero cloud lock-in, and zero background push notifications. Sensitive health/vault apps include **AES-256-GCM + PBKDF2** encrypted backups, biometric lock, and `FLAG_SECURE`.
- **Lightweight & native:** Prioritizes native Android APIs (`Google Oboe C++20`, `OpenGL ES 2.0 GLSL`, `AMediaCodec`, `PdfRenderer`, `MediaStore`, `Storage Access Framework`, `AlarmManager`, `AppWidgetProvider`, `RemoteViewsService`, `MediaBrowserServiceCompat` for Android Auto).
- **Accessible worldwide:** Full **26-language** localization (`@apps4all/i18n`, `1,329` keys with 100% parity), dynamic **Light & Dark mode** on a unified Zinc design system, and **15 native Android home-screen widgets**.
- **Verified Developer Integrity:** All **20 / 20** apps are signed with dedicated **RSA-4096** production keystores and registered in **Google Android Developer Verification**.

---

## The 20-App Suite

### Wave 1 — Core 15 Apps (`v1.0.4`)

#### Productivity (Accent: Blue)
| App | Package | Highlights |
| :--- | :--- | :--- |
| **Apuntes 4All** | `com.apps4all.apuntes4all` | Offline notes, checklists, tags, private encrypted folders, 2 widgets (`4×2` list + `2×2` sticky) |
| **Docs 4All** | `com.apps4all.docs4all` | Local viewer for `.docx`, `.xlsx`, `.csv`, `.md`, `.txt`, print-to-PDF & Android *"Open with"* |
| **Enfoque 4All** | `com.apps4all.enfoque4all` | Pomodoro focus timer with local ambient audio (`expo-audio`) & interactive `4×1` widget |
| **Notas de Voz 4All** | `com.apps4all.notasvoz4all` | High-clarity local voice recorder, speed control (`1x`/`1.5x`/`2x`), trim & `4×1` quick-record widget |
| **PDF 4All** | `com.apps4all.pdf4all` | Native `PdfRenderer` reader, scan/images-to-PDF, merge, split, rotate, watermark & Android *"Open with"* |

#### Utilities (Accent: Teal)
| App | Package | Highlights |
| :--- | :--- | :--- |
| **Reproductor 4All** | `com.apps4all.reproductor4all` | **C++20 + Google Oboe** audiophile player: folders/subfolders, 5-band Biquad EQ, PCM visualizer, **Android Auto**, 2 widgets (`5×1` + `4×2`) |
| **Fotos Ligeras 4All** | `com.apps4all.fotosligeras4all` | Batch offline image compressor & resizer with quality presets and instant gallery save |
| **Lupa 4All** | `com.apps4all.lupa4all` | Digital magnifier with freeze-frame, LED flashlight & 2 widgets (`4×1` + `1×1` torch) |
| **QR 4All** | `com.apps4all.qr` | Camera & gallery QR scanner, custom QR generator, history & `4×1` scan/create widget |
| **Seguridad 4All** | `com.apps4all.seguridad4all` | Offline encrypted password vault (`AES-256-GCM`) & strong password generator |
| **ZIP 4All** | `com.apps4all.zip4all` | Compress/decompress `.zip` with optional AES password, SAF export & Android *"Open with"* |

#### Time & Math (Accent: Amber)
| App | Package | Highlights |
| :--- | :--- | :--- |
| **Azar 4All** | `com.apps4all.azar4all` | Dice, coin flip, roulette, team picker & interactive `4×1` coin/dice widget |
| **Cuentas 4All** | `com.apps4all.cuentas4all` | Bill splitter, tip calculator, discounts & everyday math |
| **Festivos 4All** | `com.apps4all.festivos` | Offline public holidays across **140+ countries** + 2 widgets (`4×1` countdown + `4×3` calendar) |
| **Medidas 4All** | `com.apps4all.medidas4all` | Offline unit converter across 10 categories |

---

### Wave 2 — 5 New Specialized Apps (`v1.0.0`)

| App | Category | Package | Highlights |
| :--- | :--- | :--- | :--- |
| **CV 4All** | Productivity | `com.apps4all.cv4all` | 6 ATS-friendly templates (100% ATS check), cover letters, PDF supporting-docs vault & 1-tap unified PDF merge |
| **Recetario 4All** | Productivity | `com.apps4all.recetario4all` | Multi-photo family recipes, quick utensils picker, M4A voice notes, keep-awake cooking mode + timer, 3 heirloom PDF book styles & Smart PDF/WhatsApp auto-paired import |
| **Ciclo 4All** | Utilities | `com.apps4all.ciclo4all` | Extreme-privacy period tracker: separate spotting, median irregular-cycle math, biometrics + `FLAG_SECURE`, clinical PDF, AES-256-GCM backup & ultra-discreet `2×2` widget |
| **Medicinas 4All** | Utilities | `com.apps4all.medicinas4all` | Multi-patient family meds, *"Start Now"* auto-scheduler, Senior Mode (`A+`), `12h/24h` clock, appointments/exams, medical PDF vault & **2 scrollable widgets (`4×2` + `5×3`)** |
| **Estudio 4All** | Utilities | `com.apps4all.estudio4all` | **OpenGL ES 2.0 GPU** photo studio: 92 split-tone filters, 13-tap YCbCr bilateral beauty mode, touch sliders, draggable/resizable/rotatable SVG stickers & text with 1:1 export, full Undo/Redo & zero watermarks |

---

## Architecture & Tech Stack

**Turborepo + pnpm** monorepo containing all 20 independent Expo/React Native Android apps, 3 shared packages (`@apps4all/ui-components`, `@apps4all/i18n`, `@apps4all/supabase-client`), and the static Astro 5 web portal (`apps/web`, 677 static routes deployed on Cloudflare Pages).

- **Mobile:** Expo SDK 57, React Native 0.86 (New Architecture / Bridgeless / Hermes), TypeScript, NativeWind v4, Zustand, `lucide-react-native`
- **Native Android:** C++20 + Google Oboe (`1.9.3`), OpenGL ES 2.0 GLSL, AndroidX `PathParser`, `PdfRenderer`, `AlarmManager`, `AppWidgetProvider` + `RemoteViewsService`, `MediaBrowserServiceCompat` (Android Auto), Android SAF
- **Security:** 20 dedicated RSA-4096 keystores (stored outside Git), published SHA-256 checksums in [`apps/web/public/versions.json`](apps/web/public/versions.json), and 20/20 Google Android Developer Verification registration.

---

## License

Licensed under the **PolyForm Noncommercial License 1.0.0**. Public for portfolio showcase and personal noncommercial use; commercial use or paid redistribution is strictly prohibited.
