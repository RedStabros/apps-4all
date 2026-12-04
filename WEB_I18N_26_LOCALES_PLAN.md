# Plan de Implementación — Portal Web 4All en 26 Idiomas (`apps4all.mauriciosg.com`)

> **Objetivo:** Llevar el **100% del contenido del portal web** (inicio, 20 fichas completas con manuales/permisos/FAQs, 15 widgets, aviso de instalación directa, feedback y páginas legales) a los **26 idiomas** del ecosistema 4All, maximizando el posicionamiento orgánico global **sin activar filtros anti-spam de Google**.

---

## 1. Prerrequisito Obligatorio y Por Qué (Orden Correcto de Ejecución)

### Regla de Oro: **Primero Off-Page SEO → Después Escalado de Idiomas por Tandas**

**Por qué NO se debe lanzar la traducción de los 26 idiomas de golpe antes de Off-Page SEO:**
1. **Protección contra *Scaled Content Abuse* / contenido duplicado:** Si un dominio nuevo sin autoridad suelta de un día para otro 500–600 páginas nuevas (o publica páginas en otro idioma con contenido aún en inglés y `canonical` propio), Google puede activar filtros anti-spam o dejar cientos de URLs atrapadas meses en *"Descubierta: actualmente sin indexar"*.
2. **Crawl Budget y autoridad de dominio:** Sin backlinks reales iniciales, Google rastrea lentamente el dominio. En cambio, una vez que `apps4all.mauriciosg.com` cuenta con backlinks de autoridad (GitHub, Obtainium, AlternativeTo, Reddit, XDA, directorios de privacidad) y tráfico real, cada tanda nueva de idiomas **se indexa en días y posiciona rápido** en sus Google locales (`google.com.br`, `google.co.in`, `google.de`, `google.jp`, `google.com.tr`, etc.).
3. **Protección actual ya activa:** Mientras un idioma no esté traducido al 100%, su `<link rel="canonical">` apunta a `/en/`, evitando cualquier penalización por contenido duplicado.

### Señales de Luz Verde para Iniciar este Plan (Semanas 2–4 de `OFF_PAGE_SEO_DISTRIBUTION_PLAN.md`)
- [ ] Dominio verificado en **Google Search Console** y `sitemap.xml` procesado sin errores.
- [ ] Páginas principales en `/es/` y `/en/` (Home + 20 fichas) indexadas y recibiendo impresiones reales.
- [ ] Al menos **5–10 backlinks reales** activos desde `OFF_PAGE_SEO_DISTRIBUTION_PLAN.md` (GitHub, Obtainium, AlternativeTo, Reddit, XDA, etc.).

---

## 2. Diagnóstico del Estado Actual (`apps/web`)

- **Rutas estáticas ya generadas por Astro 5:** `677` páginas en ~4 segundos (Cloudflare Pages soporta hasta 20,000 archivos gratis). Todos los 26 idiomas actuales son **LTR** (cero trabajo de CSS RTL requerido).
- **Cobertura actual:**
  - `es` y `en`: **100% completos**.
  - `pt`, `de`, `fr`, `it`, `hi`, `id` (6 prioritarios): ~40% (Home + `tagline`/`summary`/SEO en `appTranslations8.ts`, pero `features`, `manualSteps`, `permissions`, `widgets`, `FAQ` y `legal` siguen en inglés).
  - 18 idiomas restantes (`tr`, `pl`, `ru`, `zh-CN`, `zh-TW`, `ko`, `ja`, `vi`, `th`, `bn`, `fil`, `sw`, `ha`, `ms`, `uk`, `ta`, `te`, `mr`): solo Hero/Pilares del Home traducidos; el resto cae a inglés con `canonical` a `/en/`.

---

## 3. Plan de Implementación Paso a Paso (4 Fases)

### Fase 1 — Refactor Arquitectónico a JSON por Idioma *(Base obligatoria)*
**Por qué:** Hoy los textos están repartidos en 8 archivos `.astro` y 4 `.ts`. Sin centralizar en JSON, mantener 26 idiomas al agregar una app #21 sería propenso a errores.

