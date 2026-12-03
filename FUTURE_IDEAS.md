# Futuras Aplicaciones - Ecosistema Para Todos (4All)

Este documento maestro recopila ideas conceptuales, análisis de viabilidad técnica, cumplimiento de licencias y estrategias de implementación para futuras expansiones del ecosistema **4All**. 

---

## 1. Ciclo 4All / Cycle 4All (Seguimiento Menstrual Privado y Reporte Médico Offline)
* **Categoría Sugerida:** 🛠️ Utilidades (Acento Turquesa) — estética minimalista Zinc + Turquesa (adulta, sobria, sin exceso de rosa ni diseño infantilizado).
* **Nombre y Localización (Opción B):**
  - **Slug técnico:** `ciclo-4all` (`com.apps4all.ciclo4all`).
  - **Nombres visibles localizados:** `Ciclo 4All` (`es`, `pt`, `it`), `Cycle 4All` (`en`, `fr`), `Zyklus 4All` (`de`).
  - **Por qué es el nombre adecuado:** Es corto, neutro, discreto en la pantalla del teléfono (no grita "periodo/menstruación" si alguien mira el celular), fácil de recordar, coherente con la familia `4All` y con alto valor SEO orgánico (*"Cycle 4All — Private Offline Period Tracker"* / *"Ciclo 4All — Calendario Menstrual Offline"*).
* **El Hueco Real de Mercado (Investigación de Usuarias):**
  - *Flo* y *Clue* tienen buena interfaz y "Reporte PDF para el médico", pero exigen cuentas en la nube, bloquean estadísticas básicas tras suscripciones caras y saturan la app con artículos, foros, chatbots y banners de embarazo.
  - *Drip* y *Euki* ofrecen gran privacidad offline, pero **no generan reporte PDF médico**, tienen UX más manual y (en Euki) no ofrecen respaldo cifrado portátil al cambiar de celular.
  - **Propuesta de valor única de `Ciclo 4All`:** Privacidad total 100% offline + cifrado **AES-256-GCM** + respaldo cifrado portátil, **con** registro de 1 toque, soporte real para ciclos irregulares y **Reporte PDF clínico para el ginecólogo 100% gratis y local (`expo-print`)**.
* **Alcance MVP (4 Pantallas Simples — Sin Bloatware):**
  1. **Hoy:** Estado del ciclo actual (día del ciclo + próxima fecha estimada o rango) + botón principal de **1 toque** (*"Hoy empezó"* / *"Hoy terminó"*) + intensidad de flujo (4 niveles) + chips rápidos de síntomas esenciales (Dolor, Ánimo, Energía/Sueño, Piel/Digestión y nota breve). Categorías ocultables al gusto.
  2. **Calendario:** Vista mensual limpia con días históricos, proyección del próximo periodo y ventana fértil **opcional y ocultable** (nunca forzar contenido de embarazo/fertilidad).
  3. **Historial y Médico:** Lista de ciclos con **soporte para ciclos irregulares** (rango real ej. 27–33 días y opción de **excluir un ciclo atípico** para no dañar el promedio) + botón **"Exportar Reporte PDF para Médico"** (últimos 6–12 ciclos en PDF limpio listo para consulta).
  4. **Ajustes y Privacidad:** Bloqueo biométrico/PIN (`getEnrolledLevelAsync`), `android:allowBackup="false"`, `FLAG_SECURE` (opcional anti-capturas), **notificación local discreta** con texto neutro configurable (*"Recordatorio de calendario"*), **respaldo cifrado JSON** (PBKDF2 120k + AES-256-GCM reutilizando el motor de `seguridad-4all`) y **borrado total de emergencia** en 1 acción.
