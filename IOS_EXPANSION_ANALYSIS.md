# Análisis Estratégico y Técnico — Expansión de Para Todos (4All) a iOS

Evaluación objetiva de viabilidad, costos, retos técnicos y estrategia recomendada para llevar las **15 aplicaciones del ecosistema 4All** a **iOS (iPhone / iPad / CarPlay)**.

---

## 1. Veredicto Ejecutivo

**¿Deberíamos sacar las apps para iOS a futuro?**
**Sí, es muy viable y valioso** — el ~80–85% del código (React Native + Expo SDK 57 + NativeWind v4 + `react-i18next` con 26 idiomas + lógica TypeScript) ya es multiplataforma.

**Sin embargo, NO conviene portar las 15 apps de golpe**, sino hacerlo **después de publicar en Google Play (Android)** y mediante un **piloto en oleadas (2–3 apps estrella primero)**, debido a retos específicos de Apple en costos, compilación, revisión del App Store y módulos nativos.

---

## 2. Retos No Técnicos (Los más determinantes en iOS)

| Factor | Android (Actual) | iOS (Reto) |
| :--- | :--- | :--- |
| **Distribución directa** | Gratis vía GitHub Releases + Obtainium + APKs firmados | **No existe sideloading masivo.** Casi el 100% de usuarios requiere **App Store** (TestFlight expira cada 90 días). |
| **Costo de tienda** | \$25 USD pago único (Google Play) | **\$99 USD / año** recurrentes (Apple Developer Program). |
| **Entorno de compilación** | Windows + Gradle local (gratis e ilimitado) | **macOS + Xcode obligatorio.** Desde Windows se requiere un Mac (ej. Mac mini) o builds en nube (**EAS Build** / GitHub Actions `macos-latest`). |
| **Revisión de tienda** | Relativamente flexible con utilidades enfocadas | **Muy estricta (Guidelines 4.2 y 4.3):** Apple rechaza utilidades pequeñas que considere "funcionalidad mínima" o múltiples apps simples bajo la misma cuenta. |
| **Privacidad "0 Internet"** | `blockedPermissions: ["INTERNET"]` verificable en APK | iOS no tiene permiso `INTERNET` bloqueable en manifiesto, pero permite el sello oficial **"Data Not Collected"** en App Privacy Labels. |
| **Licencia PolyForm 1.0.0** | Compatible | Compatible al publicarse a **\$0 sin anuncios ni IAP** por el titular de los derechos. |

> **Recomendación clave frente a Apple Guideline 4.2 / 4.3:**
> - Apps ricas y profundas (`Apuntes 4All`, `PDF 4All`, `Seguridad 4All`, `Reproductor 4All`, `Festivos 4All`, `QR 4All`) pasan App Store Review sin problema.
> - Para utilidades más compactas (`Azar 4All`, `Medidas 4All`, `Cuentas 4All`, `Lupa 4All`), conviene evaluar si se publican por separado con valor diferenciador (widgets + accesibilidad + 26 idiomas) o agrupadas en una app **4All Utilidades** solo en iOS si Apple objeta Guideline 4.2.

---

## 3. Retos Técnicos y Clasificación de las 15 Apps por Oleadas

### Oleada 1 — Alta compatibilidad (~90–95% listo en RN/Expo)
Apps cuya lógica principal ya corre en TypeScript/Expo con ajustes menores de UI (SafeArea, permisos `Info.plist`, haptic feedback):
1. **`apuntes-4all`** (cifrado local + Face ID vía `expo-local-authentication`)
2. **`seguridad-4all`** (generador + bóveda biométrica Face ID / Keychain)
3. **`festivos-4all`** (calendario 100% local)
4. **`enfoque-4all`** (Pomodoro + audio `expo-audio`)
5. **`notas-voz-4all`** (`expo-audio` + modo grabación en segundo plano `UIBackgroundModes: audio`)
6. **`fotos-ligeras-4all`** (`expo-image-manipulator` + `expo-media-library`)
7. **`docs-4all`** (parsers JS `mammoth` / `xlsx` + Document Types en `Info.plist`)
8. **`cuentas-4all`**, **`medidas-4all`**, **`azar-4all`**