- [ ] Crear estructura `apps/web/src/i18n/<lang>/` con 4 diccionarios limpios por idioma:
  1. `ui.json` — Home, navbar, footer, 15 widgets, aviso *"Fuentes desconocidas"*, feedback.
  2. `apps.json` — Las 20 apps: `name`, `tagline`, `summary`, `features`, `manualSteps`, `permissions`, `technicalSpecs`, `accountExplanation`.
  3. `seo.json` — `seoTitle`, `seoDescription` y `faqs` por app con keywords locales reales (no traducciones literales).
  4. `legal.json` — `privacy`, `terms`, `license` y resumen/pitch de `press`.
- [ ] Extraer `es` y `en` como archivos maestros de referencia.
- [ ] Crear script validador `scripts/check-web-i18n.mjs` (paridad exacta de claves, 0 strings vacíos, 0 variables rotas, UTF-8 sin BOM) integrado al flujo de build.
- [ ] Mantener una bandera `PUBLISHED_FULL_LOCALES` en `apps/web/src/i18n/config.ts` que controle qué idiomas tienen **auto-canonical** y entran en `sitemap.xml` (empezando por `['es', 'en']`).

---

### Fase 2 — Ola 1 de Idiomas: Completar los 6 Prioritarios *(Mayor ROI inmediato)*
**Idiomas:** `pt` (Brasil/Portugal), `de` (Alemania/Austria/Suiza), `fr` (Francia/Canadá/África), `it` (Italia), `hi` (India), `id` (Indonesia).

**Por qué primero estos 6:** Ya tienen ~40% avanzado y junto con `es`/`en` cubren **>75% del tráfico Android global objetivo** con alta tasa de descarga directa de APKs.

- [ ] Completar 100% de `ui.json`, `apps.json`, `seo.json` y `legal.json` para los 6 idiomas.
- [ ] Verificar con `check-web-i18n.mjs` (`0` claves faltantes, `0` mezcla de inglés).
- [ ] Agregar los 6 idiomas a `PUBLISHED_FULL_LOCALES` (activando su `canonical` propio, `hreflang` bidireccional y presencia en `sitemap.xml`).
- [ ] Compilar, desplegar y monitorear **2–3 semanas en Google Search Console** confirmando indexación limpia sin alertas de cobertura.

---

### Fase 3 — Olas 2 a 5: Los 18 Idiomas Restantes en Tandas Seguras *(4–6 idiomas por tanda)*
**Por qué en tandas:** Mantiene un ritmo de crecimiento orgánico natural ante Googlebot y permite validar calidad e indexación entre cada lote.

- **Tanda A — Europa (`tr`, `pl`, `ru`, `uk`):**
  - [ ] Traducir y validar `ui.json`, `apps.json`, `seo.json`, `legal.json`.
  - [ ] Activar en `PUBLISHED_FULL_LOCALES` + desplegar + verificar indexación (2 semanas).
- **Tanda B — Asia Oriental (`zh-CN`, `zh-TW`, `ja`, `ko`):**
  - [ ] Traducir y validar (cuidando longitudes de títulos SEO en CJK).
  - [ ] Activar en `PUBLISHED_FULL_LOCALES` + desplegar + verificar indexación (2 semanas).
- **Tanda C — Sudeste Asiático (`vi`, `th`, `fil`, `ms`):**
  - [ ] Traducir y validar (mercados Android muy fuertes para utilidades offline).
  - [ ] Activar en `PUBLISHED_FULL_LOCALES` + desplegar + verificar indexación (2 semanas).
- **Tanda D — Sur de Asia y África (`bn`, `ta`, `te`, `mr`, `sw`, `ha`):**
  - [ ] Traducir y validar.
  - [ ] Activar en `PUBLISHED_FULL_LOCALES` + desplegar + verificar indexación.

> **Nota práctica para `press.astro`:** Traducir cabecera, pitch y ficha rápida en los 26 idiomas; mantener la cláusula editorial y enlaces técnicos alineados con `en`/`es` (idiomas estándar de prensa internacional).

---

### Fase 4 — Cierre, Auditoría SEO Global y Mantenimiento
- [ ] Confirmar que los **26 idiomas** son auto-canónicos con `hreflang` bidireccional (`26` locales + `x-default` apuntando a `/en/`).
- [ ] Reenviar `https://apps4all.mauriciosg.com/sitemap.xml` en Google Search Console.
- [ ] Revisar mensualmente en Search Console los países con más impresiones y crear guías cortas locales para las consultas en posición 8–20.
- [ ] Regla permanente: al lanzar futuras apps (ej. Ola 3), ejecutar `check-web-i18n.mjs` antes de cada despliegue para garantizar paridad en los 26 idiomas desde el día 1.
