export interface AppWidgetInfo {
  id: string;
  slug: string;
  size: string;
  image: string;
  name: { es: string; en: string };
  desc: { es: string; en: string };
}

export const APP_WIDGETS: AppWidgetInfo[] = [
  {
    id: 'reproductor-5x1',
    slug: 'reproductor-4all',
    size: '5×1',
    image: '/widgets/reproductor-5x1.webp',
    name: { es: 'Reproductor 4All (Compacto)', en: 'Music Player 4All (Compact)' },
    desc: {
      es: 'Barra interactiva completa: Aleatorio, Anterior, Play/Pausa, Siguiente y Repetir.',
      en: 'Full interactive bar: Shuffle, Previous, Play/Pause, Next, and Repeat.',
    },
  },
  {
    id: 'reproductor-4x2',
    slug: 'reproductor-4all',
    size: '4×2',
    image: '/widgets/reproductor-4x2.webp',
    name: { es: 'Reproductor 4All (Mediano)', en: 'Music Player 4All (Medium)' },
    desc: {
      es: 'Tarjeta mediana con título a 2 líneas, artista y controles amplios sin despertar JS.',
      en: 'Medium card with 2-line track title, artist metadata, and spacious playback controls.',
    },
  },
  {
    id: 'festivos-4x1',
    slug: 'festivos-4all',
    size: '4×1',
    image: '/widgets/festivos-4x1.webp',
    name: { es: 'Próximo Festivo', en: 'Next Holiday' },
    desc: {
      es: 'Cuenta regresiva automática al próximo día festivo sin gastar batería.',
      en: 'Automatic countdown to the upcoming holiday with zero background battery drain.',
    },
  },
  {
    id: 'festivos-cal-4x3',
    slug: 'festivos-4all',
    size: '4×3',
    image: '/widgets/festivos-cal-4x3.webp',
    name: { es: 'Calendario Mensual Multi-País', en: 'Monthly Multi-Country Calendar' },
    desc: {
      es: 'Calendario navegable hasta 3 años adelante con colores y leyenda por país.',
      en: 'Navigable calendar up to 3 years ahead with country color-coding and legend.',
    },
  },
  {
    id: 'apuntes-4x2',
    slug: 'apuntes-4all',
    size: '4×2',
    image: '/widgets/apuntes-4x2.webp',
    name: { es: 'Apuntes 4All (Lista + Nota Rápida)', en: 'Notes 4All (Recent + Quick Note)' },
    desc: {
      es: 'Últimas 2 notas públicas + botón "+ Nota Rápida" (nunca expone notas cifradas).',
      en: 'Latest 2 public notes + "+ Quick Note" shortcut (never exposes encrypted notes).',
    },
  },
  {
    id: 'apuntes-pinned-2x2',
    slug: 'apuntes-4all',
    size: '2×2',
    image: '/widgets/apuntes-pinned-2x2.webp',
    name: { es: 'Nota Fijada (Post-it)', en: 'Pinned Note (Sticky)' },
    desc: {
      es: 'Tarjeta compacta 2×2 con hasta 5 líneas visibles de tu nota principal.',
      en: 'Compact 2×2 card displaying up to 5 visible lines of your top public note.',
    },
  },
  {
    id: 'enfoque-4x1',
    slug: 'enfoque-4all',
    size: '4×1',
    image: '/widgets/enfoque-4x1.webp',
    name: { es: 'Pomodoro Interactivo', en: 'Interactive Pomodoro' },
    desc: {
      es: 'Cronómetro regresivo nativo con botones Iniciar/Pausar y Reiniciar directo en escritorio.',
      en: 'Native countdown chronometer with Start/Pause and Reset directly on your home screen.',
    },
  },
  {
    id: 'lupa-4x1',
    slug: 'lupa-4all',
    size: '4×1',
    image: '/widgets/lupa-4x1.webp',
    name: { es: 'Lupa y Linterna', en: 'Magnifier & Flashlight' },
    desc: {
      es: 'Acceso en 1 toque a la lupa y encendido/apagado directo de linterna LED.',
      en: '1-tap magnifier launch plus direct hardware LED flashlight ON/OFF toggle.',
    },
  },
  {
    id: 'lupa-torch-1x1',
    slug: 'lupa-4all',
    size: '1×1',
    image: '/widgets/lupa-torch-1x1.webp',
    name: { es: 'Linterna Directa (1×1)', en: 'Direct Flashlight (1×1)' },
    desc: {
      es: 'Interruptor ultra compacto 1×1 sincronizado con la linterna hardware.',
      en: 'Ultra-compact 1×1 hardware flashlight toggle synced with the 4×1 widget.',
    },
  },
  {
    id: 'notas-voz-4x1',
    slug: 'notas-voz-4all',
    size: '4×1',
    image: '/widgets/notas-voz-4x1.webp',
    name: { es: 'Grabación Rápida de Voz', en: 'Quick Voice Recording' },
    desc: {
      es: 'Muestra tu última nota de voz + botón directo "● Grabar" que inicia grabación al instante.',
      en: 'Shows latest voice memo + direct "● Record" button that starts recording immediately.',
    },
  },
  {
    id: 'qr-4x1',
    slug: 'qr-4all',
    size: '4×1',
    image: '/widgets/qr-4x1.webp',
    name: { es: 'Escáner y Creador QR', en: 'QR Scanner & Creator' },
    desc: {
      es: 'Dos accesos instantáneos: Escanear QR (cámara) y + Crear QR (generador).',
      en: 'Two instant shortcuts: Scan QR (camera) and + Create QR (generator).',
    },
  },
  {
    id: 'azar-4x1',
    slug: 'azar-4all',
    size: '4×1',
    image: '/widgets/azar-4x1.webp',
    name: { es: 'Decisión Rápida (Moneda y Dado)', en: 'Quick Decision (Coin & Dice)' },
    desc: {
      es: 'Lanza Moneda (Cara/Cruz) o Dado (1–6) directamente en el escritorio sin abrir la app.',
      en: 'Flip a Coin or roll a 1–6 Die directly on your home screen without opening the app.',
    },
  },
  {
    id: 'medicinas-4x2',
    slug: 'medicinas-4all',
    size: '4×2',
    image: '/widgets/medicinas-4x2.webp',
    name: { es: 'Medicinas 4All (4×2 Compacto)', en: 'Meds 4All (4×2 Compact)' },
    desc: {
      es: 'Lista scrolleable con todas las tomas de hoy, botón "✓", formato 12h/24h, citas de la semana y modo discreto automático.',
      en: 'Scrollable list of today’s doses with "✓" quick check, 12h/24h format, weekly appointments footer, and automatic discreet mode.',
    },
  },
  {
    id: 'medicinas-5x3',
    slug: 'medicinas-4all',
    size: '5×3',
    image: '/widgets/medicinas-4x2.webp',
    name: { es: 'Medicinas 4All Grande (5×3)', en: 'Meds 4All Large (5×3)' },
    desc: {
      es: 'Versión expandida de ancho completo con scroll, tomas en horario 12h/24h, botón "✓" y citas médicas fijas abajo.',
      en: 'Full-width expanded scrollable card with 12h/24h times, quick "✓" check, and pinned weekly appointments footer.',
    },
  },
  {
    id: 'ciclo-2x2',
    slug: 'ciclo-4all',
    size: '2×2',
    image: '/widgets/ciclo-2x2.webp',
    name: { es: 'Día de Ciclo Discreto (2×2)', en: 'Discreet Cycle Day (2×2)' },
    desc: {
      es: 'Tarjeta minimalista ultra discreta (solo día y contador neutro, sin palabras explícitas) con modo claro/oscuro automático.',
      en: 'Ultra-discreet minimalist card (only day and neutral counter, zero explicit labels) with automatic dark/light theming.',
    },
  },
];

export function getWidgetsForApp(slug: string): AppWidgetInfo[] {
  return APP_WIDGETS.filter((w) => w.slug === slug);
}

