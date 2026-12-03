# Roadmap `v1.0.5` — Para Todos (4All)

Mejoras planificadas tras el cierre y lanzamiento estable de **`v1.0.4`**.

---

## 1. `reproductor-4all` — Audio Pro & Letras Avanzadas
- **Sincronizador de letras `.lrc` (`−0.5s` / `+0.5s`):**
  - Controles rápidos en `LyricsModal.tsx` para adelantar o atrasar todos los timestamps de una letra `.lrc` en pasos de `±0.5s` (o `±0.25s`) en tiempo real mientras suena la canción.
  - Guardar el ajuste como etiqueta estándar `[offset:ms]` en `AsyncStorage` (y opcionalmente re-exportar el `.lrc` corregido).
- **Crossfade Real DJ de 2 canales en C++ (`AudioEngine.cpp`):**
  - Instanciar un segundo `AMediaDecoder mNextDecoder` + ring buffer temporal (~1.5 MB RAM, ~4–8 KB en `.so`).
  - Pre-abrir la siguiente pista en hilo IO `N` segundos antes del final (`3s` / `5s`), aplicar resampler lineal si difieren de sample rate (`44.1 kHz` ↔ `48 kHz`), sumar muestras PCM con curva *equal-power* (`A * cos(t) + B * sin(t)`) y hacer swap de decodificador + notificación a UI/Android Auto/Widget sin reiniciar la pista B desde `0:00`.
- **Lectura de letras incrustadas (ID3 `USLT` / Vorbis `LYRICS`):**
  - Extraer letras ya embebidas dentro de archivos `.mp3` y `.flac` directamente desde el `FileDescriptor` sin requerir archivo `.lrc` externo.

---

## 2. Web Portal (`apps4all.mauriciosg.com`) — SEO Fase 2 (basado en datos de Search Console)
- **Guías Long-Tail en `/es/guias/` y `/en/guides/`:**
  - Tras 30 días de datos en Google Search Console, crear guías dedicadas para las consultas en posición 8–20 (ej. *"Cómo pasar fotos a PDF gratis sin anuncios en Android"*, *"Cómo comprimir fotos sin subirlas a internet"*).
- **Expansión selectiva de idiomas completos:**
  - Desbloquear traducción completa de fichas en idiomas secundarios (ej. `tr`, `pl`, `ja`, `vi`) conforme muestren impresiones reales en Search Console.

---

## 3. Ecosistema Futuro (Post-`v1.0.5`)
- **4All Desktop Suite (PC — Windows / macOS / Linux con Tauri v2):**
  - Evaluar paquete de escritorio liviano (~10–12 MB, 100% offline, distribución vía GitHub Releases + `winget`, usando únicamente librerías MIT/Apache 2.0/BSD compatibles con PolyForm Noncommercial).
  - **Visor + Editor de PDF (las 8 herramientas de `PDF 4All` + firmas/notas):** Complejidad Baja–Media (1–2 semanas en Tauri v2). Reutiliza casi todo el código actual (`pdf-lib` + `pdf.js` para render ultrarrápido en escritorio). Muy alcanzable y con alta demanda en Windows.
  - **Visor de `.docx` / `.xlsx` / `.pptx` + conversión a PDF (`Docs 4All` PC):** Complejidad Baja–Media (1 semana). Estándares abiertos (`ISO 32000` y `ISO/IEC 29500`, 100% legal usando fuentes libres y sin marcas registradas de terceros).
  - **Alcance realista de edición:** Evitar clonar todo Office (complejidad muy alta: meses/años); enfocarse en un **Visor Universal + Editor ligero** (notas, Markdown, CSV, tablas simples y conversión directa a PDF).
- **Google Play Store (`.aab`) + Capa 2 (`Uptodown` + `Huawei AppGallery`):**
  - Seguir el checklist en `OFF_PAGE_SEO_DISTRIBUTION_PLAN.md`.

