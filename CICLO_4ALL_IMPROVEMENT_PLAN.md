# Plan de Mejora — Ciclo 4All (`v1.1.0+`)

> **Origen:** Benchmarking competitivo de **`Mi Calendario Menstrual, Regla`** (`com.popularapp.periodcalendar`, Simple Design — 35 pantallas analizadas + entrevista con usuaria real) contrastado 1 a 1 contra la arquitectura actual de `apps/ciclo-4all` (`v1.0.0`).
>
> **Objetivo:** Alcanzar una experiencia visualmente amable, rápida e intuitiva desde el primer segundo (onboarding, colores en calendario, auditoría en 1 toque, íconos vectoriales y gráficas claras), **conservando intactas nuestras ventajas diferenciales:** 0 anuncios, 0 cuentas, 0 permiso `INTERNET`, biometría nativa, `FLAG_SECURE`, respaldo cifrado AES-GCM, widget discreto 2×2 y 26 idiomas.

---

## 1. Diagnóstico: Qué ya tenemos mejor vs. Qué nos falta

### Ventajas actuales de `Ciclo 4All` (NO perder)
- **Privacidad verificable:** Sin `android.permission.INTERNET`, sin nube, sin paywall ni banners de anuncios.
- **Seguridad nativa:** Bloqueo biométrico + `FLAG_SECURE` anti-capturas + respaldo local cifrado AES-GCM (`cycleCrypto.ts`).
- **Honestidad estadística:** Manejo seguro de ciclos irregulares (`isIrregular` + rangos reales) y manchado (`spotting`) que nunca reinicia el ciclo por error.
- **Utilidad real:** Widget nativo 2×2 100% discreto (`widgetSync.ts`) y exportación a Reporte Médico PDF (`medicalPdfGenerator.ts`).

### Brechas detectadas frente a la app de referencia
1. **Primera impresión vacía:** Hoy `useCycleStore.ts` arranca con `dayLogs: {}` y sin onboarding; la usuaria ve un calendario en blanco sin proyecciones.
2. **Proyección limitada a 1 solo ciclo:** `CalendarTab.tsx` solo marca `nextPeriodMinDate`, no proyecta 3–6 meses ni muestra el **día del ciclo** en cada casilla ni el **día estimado de ovulación**.
3. **Auditoría lenta:** No existe un botón rápido `Cambiar / Ajustar período` con selección múltiple por círculos (`✓1, ✓2, ✓3...`), y `togglePeriodToday()` solo marca 1 día en vez de proyectar/ajustar el bloque completo del período.
4. **Registro diario solo texto y catálogo reducido:** Hoy hay 16 síntomas en texto plano (4 grupos) sin íconos ni tira semanal superior para editar varios días seguidos.
5. **Análisis sin gráficas:** `HistoryMedicalTab.tsx` muestra KPIs y lista, pero faltan barras visuales de los últimos 6 ciclos con línea de promedio (`PROM.`) y variación.
6. **Recordatorios locales pendientes de cableado nativo:** `CycleSettings` ya guarda `reminderEnabled` / `reminderDaysBefore` / `reminderText`, pero falta el programador local en dispositivo (sin internet ni push).

---

## 2. Qué SÍ Adaptar (Plan en 3 Fases)

### Fase A — Onboarding, Calendario Multi-Mes con Colores y Auditoría Rápida *(Prioridad Alta)*

- [x] **A1. Wizard de Onboarding en 4 pasos (solo en primer uso):**
  - **Migración segura:** Si la usuaria ya tiene datos en `@ciclo4all_v1` (`Object.keys(dayLogs).length > 0`), marcar `onboardingCompleted: true` automáticamente y omitir el wizard sin perder datos.
  - **Paso 1/4:** *¿Cuántos días suele durar tu período?* (selector 2–10 días, default `5`, enlace *"No estoy segura"* + sello de privacidad local).
  - **Paso 2/4:** *¿Cuántos días suele durar tu ciclo?* (selector 21–45 días, default `28`, enlace *"No estoy segura"*).
  - **Paso 3/4:** *¿Cuál es la fecha de inicio de tu último período?* (selector rápido día/mes/año + *"No estoy segura"*).
  - **Paso 4/4:** *Recordatorios locales discretos* (vista previa de notificación *"Tu ciclo está previsto en 2 días"* + botón **Activar** / **Ahora no**).
  - **Pre-carga inmediata:** Si ingresó fecha en Paso 3, crear en `useCycleStore.ts` la acción `seedInitialPeriod(startDate, periodLength)` que registra los días de ese último período (hasta hoy si está en curso) para que el calendario abra **ya pintado** con proyecciones.

