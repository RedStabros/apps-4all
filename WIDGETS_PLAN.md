# Arquitectura de Widgets Nativos (Android) — Para Todos (4All)

## Arquitectura Implementada (0 KB, RN 0.86 New Architecture Safe)
En lugar de usar librerías de terceros pesadas o incompatibles con New Architecture (como `react-native-android-widget`), el ecosistema 4All implementa **Widgets nativos en Kotlin (`AppWidgetProvider`)** inyectados mediante **Expo Config Plugins** ligeros:

- **0 KB de dependencias npm extra.**
- **0 permisos de red** (`blockedPermissions: ["android.permission.INTERNET"]`).
- **Modo Oscuro / Claro automático** usando `res/values/` y `res/values-night/` con la paleta Zinc + acentos semánticos de cada categoría.
- **0 consumo de batería en segundo plano:** comunicación directa vía `SharedPreferences` desde un puente nativo (`ReactContextBaseJavaModule`) solo cuando el usuario modifica datos relevantes en la app.
- **Privacidad estricta:** las carpetas privadas y notas cifradas de `apuntes-4all` (y las bóvedas de `seguridad-4all`) **nunca** se escriben en `SharedPreferences` ni se muestran en la pantalla de inicio.

## Widgets Implementados (5 apps)
1. **`reproductor-4all` (4×1)** — `ReproductorWidgetProvider.kt`: pista actual + controles nativos Anterior / Play-Pausa / Siguiente conectados a `AudioPlaybackService`.
2. **`festivos-4all` (4×2)** — `plugins/withFestivosWidget.js`: próximo festivo + cuenta regresiva (recalcula los días restantes localmente en Kotlin cada 6h sin despertar JS).
3. **`apuntes-4all` (4×2)** — `plugins/withApuntesWidget.js`: última nota pública o fijada + acceso directo `+ Nota` (excluye estrictamente notas privadas/cifradas).
4. **`enfoque-4all` (4×1)** — `plugins/withEnfoqueWidget.js`: duración Pomodoro, racha actual, completados hoy y botón rápido `Iniciar`.
5. **`lupa-4all` (2×1)** — `plugins/withLupaWidget.js`: acceso directo de accesibilidad en 1 toque a la lupa digital y linterna con icono vectorial nativo.

## Nota de Compilación (Android)
Antes de compilar APKs/AABs de cualquiera de las apps con nuevos plugins de widgets (`festivos-4all`, `apuntes-4all`, `enfoque-4all`, `lupa-4all`), eliminar su carpeta `apps/<slug>/android` para que `expo prebuild` genere limpiamente el `AndroidManifest.xml`, `MainApplication.kt`, layouts XML y clases Kotlin.