* **Qué NO incluir nunca:** Cuestionarios largos obligatorios al abrir, cuentas, anuncios, artículos/horóscopos, foros, chatbots IA ni banners forzando modo embarazo.
* **Licenciamiento e IP:** 100% código propio TypeScript + `@noble/ciphers` / `@noble/hashes` (MIT) + `expo-print` (MIT). Cumple 100% con **PolyForm Noncommercial 1.0.0**.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a subtle, abstract blooming lotus or crescent moon cycle inside a clean circular ring, drawn with clean lines using only Teal (#2DD4BF) and white. Modern, discreet mobile UI design, no text, no 3D effects, flat design."*

## 2. Hábitos 4All / Diario 4All (Rastreador y Diario)
* **Categoría Sugerida:** 💼 Productividad (Acento Azul).
* **Solución y Arquitectura Técnica:** Gestor visual (heatmap estilo GitHub) y diario íntimo. Uso de `expo-local-authentication` para proteger la entrada al diario (FaceID/Huella). La visualización se construye con `react-native-svg` (sin librerías de gráficos pesadas).
* **Licenciamiento:** Componentes de interfaz gráfica construidos sobre NativeWind. Libre de licencias virales.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a checkmark transitioning into a continuous infinity loop, drawn with clean, thick lines using only Blue (#60A5FA) and white. Corporate, modern mobile UI design, no text, flat design."*

## 3. Archivos 4All (Limpiador de Medios)
* **Categoría Sugerida:** 🛠️ Utilidades (Acento Turquesa).
* **Solución y Arquitectura Técnica:** Limitado a limpieza de galería para evadir el "Scoped Storage" estricto de Android/iOS. Usa intensivamente la API nativa de `expo-media-library` para buscar archivos duplicados por hash o tamaño (videos pesados).
* **Licenciamiento:** Al depender puramente de las APIs nativas de Expo, no se requieren librerías de terceros (riesgo nulo de licencias incompatibles).
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a glowing data disk or folder being swept by a minimal broom, drawn with clean lines using only Teal (#2DD4BF) and white. Corporate, modern mobile UI design, no text, flat design."*

## 4. Intervalos 4All (Temporizador HIIT y Rutinas)
* **Categoría Sugerida:** ⏱️ Tiempo y Cálculo (Acento Ámbar).
* **Solución y Arquitectura Técnica:** Uso de `expo-keep-awake` (obligatorio) para que la pantalla no se bloquee. Manejo de audio en segundo plano mediante `expo-audio` (nunca `expo-av`, incompatible con RN 0.86) para garantizar pitidos incluso si el teléfono está en silencio.
* **Licenciamiento:** Seguro. No requiere motores de audio complejos, solo reproducción de `.wav` o `.mp3` cortos locales.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a stopwatch merged with a subtle flame or interval bars, drawn with clean lines using only Amber (#FBBF24) and white. Corporate, modern mobile UI design, no text, flat design."*

## 5. Finanzas 4All (Presupuesto + Conversor de Divisas)
* **Categoría Sugerida:** 💼 Productividad (Acento Azul).
* **Solución y Arquitectura Técnica:** Un gestor manual (sin API bancarias). El módulo de divisas requiere un único `fetch` a una API gratuita (ej. ExchangeRate-API) cuando hay internet, cacheando el resultado en `AsyncStorage` para funcionamiento offline.
* **Licenciamiento:** Se debe elegir una API de divisas con licencia de uso gratuita y mencionar los créditos en la sección *Legal* de la app, sin afectar la licencia PolyForm del código.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a sleek, minimal wallet or a coin surrounded by orbiting currency symbols, drawn with clean lines using only Blue (#60A5FA) and white. Corporate, modern mobile UI design, no text, flat design."*

## 6. Calculadora 4All (Calculadora Cotidiana)
* **Categoría Sugerida:** ⏱️ Tiempo y Cálculo (Acento Ámbar).
* **Solución y Arquitectura Técnica:** Lógica matemática pura en JavaScript. Para evitar errores de coma flotante de JS (ej. `0.1 + 0.2`), se debe usar una librería ligera como `decimal.js` o `big.js`.
* **Licenciamiento:** `decimal.js` es licencia MIT, 100% compatible con el monorepositorio cerrado.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a classic calculator keypad with large plus and percentage symbols, drawn with clean, thick lines using only Amber (#FBBF24) and white. Corporate, modern mobile UI design, no text, flat design."*

## 7. Escáner 4All (Documentos)
* **Categoría Sugerida:** 💼 Productividad (Acento Azul).
* **Solución y Arquitectura Técnica:** Extraer y potenciar la lógica que usa `PDF 4All`. Depende de un escáner nativo que haga detección de bordes mediante visión por computadora (CoreImage en iOS / OpenCV ligero en Android). Generación de PDF local.
* **Licenciamiento:** Cuidado con `OpenCV` si se usan módulos avanzados, pero las licencias Apache 2.0 / BSD de las librerías estándar de escaneo de Expo son compatibles.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a glowing scanning laser sweeping over a paper document, drawn with clean lines using only Blue (#60A5FA) and white. Corporate, modern mobile UI design, no text, flat design."*

## 8. Recortes 4All (Editor Multimedia)
* **Categoría Sugerida:** 🛠️ Utilidades (Acento Turquesa).
* **Solución y Arquitectura Técnica:** Cortador simple (inicio/fin) de video y audio.
* **Licenciamiento (CRÍTICO):** ⚠️ **ESTRICTAMENTE PROHIBIDO USAR FFmpeg.** FFmpeg tiene licencias virales (GPL) que obligarían a abrir todo el código fuente de 4All y destruiría la licencia PolyForm Noncommercial. La implementación DEBE usar exclusivamente las librerías nativas del sistema (`MediaCodec` en Android, `AVFoundation` en iOS) mediante módulos Expo puenteados bajo licencia MIT (ej. `react-native-video-processing`).
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent modern scissors intersecting a strip of film or an audio wave, drawn with clean lines using only Teal (#2DD4BF) and white. Corporate, modern mobile UI design, no text, flat design."*

## 9. Sellos 4All (Marcas de Agua y Seguridad)
* **Categoría Sugerida:** 💼 Productividad (Acento Azul).
* **Solución y Arquitectura Técnica:** Herramienta para aplicar textos/imágenes sobre fotos. Requiere manipulación de Canvas 2D. Se puede implementar renderizando una vista React Native (foto + texto con opacidad) y usando `react-native-view-shot` para exportarla como imagen segura hacia la galería.
* **Licenciamiento:** Libre de riesgos. Todas las herramientas de renderizado son MIT.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a traditional rubber stamp merged with a security shield, drawn with clean, thick lines using only Blue (#60A5FA) and white. Corporate, modern mobile UI design, no text, flat design."*

## 10. Compras 4All (Lista Colaborativa)
* **Categoría Sugerida:** 💼 Productividad (Acento Azul).
* **Solución y Arquitectura Técnica:** Lista de supermercado local con base de datos autocompletable. La colaboración se logra usando `@apps4all/supabase-client` con suscripciones en tiempo real (WebSockets). Si no hay cuenta, funciona localmente.
* **Licenciamiento:** Supabase Client (MIT). Todo correcto.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a sleek shopping basket or cart containing a checkmark, drawn with clean lines using only Blue (#60A5FA) and white. Corporate, modern mobile UI design, no text, flat design."*

## 11. Inventario 4All (Códigos de Barras)
* **Categoría Sugerida:** 💼 Productividad (Acento Azul).
* **Solución y Arquitectura Técnica:** Uso de `expo-barcode-scanner` o `expo-camera` para leer códigos EAN/UPC. La base de datos es local. La exportación vital a CSV se logra convirtiendo el JSON a string separado por comas y compartiendo el archivo con `expo-sharing`.
* **Licenciamiento:** Libre de dependencias riesgosas.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a barcode being inspected by a glowing magnifying glass or a scanning box, drawn with clean lines using only Blue (#60A5FA) and white. Corporate, modern mobile UI design, no text, flat design."*

## 12. Reloj Mundial 4All (Comparador de Zonas)
* **Categoría Sugerida:** ⏱️ Tiempo y Cálculo (Acento Ámbar).
* **Solución y Arquitectura Técnica:** Lógica pura de fechas en JS. Se usará la API `Intl.DateTimeFormat` nativa del navegador/V8 para evitar dependencias masivas de zonas horarias pesadas. Deslizador visual (slider) que altere el estado local para comparar horas.
* **Licenciamiento:** Librerías estándar, libre de riesgos.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a wireframe globe with two overlapping clock hands or clock faces, drawn with clean lines using only Amber (#FBBF24) and white. Corporate, modern mobile UI design, no text, flat design."*

## 13. Herramientas 4All (Nivel y Brújula)
* **Categoría Sugerida:** 🛠️ Utilidades (Acento Turquesa).
* **Solución y Arquitectura Técnica:** Uso intensivo de `expo-sensors`. Requiere suavizado (smoothing / low-pass filter) en los datos del acelerómetro/magnetómetro mediante matemáticas en JavaScript, ya que los sensores crudos vibran demasiado y la burbuja del nivel temblaría, dando mala experiencia de usuario.
* **Licenciamiento:** APIs de sistema operativo puras.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a bubble level intersecting with a compass needle, drawn with clean, thick lines using only Teal (#2DD4BF) and white. Corporate, modern mobile UI design, no text, flat design."*

## 14. Traductor 4All (Offline)
* **Categoría Sugerida:** 🛠️ Utilidades (Acento Turquesa).
* **Solución y Arquitectura Técnica:** Diccionario basado en búsquedas rápidas sobre una base de datos `SQLite` local (descargada pre-empaquetada en la app o via OTA en el primer arranque). Limitado a palabras clave y frases, prohibido el uso de motores de Machine Learning en dispositivo.
* **Licenciamiento:** Usar diccionarios Open Source (ej. archivos de datos libres CC-BY o similares), garantizando atribuir créditos en los ajustes sin afectar la licencia de la app.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a globe mixed with two overlapping translation speech bubbles (like an 'A' and an Asian character), drawn with clean lines using only Teal (#2DD4BF) and white. Corporate, modern mobile UI design, no text, flat design."*

---

## Desafíos Técnicos Mayores (Tercera Etapa)

### 15. Afinador 4All (Metrónomo y DSP)
* **Categoría Sugerida:** 🛠️ Utilidades (Acento Turquesa).
* **Solución y Arquitectura Técnica:** 
  - **Metrónomo:** Requiere un puente a código nativo (`AudioTrack` en Android / `AVAudioEngine` en iOS) porque el hilo de JavaScript (JS Thread) sufre de *jitter* y causaría desincronizaciones rítmicas.
  - **Afinador:** Se necesita muestrear el micrófono a 44.1kHz e inyectarlo en un algoritmo DSP de Transformada de Fourier (FFT) en tiempo real para encontrar la frecuencia (Hz).
* **Licenciamiento:** Cualquier librería C++ usada para FFT debe ser MIT (ej. KissFFT). Estrictamente prohibidas librerías GPL.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a classic tuning fork intersecting with a metronome pendulum, drawn with clean lines using only Teal (#2DD4BF) and white. Corporate, modern mobile UI design, no text, flat design."*

### 16. Mejoras Existentes: Widgets de Pantalla de Inicio
* **Solución y Arquitectura Técnica:** Los widgets no corren en React Native. Se debe escribir código Swift nativo para WidgetKit (iOS) y Kotlin para AppWidgets (Android). Luego, crear un *Expo Config Plugin* para inyectar este código al compilar y compartir almacenamiento con la app principal usando *App Groups* (iOS) o *Content Providers* (Android).

---

## Nuevas Propuestas de Alto Impacto (Segunda Tanda)

### 17. Estudio 4All / Photo Studio 4All (Editor y Embellecedor de Fotos Profesional)
* **Categoría Sugerida:** 🛠️ Utilidades (Acento Turquesa).
* **El Problema:** Editores populares (VSCO, Lightroom, PicsArt, Remini) bloquean los mejores filtros con suscripciones mensuales, ponen marcas de agua o suben las fotos del usuario a servidores externos.
* **Solución y Arquitectura Técnica:** Editor 100% offline en GPU (OpenGL ES / `ColorMatrix` nativo o `@shopify/react-native-skia`) con vista previa a 60 fps y exportación en resolución original sin marcas de agua:
  - **60–80 filtros profesionales incluidos offline (< 50 KB en total):** Retrato/Belleza natural, Película Analógica 35mm (Portra, Fuji, CineStill, Polaroid), Cine/Atmósfera (Teal & Orange, Golden Hour, Moody Dark), Blanco y Negro (Leica, Ilford, Noir), Viajes y Comida. Cada filtro con **barra de intensidad (0%–100%)** y comparación *Antes/Después*.
  - **Embellecedor natural offline (0 MB de IA):** Suavizado selectivo de piel mediante *Bilateral Filter* en GPU (mantiene nítidos ojos y labios), más ajustes finos (Exposición, Contraste, Luces, Sombras, Temperatura, Tinte, *Vibrance*, Nitidez, Viñeta, Grano, *Fade* mate, desenfoque radial/retrato).
  - **Texto, Stickers y Privacidad:** 10–15 tipografías locales con estilos (pastilla tipo Stories, contorno, sombra, rotación/escala), stickers vectoriales **SVG propios**, emojis del sistema, pincel libre, **mosaico/pixelado de privacidad** para ocultar rostros/placas, recorte (1:1, 4:5, 9:16, 16:9) y marcos/collages rápidos.
* **Licenciamiento e IP (100% Exclusiva):** Código y stickers SVG 100% propios; librerías MIT/Apache 2.0; fuentes únicamente **SIL OFL 1.1 / Apache 2.0** (Google Fonts). Cero dependencias GPL y cero activos con copyright ajeno.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a camera aperture merged with sparkling light sliders or a magic prism, drawn with clean lines using only Teal (#2DD4BF) and white. Corporate, modern mobile UI design, no text, flat design."*

### 18. Video 4All (Editor de Video Ligero Sin Marca de Agua)
* **Categoría Sugerida:** 🛠️ Utilidades (Acento Turquesa). *(Evolución natural de `Recortes 4All`, separada del editor de fotos para mantener cada app enfocada y rápida).*
* **El Problema:** Editores como CapCut exigen suscripción Pro hasta para filtros básicos o exportar sin marca de agua.
* **Solución y Arquitectura Técnica:** Recorte y unión de clips, velocidad, los mismos filtros GPU en video, capas de texto/stickers, música local y exportación HD por hardware.
* **Licenciamiento e IP (CRÍTICO):** ⚠️ **PROHIBIDO FFmpeg con GPL/x264.** Usar exclusivamente **AndroidX Media3 Transformer (Apache 2.0)** + OpenGL ES shaders + `MediaCodec` por hardware (y `AVFoundation` en iOS). Mantiene la APK ligera y el 100% de la propiedad intelectual exclusiva.
* **Prompt para Icono (IA):** *"A minimalist, flat vector app icon on a pure dark background (#09090b). The central symbol should represent a sleek play triangle merged with a film frame and sparkle filter line, drawn with clean lines using only Teal (#2DD4BF) and white. Corporate, modern mobile UI design, no text, flat design."*

### 19. Radio 4All (Pendiente de Análisis Profundo)
* **Categoría Sugerida:** 🛠️ Utilidades (Acento Turquesa).
* **Nota de Viabilidad Técnica:** La radio FM 100% offline **no se puede emular por software**; depende de un chip FM físico y antena 3.5 mm, y Android no expone una API pública estándar (drivers cerrados por fabricante).
* **Alternativa a evaluar:** App de **radio por streaming ligero sin anuncios ni rastreo** usando la base abierta **Radio Browser** (con favoritos locales, temporizador de apagado y grabación local), definiendo si encaja como excepción *Online-Required / Zero-Ads / Zero-Tracking* dentro del ecosistema.

### 20. CV 4All / Resume 4All (Creador de Hoja de Vida ATS 100% Gratis y Offline)
* **Categoría Sugerida:** 💼 Productividad (Acento Azul).
* **Nombre y Localización (Opción B):** `CV 4All` (`es`, `fr`, `it`, `pt`), `Resume 4All` (`en`), `Lebenslauf 4All` (`de`). Slug: `cv-4all`.
* **El Problema:** Casi todas las apps y webs de CV dejan llenar toda la información durante 40 minutos y al pulsar *Descargar PDF* bloquean con suscripciones de $15/mes o marcas de agua.
* **Arquitectura ATS-First (Validada para Workday, Greenhouse, Lever y Taleo):**
  - **PDF vectorial con texto 100% seleccionable y enlaces clickeables reales:** Generado localmente con `expo-print` (Chromium WebView PDF) usando HTML semántico puro (`<h1>`, `<h2>`, `<p>`, `<ul>`, `<a href="https://...">`, `mailto:`, `tel:`), con validación de anotaciones `/URI` en `pdf-lib` para garantizar clickeabilidad en cualquier lector PDF.
  - **Reglas ATS estrictas en las plantillas "100% ATS Verificado":** Diseño estricto de **1 sola columna**, sin tablas invisibles ni cajas flotantes, sin barras de estrellas/porcentajes en habilidades, sin íconos gráficos junto al contacto (usa texto limpio `Email:`, `Tel:`, `LinkedIn:`), datos de contacto en el cuerpo (nunca en header/footer `@page`), fuentes estándar limpias, encabezados estándar (*Perfil Profesional / Summary*, *Experiencia / Experience*, *Educación / Education*, *Habilidades / Skills*, *Proyectos*, *Certificaciones*) y fechas consistentes (`MM/AAAA`).
  - **6 Plantillas 100% Editables:** 3 plantillas **ATS-Puro** (Harvard Clásico, Tech Minimalista, Ejecutivo) + 3 plantillas **Visuales Modernas** (con color de acento editable y foto opcional para envíos directos por WhatsApp/correo, etiquetadas claramente).
  - **Editor 100% flexible:** Reordenar secciones, renombrar títulos, múltiples versiones de CV (ej. uno en español y otro en inglés), respaldo JSON local y **"Vista Previa de Texto ATS"** (muestra el texto plano exacto tal como lo leerá el robot antes de exportar).
* **Licenciamiento e IP:** 100% código propio + `expo-print` / `pdf-lib` (MIT). Cero servidores, cero paywalls.

### 21. Medicinas 4All / Meds 4All (Recordatorio de Medicamentos Familiar y Modo Adulto Mayor)
* **Categoría Sugerida:** 🛠️ Utilidades (Acento Turquesa).
* **Nombre y Localización (Opción B):** `Medicinas 4All` (`es`), `Meds 4All` (`en`), `Remédios 4All` (`pt`), `Médicaments 4All` (`fr`), `Medicine 4All` (`it`), `Medizin 4All` (`de`). Slug: `medicinas-4all`.
* **El Hueco Real (Investigación de Usuarios y Cuidadores):**
  - *Medisafe* bloqueó su plan gratuito a solo 2 medicamentos y saturó la UI con menús complejos y letras pequeñas para adultos mayores.
  - *MyTherapy* es pesada y recopila datos de salud con cuenta obligatoria.
  - *MedTimer* es open-source y privada, pero con interfaz muy técnica y sin ficha PDF médica ni modo familiar sencillo.
* **Alcance y Funciones Clave (100% Offline y Cifrado):**
  - **Modo Adulto Mayor (Senior Mode):** Opción de letra extra grande, alto contraste y pantalla de alarma con solo **2 botones gigantes**: `TOMADA` y `POSPONER 15 MIN` (cero fricción).
  - **Alarmas locales confiables en Android:** Programación con alarmas exactas locales (`AlarmManager` / notificaciones locales de alta prioridad) + guía clara en ajustes para evitar que el modo ahorro de batería (Doze Mode) silencie una toma.
  - **Horarios flexibles reales:** Cada X horas (ej. antibiótico cada 8h), días específicos de la semana, días alternos y tomas **"Según necesidad" (PRN)**.
  - **Multi-perfil familiar ilimitado y gratis:** Perfil propio + perfiles de padres, abuelos o hijos en un mismo teléfono.
  - **Control de stock + Ficha PDF Médica (`expo-print`):** Aviso cuando quedan pocas pastillas y exportación en 1 toque de la lista completa de medicamentos, dosis, horarios y alergias en PDF para llevar a urgencias o consulta.
  - **Privacidad:** Almacenamiento cifrado **AES-256-GCM** + `allowBackup: false` + respaldo cifrado portátil (PBKDF2 120k).
* **Licenciamiento e IP:** 100% propio + MIT (`@noble/*`, `expo-notifications`, `expo-print`).

### 22. Recetario 4All / Cookbook 4All (Creador de Libros de Recetas Familiares en PDF)
* **Categoría Sugerida:** 💼 Productividad (Acento Azul).
* **Nombre y Localización (Opción B):** `Recetario 4All` (`es`), `Cookbook 4All` (`en`), `Receitas 4All` (`pt`), `Recettes 4All` (`fr`), `Kochbuch 4All` (`de`), `Ricettario 4All` (`it`). Slug: `recetario-4all`.
* **El Diferenciador Real (Por qué sí supera a EnRecipes / Broccoli):** No es solo un organizador en el teléfono, sino un **Creador Editorial de Libros de Recetas Familiares**:
  - Guarda recetas personales/familiares offline con foto local, ingredientes, pasos, tiempo, dificultad y **escalador automático de porciones** (ej. de 2 a 6 personas en 1 toque) + **Modo Cocina** (pantalla siempre encendida `expo-keep-awake` y temporizadores integrados).
  - **Exportar receta individual** bonita en PDF o compartir por WhatsApp.
  - **Generador de Libro Completo en PDF (20, 50 o 100+ recetas):** Permite elegir qué recetas incluir, diseñar **portada personalizada** (título ej. *"Las Recetas de la Abuela"*, subtítulo, dedicatoria, foto de portada, paleta de colores y tipografía), generar **índice automático por categorías** (Entradas, Platos Fuertes, Postres, Bebidas) y exportar un PDF editorial listo para imprimir o regalar.
* **Licenciamiento e IP:** 100% propio + `expo-print` (MIT) + fuentes SIL OFL.

---

## Directrices de Cumplimiento (Monorepo)
1. **Zero Third-Party SDKs:** Prohibido Firebase o Google Analytics.
2. **Localization (i18n):** Todo texto mapeado a `@apps4all/i18n`.
3. **Licenciamiento:** Toda integración asume licencia **PolyForm Noncommercial 1.0.0**.
4. **Nomenclatura:** Sufijo obligatorio `4All` en el `app.json`.
