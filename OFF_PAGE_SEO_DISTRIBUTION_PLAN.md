# Plan de Trabajo — Off-Page SEO y Distribución Multi-Tienda (`v1.0.4+`)

Plan operativo paso a paso ($0/mes en infraestructura) para posicionar **`apps4all.mauriciosg.com`** en el Top 3 de búsquedas de alta intención (*"app fotos a pdf gratis sin anuncios"*, *"reproductor mp3 offline sin anuncios android auto"*, etc.) y fortalecer **`mauriciosg.com`**.

---

## Fase 0 — Pre-requisitos técnicos (Día 0, junto al lanzamiento de `v1.0.4`)

- [x] **Probar y validar las APKs `v1.0.4`** en dispositivo real (galería en `fotos-ligeras-4all`, `qr-4all`, `lupa-4all`; pinch-to-zoom en `pdf-4all`; ícono Teal y Android Auto en `reproductor-4all`).
- [x] **Publicar GitHub Release `v1.0.4`** con las 15 APKs firmadas + `SHA256SUMS.txt` + actualizar `versions.json`.
- [x] **Desplegar ambas webs en simultáneo (`git push`):**
  - `https://mauriciosg.com` (`Profile`)
  - `https://apps4all.mauriciosg.com` (`Apps_4all/apps/web`)
- [x] **Activar `/api/feedback` en Cloudflare Pages (`apps-4all`):**
  1. GitHub → *Settings → Developer settings → Fine-grained personal access tokens* → crear token solo para `RedStabros/apps-4all` con permiso **`Issues: Read and write`**.
  2. Cloudflare Pages → `apps-4all` → *Settings → Environment variables (Production)* → guardar secret **`GITHUB_FEEDBACK_TOKEN`**.
- [x] **Verificar correo `contact@mauriciosg.com` (Zoho + Cloudflare DNS):**
  - Confirmar registros **MX, SPF, DKIM y DMARC** activos y probar envío/recepción hacia Gmail para evitar spam.
