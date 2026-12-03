# Arquitectura de Widgets Nativos (Android) — Para Todos (4All)

## Arquitectura Implementada (0 KB, RN 0.86 New Architecture Safe)
En lugar de usar librerías de terceros pesadas o incompatibles con New Architecture, el ecosistema 4All implementa **15 Widgets nativos en Kotlin (`AppWidgetProvider` + `RemoteViewsService`)** inyectados mediante **Expo Config Plugins** ligeros:

- **0 KB de dependencias npm extra.**
- **0 permisos de red** (`blockedPermissions: ["android.permission.INTERNET"]`).
- **Modo Oscuro / Claro automático** usando `res/values/` y `res/values-night/` con la paleta Zinc + acentos semánticos de cada categoría.
- **0 consumo de batería en segundo plano:** comunicación directa vía `SharedPreferences` desde puentes nativos (`ReactContextBaseJavaModule`) solo cuando el usuario modifica datos relevantes.
- **Privacidad estricta:** notas privadas/cifradas (`apuntes-4all`), bóvedas (`seguridad-4all`) y datos médicos/íntimos bloqueados con biometría (`medicinas-4all`, `ciclo-4all`) **nunca** exponen contenido sensible en el escritorio.

## Inventario Completo — 15 Widgets Nativos (10 Apps)

| # | App | Widget | Tamaño | Características |
| :-: | :--- | :--- | :---: | :--- |
| 1 | `reproductor-4all` | Compacto | `5×1` | Aleatorio, Anterior, Play/Pausa, Siguiente y Repetir conectados a `AudioPlaybackService` |
| 2 | `reproductor-4all` | Mediano | `4×2` | Título a 2 líneas, artista y controles amplios sin despertar JS |
| 3 | `festivos-4all` | Próximo Festivo | `4×1` | Cuenta regresiva recalculada en Kotlin sin despertar JS |
| 4 | `festivos-4all` | Calendario Multi-País | `4×3` | Calendario mensual navegable hasta 3 años con colores por país |
| 5 | `apuntes-4all` | Lista + Nota Rápida | `4×2` | Últimas 2 notas públicas + botón `+ Nota Rápida` (excluye privadas) |
| 6 | `apuntes-4all` | Nota Fijada (Post-it) | `2×2` | Hasta 5 líneas visibles de la nota fijada pública |
| 7 | `enfoque-4all` | Pomodoro Interactivo | `4×1` | Cronómetro regresivo nativo con Iniciar/Pausar y Reiniciar en escritorio |
| 8 | `lupa-4all` | Lupa y Linterna | `4×1` | Acceso en 1 toque a Lupa + interruptor directo de linterna LED hardware |
| 9 | `lupa-4all` | Linterna Directa | `1×1` | Interruptor ultra-compacto sincronizado con la linterna LED |
| 10 | `notas-voz-4all` | Grabación Rápida | `4×1` | Última nota de voz + botón `● Grabar` instantáneo |
| 11 | `qr-4all` | Escáner y Creador QR | `4×1` | Accesos directos `Escanear QR` y `+ Crear QR` |
| 12 | `azar-4all` | Decisión Rápida | `4×1` | Lanza Moneda o Dado (1–6) directamente en el escritorio sin abrir la app |
| 13 | `medicinas-4all` | Compacto Scrolleable | `4×2` | `ListView` nativo con tomas de hoy (hasta 20), botón `[✓]`, formato `12h/24h`, pie fijo de citas de la semana (filtrando citas pasadas) y modo discreto automático |
| 14 | `medicinas-4all` | Grande Scrolleable | `5×3` | Versión de ancho completo y una fila extra con las mismas funciones y sincronización en tiempo real |
| 15 | `ciclo-4all` | Día de Ciclo Discreto | `2×2` | Tarjeta ultra-discreta (`☾ CICLO`, `D14`, `-14d` o `•` con biometría activa; cero palabras explícitas) |

## Nota de Compilación (Android)
Antes de compilar APKs/AABs tras modificar cualquier config plugin de widgets (`plugins/with*Widget.js`), eliminar la carpeta `apps/<slug>/android` para que `expo prebuild` regenere limpiamente `AndroidManifest.xml`, layouts XML, drawables y clases Kotlin.