- [x] **A2. Motor matemático ampliado (`apps/ciclo-4all/src/utils/cycleMath.ts`):**
  - Añadir `lutealPhaseLength` (default `14` días, editable `10–18`) y `autoAdjustPrediction` (boolean, default `true`) en `CycleSettings`.
  - Calcular `ovulationDate` (`nextPeriodStart - lutealPhaseLength`) además de `fertileStartDate` / `fertileEndDate`.
  - Crear `projectFutureCycles(stats, settings, monthsAhead = 6)` que devuelva por fecha (`YYYY-MM-DD`):
    - `isPredictedPeriod`, `isFertile`, `isOvulation` y **`cycleDayNumber`** (para pintar el numerito superior derecho `1..28` en cada celda del calendario).
  - Mantener nuestra honestidad con ciclos irregulares (`isIrregular` muestra el rango estimado sin fingir exactitud falsa).

- [x] **A3. Calendario visual con código de colores y semana configurable (`CalendarTab.tsx`):**
  - **Diseño de celda:** Número del mes centrado + **día del ciclo en pequeño** en la esquina superior derecha + mini indicador de síntomas/notas/ovulación.
  - **Paleta semántica (compatible con `AGENTS.md` Zinc + Teal y modo `dark:`):**
    - Acento de app / navegación / controles: **Teal** (`#0F766E` / `#2DD4BF`).
    - Período real registrado: **Rosa/Coral intenso** (`bg-rose-500/90` con texto blanco).
    - Período predicho (próximos 6 meses): **Rosa pastel suave** (`bg-rose-100 dark:bg-rose-950/40` con número `rose-600`).
    - Ventana fértil (cuando está activa): **Ámbar/Amarillo suave** (`bg-amber-100/80 dark:bg-amber-950/35`) + mini ícono `Sprout`.
    - Día estimado de ovulación: **Punto/ícono naranja** (`amber-600`/`orange-500`).
  - **Inicio de semana:** Permitir **Lunes** (estándar LatAm/Europa) o **Domingo** en Ajustes (`weekStartsOnMonday: true` por defecto).
  - **Resumen inferior al tocar cualquier día:** Fecha seleccionada + *"Día X del ciclo"* (o *"Día X predicho"*) + botón **`Cambiar`** + acceso rápido a notas/síntomas del día.

- [x] **A4. Modal de Auditoría Rápida (`Cambiar / Ajustar período`):**
  - Vista de calendario vertical limpia con encabezado *"Toca la fecha para ajustar tu período"*.
  - Cada día seleccionable muestra un **círculo vacío** o un **círculo rosa con check + número de día (`✓1, ✓2, ✓3, ✓4...`)**.
  - Acción atómica `batchUpdatePeriodDates(datesToAdd, datesToRemove)` en `useCycleStore.ts` con botón **`Guardar`** fijo abajo (con padding seguro `pb-14` para barra de navegación Android), recalculando de inmediato todas las proyecciones y sincronizando el widget 2×2.

---

### Fase B — Pantalla "Hoy", Hoja de Registro Diario e Íconos Híbridos

- [x] **B1. Rediseño de la pestaña `Hoy` (`MainScreen.tsx`):**
  - **Hero claro:** Estado actual (`Período · Día X` o `Próximo período en X días` + fecha estimada) + botón principal **`Inicio del período`** / **`Fin del período`** (al pulsar *Inicio*, ofrece pre-marcar `defaultPeriodLength` días o solo hoy; al pulsar *Fin*, cierra el período en esa fecha).
  - **Barra horizontal de Timeline del ciclo:** Línea de progreso coloreada (período → fase folicular → ventana fértil + ícono ovulación → fase lútea) con marcador flotante **`Hoy`**.
  - **Tarjetas resumidas deslizables (horizontal):**
    1. `Día del ciclo` (con anillo SVG ligero).
    2. `Próx. fértil` (ocultable si `showFertileWindow === false`).
    3. `Ovulación` (ocultable si `showFertileWindow === false`).
    4. `Próx. período`.
  - Indicador opcional de probabilidad fértil (*Baja / Media / Alta*) únicamente cuando `showFertileWindow` está activado.

