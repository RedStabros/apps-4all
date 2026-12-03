# Plan Maestro de ASO (App Store Optimization) — Ecosistema Para Todos (4All)
> **Objetivo:** Posicionamiento y crecimiento **100% orgánico ($0 en publicidad)** en **Google Play Store** y **Apple App Store** cuando se constituya la empresa y se publiquen las **20 aplicaciones** del ecosistema **4All**.

---

## 1. Prerrequisitos Legales y de Cuenta (Antes de Subir la App #1)

1. **Cuentas Corporativas (*Organization*):**
   - Tramitar **D-U-N-S Number** gratuito a nombre de la empresa/LLC.
   - Abrir **Google Play Console (Organization)** ($25 pago único) — *ventaja clave:* evita el bloqueo de 12 testers cerrados durante 14 días exigido a cuentas personales nuevas y protege la privacidad personal del fundador.
   - Abrir **Apple Developer Program (Organization)** ($99/año).
2. **Propiedad de Claves de Firma (Protección para Futura Venta / Exit):**
   - En Google Play, usar **Play App Signing** subiendo tus propios keystores RSA-4096 originales (`D:\APP_development\4All_Keystores_PRIVADO\`) y guardar el certificado de subida por separado.
3. **Etiquetas de Privacidad como Arma de Conversión:**
   - **Google Play *Data Safety*:** Declarar *"No se recopilan datos · No se comparten datos con terceros"* (respaldado por `blockedPermissions: ["android.permission.INTERNET"]`).
   - **Apple *App Privacy*:** Sello **"Data Not Collected"** (uno de los mayores disparadores de confianza en categorías de Salud, Finanzas y Documentos).
   - **Política de Privacidad pública:** Ya activa y lista en `https://apps4all.mauriciosg.com/es/legal/privacy` y `/en/legal/privacy`.

---

## 2. Reglas de Oro: Google Play vs. Apple App Store

| Elemento | Google Play Store | Apple App Store |
| :--- | :--- | :--- |
| **Título / Nombre** | Máx. **30 caracteres** (peso #1 en ranking) | Máx. **30 caracteres** (peso #1 en ranking) |
| **Subtítulo / Desc. Corta** | **Descripción corta: 80 caracteres** (indexada + alta conversión) | **Subtítulo: 30 caracteres** (indexado; no repetir palabras del título) |
| **Keywords Ocultas** | ❌ No existe campo oculto | ✅ **100 caracteres** separados por comas **sin espacios** (`offline,pdf,ats,free,cv`) |
| **Descripción Larga** | **4,000 caracteres — SÍ INDEXADA.** Repetir palabras clave principales 3–5 veces de forma natural. | **4,000 caracteres — NO indexada** (enfocada 100% en convencer al humano). |
| **Truco Cross-Localization** | Localizar cada idioma individualmente (26 idiomas). | En EE. UU., Apple indexa **`en-US` + `es-MX`** simultáneamente (= **200 chars de keywords** gratis). |
| **Factor Técnico Clave** | **Android Vitals** (Crash rate < 0.47%, ANR < 0.24%) + peso ligero del `.aab`. | Retención Día 1/Día 7 + calificación promedio ≥ 4.5★. |

---

## 3. Matriz ASO Completa — Las 20 Apps de 4All (ES & EN)

### Tanda 2 — Alto Volumen Orgánico (Apps 16–20)
| App | Título ES (≤ 30) | Título EN (≤ 30) | Descripción Corta ES (≤ 80) | Keywords iOS (100 chars base EN) |
| :--- | :--- | :--- | :--- | :--- |
| **`cv-4all`** | `CV 4All: Hoja de Vida ATS` | `Resume 4All: ATS CV Maker` | `Crea tu CV y carta ATS en PDF gratis sin marca de agua ni suscripciones.` | `cv,resume,ats,pdf,cover,letter,builder,free,offline,job,template,no,watermark,maker` |
| **`recetario-4all`** | `Recetario 4All: Libro PDF` | `Cookbook 4All: Recipe PDF` | `Guarda recetas offline con fotos, audio y crea tu libro familiar en PDF.` | `recipe,cookbook,kitchen,timer,scaler,pdf,book,family,offline,meal,organizer,cooking` |
| **`ciclo-4all`** | `Ciclo 4All: Periodo Offline` | `Cycle 4All: Private Period` | `Calendario menstrual 100% privado, cifrado y con reporte PDF médico gratis.` | `period,tracker,menstrual,calendar,irregular,private,offline,encrypted,pdf,doctor,log` |
| **`medicinas-4all`** | `Medicinas 4All: Alarmas` | `Meds 4All: Pill Reminder` | `Recordatorio de medicinas, modo adulto mayor, citas y archivo médico offline.` | `pill,reminder,medication,alarm,senior,family,doctor,tracker,offline,health,schedule` |
| **`estudio-4all`** | `Estudio 4All: 80 Filtros` | `Photo Studio 4All: Filters` | `80 filtros profesionales, belleza natural y stickers gratis sin marca de agua.` | `photo,editor,filters,film,35mm,beauty,skin,stickers,frames,offline,free,no,watermark` |

### Tanda 1 — Ecosistema Base (Apps 1–15)
| App | Título ES (≤ 30) | Título EN (≤ 30) | Foco de Keywords Orgánicas |
| :--- | :--- | :--- | :--- |
| **`pdf-4all`** | `PDF 4All: Lector y Editor` | `PDF 4All: Offline Reader` | leer pdf, unir pdf, dividir, firmar, escanear sin internet |
| **`reproductor-4all`** | `Reproductor 4All: Música` | `Player 4All: Offline Music` | reproductor mp3 flac offline, ecualizador, letras lrc, android auto |
| **`fotos-ligeras-4all`** | `Fotos Ligeras 4All: Comprimir` | `Light Photos 4All: Compress` | comprimir fotos, reducir peso kb mb, convertir webp jpg offline |
| **`qr-4all`** | `QR 4All: Escáner y Creador` | `QR 4All: Offline Scanner` | lector qr, crear codigo qr wifi, sin anuncios, offline |
| **`seguridad-4all`** | `Seguridad 4All: Claves` | `Vault 4All: Offline Passwords` | gestor contraseñas offline, boveda cifrada aes256, sin nube |
| **`docs-4all`** | `Docs 4All: Word y Excel` | `Docs 4All: Offline Viewer` | abrir docx xlsx csv markdown, visor office offline gratis |
| **`zip-4all`** | `ZIP 4All: Descomprimir` | `ZIP 4All: Offline Archiver` | abrir zip, comprimir archivos, extraer carpetas offline |
| **`apuntes-4all`** | `Apuntes 4All: Notas Offline` | `Notes 4All: Private Notes` | bloc de notas privado, carpetas con huella, respaldo local |
| **`notas-voz-4all`** | `Notas Voz 4All: Grabadora` | `Voice 4All: Offline Recorder` | grabadora de voz alta calidad, sin anuncios, offline |
| **`lupa-4all`** | `Lupa 4All: Zoom y Linterna` | `Magnifier 4All: Zoom Light` | lupa lectura letra pequeña, linterna, congelar imagen |
| **`enfoque-4all`** | `Enfoque 4All: Pomodoro` | `Focus 4All: Pomodoro Timer` | temporizador pomodoro, ruido blanco lluvia, estudiar offline |
| **`cuentas-4all`** | `Cuentas 4All: Dividir Gastos` | `Split 4All: Bill Splitter` | dividir cuenta restaurante, propina, gastos viaje offline |
| **`medidas-4all`** | `Medidas 4All: Conversor` | `Units 4All: Unit Converter` | conversor unidades peso longitud temperatura cocina offline |
| **`azar-4all`** | `Azar 4All: Ruleta y Dados` | `Random 4All: Wheel & Dice` | ruleta aleatoria, sorteos, dados, moneda offline |
| **`festivos-4all`** | `Festivos 4All: Calendario` | `Holidays 4All: Calendar` | dias festivos feriados calendario mundial offline |

---

## 4. Sistema Visual de Capturas de Pantalla (*Screenshots*) de Alta Conversión

Diseñar **6 capturas consistentes** por app (fondo `Zinc-950 #09090B` + acento de categoría Azul/Teal/Ámbar, texto grande legible en miniatura):

1. **Captura 1 (El Gancho — 3 segundos):** Función estrella + subtítulo corto en alto contraste (*"100% Offline · Sin Anuncios · Sin Cuenta"*).
2. **Captura 2 (El Diferenciador vs Competencia):** Lo que otros cobran (ej. *Reporte PDF Médico Gratis*, *Unir CV + Soportes en 1 PDF*, *80 Filtros sin Marca de Agua*, *Modo Adulto Mayor*).
3. **Captura 3 (Flujo Real en Acción):** Pantalla principal limpia con datos de ejemplo realistas (nunca pantallas vacías).
4. **Captura 4 (Privacidad / Cifrado / Modo Oscuro):** Mostrar Modo Claro y Modo Oscuro + *"Cero Rastreo · 0 Permisos de Internet"*.
5. **Captura 5 (Herramienta Secundaria Clave):** Ej. *Modo Cocina con Temporizador*, *Android Auto*, *Comparador de Palabras Clave ATS*, *Bóveda de Fórmulas Médicas*.
6. **Captura 6 (Idiomas & Ecosistema):** *"Disponible en 26 idiomas · Familia 4All"*.

---

## 5. Estrategia de Localización ASO en 3 Olas (Ventaja Injusta de los 26 Idiomas)

La mayoría de apps indie solo traducen la ficha al inglés y español. Traducir título, subtítulo, descripción y capturas en los 26 idiomas abre mercados con **mucha demanda y baja competencia**:

- **Ola 1 (Lanzamiento Día 1 — 6 mercados principales):** `es-419 / es-ES`, `en-US / en-GB`, `pt-BR`, `fr-FR`, `de-DE`, `it-IT`.
- **Ola 2 (Mes 1–2 — Mercados masivos Android / iOS):** `id`, `hi`, `tr`, `pl`, `vi`, `th`, `ja`, `ko`, `zh-CN`, `zh-TW`, `ru`, `uk`.
- **Ola 3 (Mes 3+ — Expansión Emergente + Fase 3 RTL):** `fil`, `ms`, `bn`, `ta`, `te`, `mr`, `sw`, `ha` + **Árabe (`ar`), Urdu (`ur`), Persa (`fa`)** cuando se active la Fase 3 RTL.

---

## 6. Lanzamiento Escalonado & Efecto Ecosistema (Cross-Promotion Orgánica)

1. **No publicar las 20 apps el mismo día:** Publicar en **lotes de 3–4 apps cada 2 semanas** para que cada lanzamiento reciba el *boost* inicial del algoritmo de tiendas y puedas responder reseñas rápido:
   - **Lote 1 (Anclas de alto volumen):** `pdf-4all`, `reproductor-4all`, `estudio-4all`, `cv-4all`.
   - **Lote 2 (Salud & Hogar de alta retención):** `medicinas-4all`, `ciclo-4all`, `recetario-4all`, `fotos-ligeras-4all`.
   - **Lote 3 (Productividad & Utilidades):** `seguridad-4all`, `docs-4all`, `qr-4all`, `zip-4all`, `apuntes-4all`, `notas-voz-4all`.
   - **Lote 4 (Tiempo, Cálculo & Extras):** `enfoque-4all`, `cuentas-4all`, `medidas-4all`, `lupa-4all`, `azar-4all`, `festivos-4all`.
2. **Petición Ética de Reseñas (In-App Review API):**
   - Mostrar el diálogo nativo de calificación **solo tras un momento de éxito real** (ej. después de exportar el 2.º PDF, guardar la 3.ª foto o completar 3 tomas de medicina) y máximo 1 vez cada 90 días.
   - Responder el 100% de las reseñas las primeras 8 semanas (especialmente las de 1–3★ convirtiéndolas en fixes rápidos).
3. **Cross-Promotion Discreta (0 banners invasivos):**
   - En `SettingsModal4All`, sección limpia *"Más apps gratuitas de 4All"* enlazando a tu página de desarrollador en Google Play / App Store.
4. **Puente Web-to-Store:**
   - Actualizar los botones de `https://apps4all.mauriciosg.com` para mostrar el botón oficial de **Google Play** y **App Store** junto al APK directo de GitHub Releases (tráfico SEO web → descargas directas en tienda → sube el ranking ASO).

---

## 7. Rutina Mensual de Optimización ASO ($0 en Anuncios)

- **Experimentos A/B gratuitos:** Usar *Google Play Store Listing Experiments* y *Apple Product Page Optimization* para probar 2 variantes de icono o de Captura 1 cada mes en las 5 apps con más visitas.
- **KPIs a vigilar mensualmente:**
  1. **Impresiones → Visitas a ficha** (mide fuerza del icono + título).
  2. **Tasa de conversión (Visitas → Instalaciones):** meta saludable **> 25%–35%** en utilidades offline.
  3. **Android Vitals / Crash-free users:** mantener **> 99.5%**.
  4. **Actualizaciones constantes:** publicar mejoras menores cada 4–6 semanas (ambas tiendas premian apps activamente mantenidas).
- **Iteración de Keywords:** Cada 60 días revisar qué términos traen búsquedas en *Google Play Search Terms* y *App Store Connect Analytics*, reemplazando keywords sin tráfico por búsquedas reales con mejor conversión.

---

## 8. Tareas Pendientes del Desarrollador (Registro de Llaves en Google)

- [ ] **Registrar los 5 nuevos certificados de firma RSA-4096 (Ola 2) en Google Android Developer / Play Console** (junto con los 15 originales en `4All_Keystores_PRIVADO\SHA256_FINGERPRINTS.txt`):
  - [ ] `com.apps4all.cv4all` (`cv-4all`) — `D1:3D:F8:93:5C:9D:F6:44:32:2A:02:DD:02:BF:26:12:FB:D0:B4:E3:FA:48:11:35:72:F9:2D:BA:B7:94:9D:08`
  - [ ] `com.apps4all.recetario4all` (`recetario-4all`) — `06:43:F4:83:7E:24:13:E9:E5:FC:AD:75:70:E2:A1:B6:DD:C6:45:E2:63:51:B1:D6:DF:54:22:F1:55:B9:A7:5E`
  - [ ] `com.apps4all.ciclo4all` (`ciclo-4all`) — `6A:38:B4:AD:00:75:6C:45:31:90:2C:F5:A4:35:A8:82:64:1D:E3:1C:59:77:7B:28:B8:50:1E:08:B3:25:D7:FC`
  - [ ] `com.apps4all.medicinas4all` (`medicinas-4all`) — `FD:37:6A:AA:E0:5A:6B:04:6C:40:B4:09:AF:B1:34:29:47:EC:58:B1:76:5C:DA:40:44:C9:7D:4F:97:80:5D:77`
  - [ ] `com.apps4all.estudio4all` (`estudio-4all`) — `1A:70:31:DA:CD:40:31:F5:95:05:F2:8B:86:4E:F5:CA:E6:0A:3C:58:10:22:08:5E:9A:99:16:5F:66:0F:4B:3F`
- [ ] **Respaldar los 5 nuevos `.keystore` y `.env.signing`** de `D:\APP_development\4All_Keystores_PRIVADO\` en USB cifrada + gestor de contraseñas.