### Oleada 2 — Requieren puente nativo en Swift (3–5 días por app)
Plugins actuales escritos en Kotlin que necesitan equivalente nativo iOS (sin dependencias externas):
- **`qr-4all`:** Reemplazar nuestro módulo Kotlin ZXing (`withOfflineQrDecoder.js`) por **`Vision.framework` (`VNDetectBarcodesRequest`)** nativo de iOS (100% offline, ultra rápido y 0 KB extra).
- **`pdf-4all`:** Reemplazar Android `PdfRenderer` (`withNativePdfRenderer.js`) por **`PDFKit` (`PDFDocument` / `PDFPage`)** nativo de iOS + soporte `"Open In..."` (`CFBundleDocumentTypes`) y guardado en la app *Archivos* (`UIDocumentPickerViewController`).
- **`lupa-4all`:** Zoom cámara + linterna LED vía `AVCaptureDevice.torchMode`.
- **`zip-4all`:** Integración con el sistema de archivos de iOS (*Archivos / Files app*).

### Oleada 3 — Reto Mayor (Reescritura de arquitectura nativa)
1. **`reproductor-4all` (Audio Engine + CarPlay):**
   - **Motor C++:** **Google Oboe es exclusivo de Android.** En iOS habría que implementar un backend en **`AVAudioEngine` / `CoreAudio`** (o mantener nuestro DSP Biquad/EQ/FFT en C++20 compartido y solo cambiar la capa de salida de Oboe a `AVAudioSourceNode` / `AudioUnit`).
   - **Almacenamiento de música:** iOS no tiene un `MediaStore` global abierto como Android. Los usuarios importan carpetas/archivos MP3/FLAC desde la app *Archivos* (iCloud Drive / "En mi iPhone") usando *Security-Scoped Bookmarks*.
   - **Apple CarPlay:** A diferencia de Android Auto (que se declara en el manifiesto), **CarPlay requiere solicitar y obtener aprobación de un *entitlement* especial de Apple** para apps de categoría Audio antes de poder compilar y distribuir soporte CarPlay.
2. **Los 12 Widgets Nativos (Kotlin `AppWidgetProvider` → SwiftUI `WidgetKit`):**
   - En iOS todos los widgets deben escribirse en **SwiftUI (`WidgetKit`)** como *App Extensions* separadas dentro de Xcode.
   - Requieren **App Groups** (`group.com.apps4all.<slug>`) para compartir datos entre React Native y el widget.
   - Los botones interactivos en escritorio (Moneda/Dado, Pomodoro, Linterna, Reproductor) requieren **iOS 17+ (`AppIntents`)**; además iOS **no permite** encender la linterna hardware directamente desde un widget sin abrir la app (limitación de seguridad de Apple).

---

## 4. Hoja de Ruta Recomendada (Orden Óptimo)

1. **Fase 1 (Corto plazo — Android):**
   - Completar **`v1.0.4`** (mejoras de Android Auto descritas en `ANDROID_AUTO_V104_PLAN.md`).
   - Publicar los `.aab` en **Google Play Store** (elimina avisos de Play Protect y desbloquea Android Auto sin Modo Desarrollador).
2. **Fase 2 (Mediano plazo — Piloto iOS con 3 apps):**
   - Adquirir Apple Developer Program (\$99/año) y configurar pipeline macOS (GitHub Actions / EAS Build o Mac local).
   - Lanzar primero las 3 apps con mayor tracción y menor fricción técnica: **`Apuntes 4All`**, **`Festivos 4All`** y **`PDF 4All`** (con `PDFKit`).
   - Validar métricas reales de descargas y aprobación de Apple antes de invertir en las 12 restantes.
3. **Fase 3 (Largo plazo — Suite completa iOS + CarPlay + WidgetKit):**
   - Portar el resto de apps (usando `Vision` para `QR 4All`), adaptar el motor C++ de `Reproductor 4All` a `CoreAudio/AVAudioEngine`, solicitar entitlement de **CarPlay** y migrar los widgets clave a **SwiftUI WidgetKit**.