- [x] **B2. Hoja de Registro Diario (`+` central / tap en día) con tira semanal:**
  - **Tira semanal superior (`Lun ... Dom`)** con el día activo resaltado y días de período en rosa, para moverse entre días sin cerrar la hoja.
  - **Bloques en tarjetas:**
    1. **Período** (`Inicio` / `Fin` + acceso rápido a `Cambiar`) y **Sangrado** (`Manchado`, `Ligero`, `Medio`, `Abundante`, `Muy abundante`).
    2. **Notas del día**.
    3. **Síntomas ampliados** (compatibles con las claves actuales + nuevos opcionales):
       - *Dolor / Cabeza / Cuerpo:* `cramps`, `headache`, `migraine`, `backache`, `lower_back`, `tender_breasts`, `bloating`, `constipation`, `nausea`, `acne`, `cravings`, `ovulation_pain`.
       - *Ánimo / Mental:* `calm`, `happy`, `anxious`, `irritable`, `sensitive`, `mood_swings`, `stressed`.
       - *Energía / Sueño:* `high_energy`, `medium_energy`, `low_energy`, `fatigue`, `insomnia`, `good_sleep`.
       - *Moco cervical / Fluido (opcional):* `dry`, `sticky`, `creamy`, `watery`, `egg_white`.
    4. **Módulos opcionales (ocultables en Ajustes → "Mostrar/ocultar opciones"):**
       - `Test de ovulación` (`Positiva` / `Negativa`) y `Prueba de embarazo` (`Positiva` / `Línea tenue` / `Negativa`).
       - `Temperatura basal` (°C / °F) y `Peso` (kg / lb).
       - `Beber agua` (meta diaria editable, ej. `0 / 2000 ml`, botones rápidos de vaso `+250/+300 ml`).
       - `Vida sexual` (protegida / sin protección) y `Autoexamen de mamas` (`Todo en orden`, `Congestión`, `Dolor`, `Bulto`, etc.) — **desactivados u ocultables con 1 toque** para adolescentes o uso discreto.

- [x] **B3. Sistema Híbrido de Íconos (0 KB de dependencias externas):**
  - Respetando `AGENTS.md` (sin emojis genéricos, sin packs PNG pesados que inflen el APK):
    1. **`lucide-react-native` (~80% de opciones):** `Droplet`, `Droplets`, `GlassWater`, `Sprout`, `Smile`, `Frown`, `Meh`, `Heart`, `Zap`, `BatteryLow`, `BatteryMedium`, `BatteryFull`, `Moon`, `Thermometer`, `Scale`, `Pill`, `Activity`, `Flame`, `Calendar`, `ShieldCheck`.
    2. **10–12 mini-SVGs vectoriales propios (`apps/ciclo-4all/src/components/CycleIcons.tsx`, `< 2 KB` en total usando `react-native-svg` ya incluido):**
       - Intensidad de sangrado (1, 2, 3 y 4 gotas progresivas).
       - Tiras reactivas de test (1 línea negativa, línea tenue, 2 líneas positivas).
       - 5 íconos vectoriales simples de moco cervical (seca, pegajosa, cremosa, acuosa, clara de huevo).
       - Íconos limpios y discretos para dolor pélvico/calambres y autoexamen.
    3. **Badges circulares pastel por categoría** (`bg-rose-100 dark:bg-rose-950/50`, `bg-violet-100`, `bg-emerald-100`, `bg-amber-100`, `bg-sky-100`) con borde resaltado al seleccionar.

- [x] **B4. Sistema de 7 Temas de Color (todos en Modo Claro + Oscuro, 0 KB extra):**
  - **Tema por defecto:** `Teal 4All` (mantiene la identidad oficial de Utilidades 4All al instalar por primera vez).
  - **7 paletas seleccionables en Ajustes → Tema** (cada una con variante `light` y `dark` sobre base Zinc para garantizar contraste legible):
    1. **Teal 4All** *(Por defecto — verde azulado clásico)*
    2. **Rosa Pastel** *(suave y cálido)*
    3. **Lavanda / Morado Claro** *(lila relajante)*
    4. **Morado Profundo / Ciruela** *(elegante, alto contraste)*
    5. **Azul Pastel** *(cielo sereno y discreto)*
    6. **Coral / Durazno** *(luminoso y amigable)*
    7. **Salvia / Menta** *(verde botánico tranquilo)*
  - **Regla de contraste:** El tema personaliza botones principales, tabs, anillos y acentos de tarjetas, asegurando siempre diferenciación clara entre *Período*, *Ventana fértil* y *Ovulación* en el calendario.
  - Se guarda `themeId` en `CycleSettings` (incluido en el respaldo cifrado AES-GCM).

