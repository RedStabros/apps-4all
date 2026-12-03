# Plan Técnico `v1.0.4` — Mejoras de Android Auto (`Reproductor 4All`)

Documento de referencia para llevar la experiencia de **Reproductor 4All** en **Android Auto** a nivel de reproductores dedicados (Poweramp / Spotify), manteniendo **100% procesamiento local**, **0 permisos de red** y **0% consumo de batería en segundo plano**.

Archivo principal a intervenir:
- `apps/reproductor-4all/modules/audio-engine/android/src/main/java/com/apps4all/audioengine/AudioPlaybackService.kt`
- `apps/reproductor-4all/modules/audio-engine/android/src/main/java/com/apps4all/audioengine/AudioEngineModule.kt`
- `apps/reproductor-4all/src/screens/PlayerScreen.tsx`

---

## Prioridad 1 — Impacto inmediato al conducir

### 1. Botones de Aleatorio (Shuffle) y Repetir en la pantalla del carro (`CustomAction`)
- **Problema actual:** `updatePlaybackState()` solo expone `Anterior / Play-Pausa / Siguiente`. Los controles de `Shuffle` y `Repeat` existen en los widgets, pero no aparecen en Android Auto.
- **Solución técnica:**
  - Agregar dos `PlaybackStateCompat.CustomAction` en `updatePlaybackState()`:
    - `CUSTOM_ACTION_SHUFFLE` usando `@drawable/ic_widget_shuffle` / `@drawable/ic_widget_shuffle_all`.
    - `CUSTOM_ACTION_REPEAT` usando `@drawable/ic_widget_repeat` / `@drawable/ic_widget_repeat_one`.
  - Sobrescribir `onCustomAction(action: String?, extras: Bundle?)` en `MediaSessionCompat.Callback` para ciclar el estado en `ReproductorWidgetProvider` y emitir `"SHUFFLE"` / `"REPEAT"` hacia JS + refrescar `PlaybackStateCompat`.

### 2. Corregir selección desde la vista de Cola (`onSkipToQueueItem`)
- **Problema actual:** `syncMediaSessionQueue()` envía la cola con IDs `0..N-1`, pero `MediaSessionCompat.Callback` no implementa `onSkipToQueueItem(id: Long)`. Al abrir el botón de Cola dentro de *Reproduciendo ahora* en el carro y tocar una canción, no cambia de pista.
- **Solución técnica:**
  - Sobrescribir `onSkipToQueueItem(id: Long)` en `MediaSessionCompat.Callback`:
    - Validar rango `id.toInt() in autoQueue.indices`.
    - Emitir `AudioEngineModule.instance?.emitMediaButtonAction("PLAY_ID", autoQueue[id.toInt()].id)`.

### 3. Arranque en frío desde el carro (sin abrir primero el celular)
- **Problema actual:** `autoQueue` vive solo en RAM. Si el usuario conecta el teléfono al carro y abre `Reproductor 4All` en Android Auto sin haber abierto la app en el teléfono, `Cola Actual (0)` y `Carpetas (0)` aparecen vacíos.
- **Solución técnica:**
  - Persistir el último JSON de `autoQueue` (incluyendo `uri` local) en `SharedPreferences` (`reproductor_4all_auto_cache`) dentro de `updateAutoQueueFromJson()`.
  - Hidratar `autoQueue` en `AudioPlaybackService.onCreate()` si está vacío.
  - Si el usuario toca una pista en Android Auto cuando el runtime JS aún no está montado, abrir/cargar el archivo directamente en el motor nativo C++ (`AudioEngine`) como respaldo sin depender de que la UI de React Native esté abierta.

### 4. Carátula real embebida (MP3 / FLAC / M4A)
- **Problema actual:** `AudioPlaybackService` siempre asigna el ícono de la app (`getAppArtwork()`) a `METADATA_KEY_ALBUM_ART`.
- **Solución técnica:**
  - Extraer `MediaMetadataRetriever.embeddedPicture` en un hilo de fondo (escalado seguro a máx. `512×512` con `BitmapFactory.Options.inSampleSize` para evitar OOM, cacheado por `trackId`).
  - Asignar el bitmap real a `METADATA_KEY_ALBUM_ART` y `METADATA_KEY_DISPLAY_ICON` (con fallback a `getAppArtwork()` si el archivo no tiene carátula).
  - Beneficio extra: Android Auto adapta dinámicamente el color de fondo del reproductor a la carátula de la canción.

---

## Prioridad 2 — Experiencia avanzada en pantalla del vehículo

### 5. Pestañas superiores ampliadas (hasta 4) con íconos vectoriales
- **Estado actual:** 2 pestañas de solo texto (`Cola Actual` y `Carpetas`).
- **Solución técnica:**
  - Agregar pestañas raíz en `onLoadChildren(ROOT_ID)`:
    1. **Cola Actual** (`QUEUE_4ALL`)
    2. **Carpetas** (`FOLDERS_4ALL`)
    3. **Artistas** (`ARTISTS_4ALL` → agrupa `autoQueue` por `artist`)
    4. **Reproducir Aleatorio** (`SHUFFLE_ALL_4ALL` → acción directa o lista mezclada)
  - Asociar íconos vectoriales claros en `MediaDescriptionCompat.Builder().setIconUri(...)` o `setIconBitmap(...)`.

### 6. Búsqueda y reproducción por voz (*"Ok Google, pon..."*)
- **Problema actual:** No está habilitado `PlaybackStateCompat.ACTION_PLAY_FROM_SEARCH`.
- **Solución técnica:**
  - Agregar `ACTION_PLAY_FROM_SEARCH` en `updatePlaybackState()`.
  - Implementar `onPlayFromSearch(query: String?, extras: Bundle?)` buscando coincidencias normalizadas (sin tildes, case-insensitive) por título, artista o carpeta en `autoQueue`. Si `query` está vacío, reanudar reproducción o iniciar aleatorio.

---

## Checklist de QA en vehículo / Desktop Head Unit (DHU)
- [ ] Conectar teléfono bloqueado sin abrir la app → verificar que `Cola Actual` y `Carpetas` muestran las canciones cacheadas.
- [ ] Tocar una canción desde la pestaña `Carpetas` y desde el botón `Cola` dentro de *Reproduciendo ahora* (`onSkipToQueueItem`).
- [ ] Probar botones `Shuffle` y `Repeat` en la pantalla del carro y verificar que su ícono cambia en vivo y se sincroniza con el widget y la app.
- [ ] Verificar que una pista MP3/FLAC con cover art muestra su carátula real en el carro y una sin cover art muestra el ícono de `Reproductor 4All`.
- [ ] Probar comando de voz *"Ok Google, pon [canción/artista] en Reproductor 4All"*.
- [ ] Verificar que pausar manualmente, recibir una indicación de Google Maps/Waze o llamada telefónica respeta el `AudioFocus` sin auto-reanudar si estaba pausado.