- [x] **Registrar las 5 nuevas llaves de firma (SHA-256) de la Ola 2 en la consola de Android Developer / Google (`https://developer.android.com/developer-verification` y Google Play Console):**
  - `com.apps4all.cv4all` (`cv-4all`) → `D1:3D:F8:93:5C:9D:F6:44:32:2A:02:DD:02:BF:26:12:FB:D0:B4:E3:FA:48:11:35:72:F9:2D:BA:B7:94:9D:08`
  - `com.apps4all.recetario4all` (`recetario-4all`) → `06:43:F4:83:7E:24:13:E9:E5:FC:AD:75:70:E2:A1:B6:DD:C6:45:E2:63:51:B1:D6:DF:54:22:F1:55:B9:A7:5E`
  - `com.apps4all.ciclo4all` (`ciclo-4all`) → `6A:38:B4:AD:00:75:6C:45:31:90:2C:F5:A4:35:A8:82:64:1D:E3:1C:59:77:7B:28:B8:50:1E:08:B3:25:D7:FC`
  - `com.apps4all.medicinas4all` (`medicinas-4all`) → `FD:37:6A:AA:E0:5A:6B:04:6C:40:B4:09:AF:B1:34:29:47:EC:58:B1:76:5C:DA:40:44:C9:7D:4F:97:80:5D:77`
  - `com.apps4all.estudio4all` (`estudio-4all`) → `1A:70:31:DA:CD:40:31:F5:95:05:F2:8B:86:4E:F5:CA:E6:0A:3C:58:10:22:08:5E:9A:99:16:5F:66:0F:4B:3F`
  - *(Respaldo seguro de los 5 nuevos `.keystore` + `.env.signing` de `D:\APP_development\4All_Keystores_PRIVADO\` en USB cifrada + gestor de contraseñas).*

---

## Fase 1 — Indexación y Redirecciones 301 (Día 1 — 20 min)

- [x] **Google Search Console (`https://search.google.com/search-console`):**
  - Añadir propiedad de **Dominio**: `mauriciosg.com` (1 registro TXT en Cloudflare DNS cubre tanto `mauriciosg.com` como `apps4all.mauriciosg.com`).
  - Enviar sitemaps:
    - `https://mauriciosg.com/sitemap.xml`
    - `https://apps4all.mauriciosg.com/sitemap.xml`
  - Usar **Inspección de URL → Solicitar indexación** en las 6 páginas prioritarias:
    1. `https://mauriciosg.com/`
    2. `https://apps4all.mauriciosg.com/es/`
    3. `https://apps4all.mauriciosg.com/es/apps/pdf-4all/`
    4. `https://apps4all.mauriciosg.com/es/apps/reproductor-4all/`
    5. `https://apps4all.mauriciosg.com/es/apps/qr-4all/`
    6. `https://apps4all.mauriciosg.com/es/apps/fotos-ligeras-4all/`
- [x] **Bing Webmaster Tools (`https://www.bing.com/webmasters`):**
  - Importar desde Google Search Console en 1 clic (indexa Bing, DuckDuckGo, Yahoo y ChatGPT Search / Copilot).
- [x] **Redirecciones 301 desde `*.pages.dev` (Cloudflare → Bulk Redirects):**
  - `apps-4all.pages.dev/*` → `https://apps4all.mauriciosg.com/$1` (`301`)
  - `mauricio-portfolio-z11.pages.dev/*` → `https://mauriciosg.com/$1` (`301`)

---

## Fase 2 — Distribución Oficial: Canales Elegidos y Descartados (Semana 1)

### Canales Oficiales Elegidos ($0 · Firma RSA-4096 intacta)

1. **GitHub Releases + Obtainium (Canal principal y actualizaciones directas):**
   - [x] Los 20 APKs firmados se publican en GitHub Releases y se enlazan desde `https://apps4all.mauriciosg.com`.
   - Con **Obtainium**, los usuarios reciben actualizaciones directas desde la fuente sin intermediarios, sin tiendas con anuncios y sin alterar tu firma criptográfica.
2. **Uptodown (`https://developers.uptodown.com/`) — Capa 2:**
   - [ ] Registrarse gratis como desarrollador individual (**$0**, sin comisiones, no obliga a integrar SDKs propios, respeta tus APKs firmados y aporta descubrimiento orgánico global en 17 idiomas + backlink `DR 90+`).
   - [ ] Reclamar/crear ficha de **Para Todos (4All) / Mauricio Saldarriaga** con enlace a `https://apps4all.mauriciosg.com/` y contacto `contact@mauriciosg.com`.
   - [ ] Subir primero las **5 apps gancho** (`pdf-4all`, `reproductor-4all`, `qr-4all`, `fotos-ligeras-4all`, `zip-4all`) y luego el resto hasta completar las 20.
3. **Huawei AppGallery (`https://developer.huawei.com/consumer/en/`) — Capa 2:**
   - [x] Crear cuenta como desarrollador individual (**$0**, cédula/pasaporte + documento bancario), no altera la firma de tus APKs y cubre dispositivos Huawei sin Google Play.
   - [ ] Configurar perfil apuntando a `https://apps4all.mauriciosg.com/` y `contact@mauriciosg.com`.
   - [ ] Subir primero las 5 apps gancho y luego las 20 (al ser 100% offline y sin GMS, corren nativamente en Huawei sin cambios).

### Canales Descartados (y por qué)

- **F-Droid oficial:** Descartado porque exige licencias estrictamente open source aprobadas por la OSI/FSF y compila los binarios en sus propios servidores, lo cual choca con la licencia **PolyForm Noncommercial 1.0.0** y el control sobre tus builds. *(Alternativa futura compatible: montar un repositorio F-Droid propio en un subdominio de `mauriciosg.com`).*
- **Amazon Appstore:** Descartado porque requiere cuenta de empresa/entidad comercial y re-firma o modifica los binarios, rompiendo la integridad de tu keystore RSA-4096 original.

---

## Fase 3 — Directorios y Backlinks de Autoridad a `$0` (Semana 1–2)

### 3.1 GitHub SEO (`RedStabros/apps-4all` — `DR 96`)
- [ ] Editar *About* del repositorio:
  - **Website:** `https://apps4all.mauriciosg.com`
  - **Topics:** `android`, `offline-first`, `privacy`, `no-ads`, `pdf-converter`, `music-player`, `android-auto`, `react-native`, `kotlin-widgets`, `qr-scanner`, `zip-extractor`

### 3.2 AlternativeTo.net (`https://alternativeto.net/` — `DR 80+`)
- [ ] Registrar las apps estrella como alternativas **gratis, sin anuncios y 100% offline**, apuntando cada ficha a `https://apps4all.mauriciosg.com/en/apps/<slug>/`:

| App 4All | Listar como alternativa a | Etiquetas clave |
|---|---|---|
| **PDF 4All** | CamScanner, Adobe Scan, iLovePDF | Free, No Ads, Offline, Android, Privacy-focused |
| **Music Player 4All** | Poweramp, Musicolet, VLC | Free, No Ads, Offline, Android Auto, Equalizer |
| **QR 4All** | QR & Barcode Scanner, Kaspersky QR | Free, No Ads, Offline, Wi-Fi QR |
| **Lite Photos 4All** | Lit Photo, Photo Compress 2.0 | Free, No Ads, Offline, EXIF Remover |
| **ZIP 4All** | RAR, ZArchiver | Free, No Ads, Offline, AES-256 |
| **Vault 4All** | KeePassDX, Bitwarden | Free, No Ads, 100% Offline, Local-First |

### 3.3 Distribución Orgánica (Semana 2–3)
- [ ] **Reddit** (1 post técnico honesto, sin tono comercial):
  - Comunidades: `r/androidapps`, `r/privacy`, `r/degoogle` (EN) y `r/Colombia` / `r/programacion` (ES).
  - Ángulo ganador: *"Construí 15 apps Android con `android.permission.INTERNET` bloqueado en el manifiesto — gratis, sin anuncios y 100% offline (incluye motor C++ Oboe + Android Auto + 12 widgets Kotlin)"*.
- [ ] **Product Hunt (`https://www.producthunt.com/`):**
  - Lanzar **Para Todos (4All)** como ecosistema completo (backlink `DR 90+` + tráfico global).
- [ ] **Dev.to / Hashnode + LinkedIn:**
  - Artículo técnico: *"Cómo construí 15 apps Android 100% offline + motor audiófilo C++ (Google Oboe) + portal de 547 páginas a $0/mes"*, enlazando a `apps4all.mauriciosg.com` y `mauriciosg.com`.

---

## Fase 4 — Capa 3: Google Play Store + ASO (cuando decidas publicar `.aab`)

> En búsquedas móviles (*"app fotos a pdf gratis sin anuncios"*), Google Play aparece encima de las webs y elimina el aviso de Play Protect.

### Títulos ASO recomendados (máx. 30 caracteres) + Descripción corta (máx. 80 caracteres)

| App | Título Play Store (ES) | Descripción corta (ES) |
|---|---|---|
| `pdf-4all` | `PDF 4All: Fotos a PDF Offline` | Convierte fotos a PDF, une, firma y lee PDFs gratis, sin anuncios ni internet. |
| `reproductor-4all` | `Reproductor 4All: MP3 Offline` | Música local sin anuncios: C++ Oboe, EQ 5 bandas, carpetas, .lrc y Android Auto. |
| `qr-4all` | `QR 4All: Escáner Wi-Fi Offline` | Escanea y crea códigos QR gratis sin anuncios: Wi-Fi, logos y exportación PNG. |
| `fotos-ligeras-4all` | `Fotos Ligeras: Comprimir EXIF` | Reduce peso de fotos hasta 80% gratis, sin anuncios y limpiando GPS/EXIF. |
| `zip-4all` | `ZIP 4All: Abrir ZIP Offline` | Descomprime y crea archivos ZIP con contraseña AES-256 gratis y sin anuncios. |
| `docs-4all` | `Docs 4All: Visor Word y Excel` | Abre DOCX, XLSX, CSV y Markdown sin internet, gratis y sin anuncios. |
| `apuntes-4all` | `Apuntes 4All: Notas con Clave` | Bloc de notas rápido offline con bóveda biométrica, Markdown y widget nativo. |
| `seguridad-4all` | `Seguridad 4All: Claves Offline` | Gestor de contraseñas sin internet ni nube con cifrado Android KeyStore. |
| `notas-voz-4all` | `Notas de Voz 4All: Grabadora` | Grabadora de voz gratis sin anuncios con control de velocidad y widget rápido. |
| `lupa-4all` | `Lupa 4All: Lupa con Linterna` | Lupa digital con linterna, congelar imagen y filtros de alto contraste offline. |
| `enfoque-4all` | `Enfoque 4All: Pomodoro Offline` | Temporizador Pomodoro gratis sin anuncios con sonidos ambientales offline. |
| `cuentas-4all` | `Cuentas 4All: Calc y Propinas` | Calculadora científica, divisor de cuentas y propinas gratis y sin anuncios. |
| `medidas-4all` | `Medidas 4All: Conversor` | Conversor de unidades instantáneo 100% offline, gratis y sin anuncios. |
| `azar-4all` | `Azar 4All: Ruleta y Sorteos` | Ruleta personalizable, sorteos, dados RPG y creador de equipos sin anuncios. |
| `festivos-4all` | `Festivos 4All: Días Feriados` | Calendario de festivos offline con cuenta regresiva y widget nativo. |
| `cv-4all` | `CV 4All: Hoja de Vida ATS PDF` | Crea tu currículum ATS en 6 plantillas, carta y une soportes en 1 PDF offline. |
| `recetario-4all` | `Recetario 4All: Libro Cocina` | Guarda recetas familiares con fotos, voz M4A, modo cocina y libros PDF offline. |
| `ciclo-4all` | `Ciclo 4All: Calendario Privado` | Control menstrual 100% offline, sin nube, biometría, FLAG_SECURE y widget 2×2. |
| `medicinas-4all` | `Medicinas 4All: Alarma Dosis` | Recordatorio familiar de medicinas, Modo Mayor, 12h/24h y 2 widgets scrolleables. |
| `estudio-4all` | `Estudio 4All: Editor Fotos GPU` | 92 filtros GPU, Modo Belleza bilateral, stickers girables y 0 marcas de agua. |

---

## Fase 5 — Medición e Iteración (Semana 4 en adelante)

- [ ] Revisar **Google Search Console → Rendimiento** cada 2 semanas.
- [ ] Identificar consultas con impresiones en **posición 8–20** (ej. *"pasar fotos a pdf sin marca de agua android"*).
- [ ] Crear **1 guía estática en `apps/web/src/pages/[lang]/guias/`** por cada consulta ganadora enlazando directo al APK de la app para empujarla al Top 3.