- [ ] **B5. Recordatorios locales reales (100% offline, sin push):**
  - Implementar programación real en dispositivo (notificación local Android vía `AlarmManager` / módulo nativo ligero, como en `medicinas-4all`) para:
    - Aviso previo de período (`reminderDaysBefore` días antes, con texto discreto personalizable).
    - Aviso opcional de ventana fértil / ovulación (solo si `showFertileWindow` está activo).
    - Recordatorio opcional de pastilla/anticonceptivo (hora diaria).
  - Incluir botón en Ajustes para verificar permisos de notificaciones y optimización de batería (*"Asegura la llegada de recordatorios"*).

---

### Fase C — Gráficas de Análisis, Modo Simple/Embarazo y Reporte Médico Mejorado

- [x] **C1. Gráficas visuales en `Análisis` (`HistoryMedicalTab.tsx`):**
  - **Gráfica de barras (últimos 6 ciclos)** con línea horizontal `PROM.` y etiqueta `Normal` / `Irregular` para:
    - **Duración del ciclo** (con variación vs. ciclo anterior, ej. `-2 días`).
    - **Duración del período**.
  - Si hay `< 3` ciclos registrados, mostrar mensaje claro *"Registra 3 períodos para desbloquear tendencias completas"* (con vista limpia, sin datos falsos confusos).
  - **Cronología anual expandible** (año → lista de ciclos con puntos de color, duración y botón `Cambiar` / excluir ciclo atípico).

- [x] **C2. Personalización avanzada y Módulos opcionales (100% local):**
  - **Objetivo (`Mi objetivo`):** `Seguir mi período` (modo limpio por defecto) vs. `Seguir fertilidad / ovulación` (activa ventana fértil, ovulación, moco cervical y temperatura) vs. `Modo Embarazo` (pausa predicciones de regla y muestra contador de semanas).
  - **Mostrar/ocultar opciones:** Interruptores para ocultar módulos que la usuaria no necesite (vida sexual, agua, peso, temperatura, autoexamen, fertilidad).
  - **Unidades:** `°C / °F`, `kg / lb`, `ml / oz`.

- [x] **C3. Sincronización de Reporte Médico PDF, Respaldo Cifrado y 26 Idiomas:**
  - Actualizar `medicalPdfGenerator.ts` para incluir las nuevas métricas relevantes (fase lútea, síntomas ampliados, notas, temperatura si existe).
  - Garantizar retrocompatibilidad total en `restoreFromBackup` (`cycleCrypto.ts`) con respaldos `.4allcycle` de `v1.0.0`.
  - Traducir **100% de las nuevas claves** en los **26 idiomas** de `packages/i18n/locales/*.json` (paridad exacta, UTF-8 sin BOM, cero strings hardcodeados).

---

## 3. Qué NO Adaptar (Descartado por Filosofía 4All)

- ❌ **Login, cuentas y sincronización en la nube:** Rompe el pilar 100% Offline-First y cero permiso `INTERNET`. Nuestro respaldo local cifrado AES-GCM ya resuelve migración de teléfono sin exponer datos íntimos a servidores.
- ❌ **"Modo Compañero / Invitar a un socio" online:** Requiere servidores externos y cuentas.
- ❌ **Foro comunitario integrado:** Requiere internet, cuentas y moderación.
- ❌ **Mascota animada con tienda/ropa (`gato`) y sección "Autocuidado" con fotos stock y audios pesados:** Inflan el APK en decenas de MB y distraen del propósito principal. *(Si a futuro se quieren sonidos relajantes, ya existe `Enfoque 4All`).*
- ❌ **Banners publicitarios, suscripciones y paywalls (`$13.500`):** Cero anuncios es nuestra mayor ventaja competitiva.
- ❌ **Botones de telemetría online, reporte de bugs en red o calificación en tienda dentro de la app.**

---

## 4. Criterios de Verificación antes de Liberar `ciclo-4all v1.1.0`

- [ ] `aapt2 dump permissions` confirma **0 `INTERNET`**, **0 `LOCATION`**.
- [ ] Usuaria nueva completa Onboarding (4 pasos) en `< 20 segundos` y ve el calendario ya pintado con proyecciones a 6 meses.
- [ ] Usuaria existente (`v1.0.0`) actualiza sin perder historial y sin ver el onboarding de nuevo.
- [ ] Botón `Cambiar` permite sumar/quitar días de período y recalcula al instante calendario, timeline de `Hoy`, gráficas y widget 2×2.
- [ ] Todos los modales y pantallas respetan `SafeAreaView`, `dark:` mode y navegación de 3 botones en Android 13–16.
- [ ] Paridad exacta en los **26 archivos** de `packages/i18n/locales/*.json`.
