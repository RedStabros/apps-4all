# Plan Maestro y Blueprint Técnico — Tanda 2 (Apps 16–20) + Video 4All (#21)

> **Propósito:** Conservar 100% intacta toda la investigación de mercado, requisitos funcionales, arquitectura técnica, decisiones de rendimiento (gama baja/media), reglas de copyright (`PolyForm Noncommercial 1.0.0`) y preparación **RTL-Ready** para las 5 nuevas apps del monorepo `Apps_4all` (y su puente con `video-4all` #21).

---

## 0. Reglas Transversales Obligatorias (Aplica a las 5 Apps)

1. **Versionado Independiente:** Cada nueva app inicia en **`v1.0.0` (`versionCode: 1`)**. **NO tocar** ninguna de las 15 apps existentes en `apps/` para evitar recompilarlas.
2. **Estándar "RTL-Ready by Construction" (Preparado para Fase 3: Árabe, Urdu, Persa, Hebreo):**
   - **NativeWind v4:** Usar SIEMPRE propiedades lógicas: `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`, `border-s-`, `border-e-`. Evitar `ml-`, `mr-`, `pl-`, `pr-`, `text-left`, `text-right` salvo en elementos físicamente fijos (teclados numéricos, teléfonos).
   - **Plantillas HTML/PDF (`expo-print`):** Siempre incluir `<html lang="${lang}" dir="${isRTL ? 'rtl' : 'ltr'}">`, CSS lógico (`margin-inline-start`, `padding-inline-end`, `text-align: start`, `border-inline-start`) y envolver teléfonos (`+57...`), emails, URLs y dosis (`500 mg`) en `<bdi>...</bdi>`.
   - **No activar `ar` todavía** en `SettingsModal4All` ni `I18nManager.forceRTL` hasta el hito dedicado **Fase 3 RTL**.
3. **Stack Base Idéntico al Monorepo:** Expo SDK 57 / React Native 0.86 (New Architecture / Bridgeless), NativeWind v4, `lucide-react-native`, `@apps4all/i18n` (26 idiomas, 0 texto quemado), `@apps4all/ui-components` (`SettingsModal4All`, `LegalModal4All`).
4. **Cero Trampas de Hoisting:** Todo módulo nativo de Expo importado en `apps/<slug>/src/` DEBE figurar explícitamente en `apps/<slug>/package.json`.
5. **Privacidad & Offline-First:** 0 permisos de red, 0 SDKs de terceros, 0 cuentas obligatorias, 0 marcas de agua, 100% PolyForm Noncommercial 1.0.0.
6. **Iconos Temporales:** Usar iconos genéricos/reutilizados de la misma categoría (Azul para Productividad, Teal para Utilidades) en `assets/` mientras Mauricio finaliza los 5 iconos definitivos `1024×1024` sobre `#09090b`.

---

## Orden de Ejecución (De Más Sencilla a Más Compleja)

| Orden | Slug | Nombre (ES / EN) | Categoría / Acento | Complejidad | Rama Git |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | `cv-4all` | CV 4All / Resume 4All | Productividad · Azul `#2563EB`/`#60A5FA` | Baja–Media | `feat/wave2-cv-4all` |
| **2** | `recetario-4all` | Recetario 4All / Cookbook 4All | Productividad · Azul `#2563EB`/`#60A5FA` | Media | `feat/wave2-recetario-4all` |
| **3** | `ciclo-4all` | Ciclo 4All / Cycle 4All | Utilidades · Teal `#0F766E`/`#2DD4BF` | Media–Alta | `feat/wave2-ciclo-4all` |
| **4** | `medicinas-4all` | Medicinas 4All / Meds 4All | Utilidades · Teal `#0F766E`/`#2DD4BF` | Alta | `feat/wave2-medicinas-4all` |
| **5** | `estudio-4all` | Estudio 4All / Photo Studio 4All | Utilidades · Teal `#0F766E`/`#2DD4BF` | Muy Alta (GPU) | `feat/wave2-estudio-4all` |

---

## 1. `cv-4all` (CV 4All / Resume 4All) — App #16
- **Package Android:** `com.apps4all.cv4all`
- **Hueco de Mercado:** Apps y webs de CV dejan llenar todo 40 minutos y bloquean la descarga PDF con suscripciones de $15/mes o marcas de agua.
- **Arquitectura ATS-First (Workday, Greenhouse, Lever, Taleo):**
  - **PDF vectorial 100% seleccionable con enlaces clickeables reales:** Generado localmente con `expo-print` (HTML semántico `<h1>`, `<h2>`, `<p>`, `<ul>`, `<a href="...">`, `mailto:`, `tel:`).
  - **Reglas ATS estrictas en plantillas "100% ATS Verificado":** 1 sola columna estricta, sin tablas invisibles ni cajas flotantes, sin barras de estrellas/porcentajes en habilidades, sin iconos gráficos junto al contacto (usa etiquetas limpias `Email:`, `Tel:`, `LinkedIn:`), datos de contacto en el cuerpo (nunca en `@page`), encabezados estándar (*Perfil / Summary, Experiencia / Experience, Educación / Education, Habilidades / Skills, Proyectos / Projects, Certificaciones / Certifications*), fechas consistentes (`MM/AAAA`).
  - **6 Plantillas 100% Editables:**
    - **3 ATS-Puro:** *Harvard Clásico*, *Tech Minimalista*, *Ejecutivo*.
    - **3 Visuales Modernas** (etiquetadas como visuales, con color de acento editable y foto opcional para envíos directos por WhatsApp/correo): *Moderno Bicolor*, *Editorial Limpio*, *Creativo Lateral*.
  - **Funciones Clave:** Múltiples CVs (ej. ES y EN, duplicar CV), reordenar y renombrar secciones, **Vista Previa de Texto Plano ATS** (muestra exactamente cómo leerá el robot el CV antes de exportar), exportar/compartir PDF (`expo-sharing`), respaldo/restauración JSON local.
- **Dependencias:** `expo-print`, `expo-sharing`, `expo-file-system`, `expo-image-picker`, `@react-native-async-storage/async-storage`, `zustand` (todas MIT).

---

## 2. `recetario-4all` (Recetario 4All / Cookbook 4All) — App #17
- **Package Android:** `com.apps4all.recetario4all`
- **Diferenciador Real (vs EnRecipes / Broccoli):** No es solo un organizador, sino un **Creador Editorial de Libros de Recetas Familiares en PDF**.
- **Funciones Clave:**
  - Guardar recetas 100% offline: foto local, categoría (Entradas, Platos Fuertes, Postres, Bebidas, Panadería, Otros), porciones, tiempo de prep/cocción, dificultad, ingredientes estructurados (cantidad + unidad + nombre), pasos numerados y notas familiares.
  - **Escalador automático de porciones** (ej. de 2 a 6 personas en 1 toque, recalculando fracciones/cantidades limpiamente).
  - **Modo Cocina:** Pantalla siempre encendida (`expo-keep-awake`), fuente grande, checklist de ingredientes/pasos y **temporizadores rápidos integrados**.
  - **Exportar Receta Individual en PDF** o texto limpio para WhatsApp.
  - **Generador de Libro Completo en PDF (20, 50 o 100+ recetas):** Selección de recetas, **portada personalizada** (título, subtítulo, dedicatoria, foto de portada, paleta de color y estilo tipográfico), **índice automático por categorías** y exportación PDF editorial lista para imprimir o regalar.
  - **Seguridad de Memoria (Anti-OOM):** Redimensionar y comprimir automáticamente las fotos locales (máx. `800 px`, JPG calidad `0.78`) vía `expo-image-manipulator` antes de embeber en `expo-print`.
  - Respaldo/restauración JSON local.

---

## 3. `ciclo-4all` (Ciclo 4All / Cycle 4All) — App #18
- **Package Android:** `com.apps4all.ciclo4all`
- **Investigación de Mercado (Hueco Real):**
  - *Flo* y *Clue* tienen reporte PDF médico pero exigen cuentas en la nube, bloquean estadísticas con suscripciones caras y saturan con foros, artículos, chatbots IA y banners de embarazo.
  - *Drip* y *Euki* son privadas/offline pero no generan reporte PDF clínico ni respaldo cifrado sencillo.
- **Propuesta Única:** 100% offline + **cifrado AES-256-GCM (PBKDF2 120k)** + registro de **1 toque** + soporte real para **ciclos irregulares** + **Reporte PDF Clínico para el Ginecólogo** 100% gratis (`expo-print`).
- **Alcance MVP (4 Pantallas Limpias):**
  1. **Hoy:** Estado actual (día del ciclo + próxima fecha estimada o rango), botón principal de **1 toque** (*"Hoy empezó"* / *"Hoy terminó"*), intensidad de flujo (4 niveles) y chips rápidos de síntomas (Dolor, Ánimo, Energía/Sueño, Piel/Digestión + nota breve). Categorías ocultables al gusto.
  2. **Calendario:** Vista mensual limpia con días históricos, proyección del próximo periodo y **ventana fértil 100% opcional y ocultable** (nunca forzar modo embarazo).
  3. **Historial y Médico:** Lista de ciclos con **rango real para ciclos irregulares** (ej. 27–33 días), opción de **excluir un ciclo atípico** para no distorsionar el promedio + botón **"Exportar Reporte PDF para Médico"** (últimos 6–12 ciclos en formato clínico limpio).
  4. **Ajustes y Privacidad:** Bloqueo biométrico/PIN (`expo-local-authentication`), `android:allowBackup="false"`, `FLAG_SECURE` opcional anti-capturas, **notificación local discreta** con texto neutro configurable (*"Recordatorio de calendario"*), **respaldo cifrado JSON portátil** (reutilizando `@noble/ciphers` + `@noble/hashes` de `seguridad-4all`) y **borrado total de emergencia** en 1 acción.
- **Qué NO incluir nunca:** Cuestionarios largos obligatorios al abrir, cuentas, anuncios, horóscopos, foros, chatbots IA ni banners forzando embarazo.

---

## 4. `medicinas-4all` (Medicinas 4All / Meds 4All) — App #19
- **Package Android:** `com.apps4all.medicinas4all`
- **Localización (`withLocalizedAppName.js`):** `es: "Medicinas 4All"`, `en: "Meds 4All"`, `pt: "Remédios 4All"`, `fr: "Médicaments 4All"`, `it: "Medicine 4All"`, `de: "Medizin 4All"`.
- **Investigación de Mercado (Hueco Real):**
  - *Medisafe* limitó su plan gratis a solo 2 medicamentos y tiene UI saturada con letras pequeñas difíciles para adultos mayores.
  - *MyTherapy* es pesada y recopila datos médicos con cuenta obligatoria.
  - *MedTimer* es privada pero técnica y sin ficha PDF médica ni modo familiar/adulto mayor sencillo.
- **Funciones Clave (100% Offline y Cifrado):**
  - **Modo Adulto Mayor (Senior Mode):** Toggle dedicado con letra extra grande, alto contraste y pantalla de toma con solo **2 botones gigantes**: `TOMADA` y `POSPONER 15 MIN` (cero fricción).
  - **Alarmas locales confiables (Android 13–16 / `targetSdk 36`):** Notificaciones locales de alta prioridad con canal dedicado (`IMPORTANCE_MAX`), soporte `SCHEDULE_EXACT_ALARM` / guía clara en ajustes para desactivar optimización de batería (*Doze Mode*) y que nunca se retrase una toma.
  - **Horarios flexibles reales:** Cada X horas (ej. antibiótico cada 8h), días específicos de la semana, días alternos y tomas **"Según necesidad" (PRN)**.
  - **Multi-perfil familiar ilimitado y gratis:** Perfil propio + padres, abuelos o hijos en el mismo celular.
  - **Control de stock + Ficha PDF Médica (`expo-print`):** Aviso cuando quedan pocas pastillas/dosis + exportación en 1 toque de lista completa de medicamentos, dosis, horarios, médico y alergias para llevar a urgencias o consulta.
  - **Privacidad:** Cifrado **AES-256-GCM** + `allowBackup: false` + respaldo cifrado portátil (PBKDF2 120k).

---

## 5. `estudio-4all` (Estudio 4All / Photo Studio 4All) — App #20 (+ Puente `video-4all` #21)
- **Package Android:** `com.apps4all.estudio4all`
- **Investigación de Mercado (VSCO, Lightroom, Tezza, Dazz Cam, Prequel, Foodie, Meitu, Snapseed, Instagram):**
  - **80 Filtros Profesionales 100% Offline (< 30 KB JSON, cero marcas registradas):**
    1. *Retrato & "Clean Girl"* (12)
    2. *Película Analógica 35mm / 90s* (14)
    3. *Cine & Atmósfera* (12)
    4. *Gastronomía & Café* (8)
    5. *Viajes, Playa & Paisaje* (10)
    6. *Blanco & Negro Editorial* (8)
    7. *Estético / Pastel & Y2K* (8)
    8. *Clásicos de 1 Toque* (8)
  - **Belleza Natural (Cero orejas/AR, cero efecto plástico):**
    - Suavizado selectivo de piel mediante **Separación de Frecuencias en GPU (9-tap + máscara de bordes)** que protege ojos, pestañas, cejas, labios y cabello.
    - Corrector puntual (*Quitar imperfección* estilo *Healing*).
    - Luz facial suave y tono uniforme.
  - **Ajustes Pro:** Exposición, Contraste, Luces, Sombras, Temperatura, Tinte, *Vibrance*, Saturación, Nitidez, Viñeta, Grano, *Fade* mate, Desenfoque retrato (radial/lineal).
  - **Stickers SVG Propios (< 150 KB):** 8 packs modernos (*Washi/Sellos*, *Destellos*, *Fechas Retro*, *Botánica*, *Garabatos Minimal*, *Viajes/Café*, *Etiquetas*, *Flechas*).
  - **Textos Stories/Editorial:** 12–15 fuentes **SIL OFL 1.1 / Apache 2.0**, pastilla, contorno, sombra, rotación/escala.
  - **Extras:** Marcos (Polaroid/35mm/Minimal), Recorte (`1:1`, `4:5`, `9:16`, `16:9`, `3:4`, libre), Pincel libre, Mosaico de privacidad, "Mis Recetas" (presets propios), Deshacer/Rehacer, *Antes/Después* al mantener pulsado.
- **Arquitectura GPU (Gama Baja/Media a 60 fps + Puente `Video 4All` #21):**
  - **Motor:** Módulo Nativo Kotlin + **OpenGL ES 2.0/3.0 (`GLSurfaceView` + FBO offscreen)** con **1 shader GLSL unificado (`precision mediump float`, sin ramas `if/else`, 9 lecturas bilineales por hardware)**.
  - **Por qué:** Evita el cuello de botella de 121 lecturas del *Bilateral Filter* clásico en GPUs Mali/Adreno económicas, suma **0 KB** de librerías pesadas (vs ~10 MB de Skia), previsualiza a máx. `1280 px` (< 6 MB VRAM) y exporta en resolución original vía `NativeGallerySaver` sin marca de agua.
  - **Reutilización directa en `Video 4All` (#21, repo separado):** El mismo JSON de 80 filtros y los mismos shaders GLSL se conectan directamente a **Jetpack Media3 Transformer (`BaseGlShaderProgram` / `GlEffect`, Apache 2.0)** sin FFmpeg GPL.
- **Copyright e IP:** Cero nombres comerciales registrados (*Kodak/Portra/Fuji/Polaroid/VSCO/Clarendon*), cero LUTs descargados, stickers SVG 100% propios, fuentes solo SIL OFL 1.1 / Apache 2.0.

