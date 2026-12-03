export type StickerPackId =
  | "sparkles"
  | "washi"
  | "botanical"
  | "minimal"
  | "travel"
  | "dates"
  | "labels"
  | "arrows";

export interface VectorSticker {
  id: string;
  pack: StickerPackId;
  name: string;
  viewBox: string;
  paths: { d: string; fill?: string; stroke?: string; strokeWidth?: number }[];
}

/**
 * 100% Original Hand-Crafted Vector SVG Stickers (< 15 KB total, zero copyright risk).
 */
export const STICKERS_CATALOG: VectorSticker[] = [
  // Sparkles & Stars
  {
    id: "st_sparkle_4",
    pack: "sparkles",
    name: "Destello",
    viewBox: "0 0 64 64",
    paths: [
      { d: "M32 4 L37 27 L60 32 L37 37 L32 60 L27 37 L4 32 L27 27 Z", fill: "#FBBF24" },
    ],
  },
  {
    id: "st_sparkle_trio",
    pack: "sparkles",
    name: "Brillos",
    viewBox: "0 0 64 64",
    paths: [
      { d: "M26 8 L30 22 L44 26 L30 30 L26 44 L22 30 L8 26 L22 22 Z", fill: "#FFFFFF" },
      { d: "M48 36 L50 44 L58 46 L50 48 L48 56 L46 48 L38 46 L46 44 Z", fill: "#2DD4BF" },
    ],
  },
  {
    id: "st_moon",
    pack: "sparkles",
    name: "Luna",
    viewBox: "0 0 64 64",
    paths: [
      { d: "M44 40 A18 18 0 1 1 28 12 A14 14 0 0 0 44 40 Z", fill: "#FDE68A" },
    ],
  },

  // Washi & Vintage Tape
  {
    id: "st_washi_teal",
    pack: "washi",
    name: "Cinta Teal",
    viewBox: "0 0 120 36",
    paths: [
      { d: "M4 6 L116 4 L112 32 L8 30 Z", fill: "#2DD4BF" },
    ],
  },
  {
    id: "st_washi_cream",
    pack: "washi",
    name: "Cinta Crema",
    viewBox: "0 0 120 36",
    paths: [
      { d: "M6 8 L114 4 L116 28 L4 32 Z", fill: "#FEF3C7" },
    ],
  },

  // Botanical
  {
    id: "st_leaf",
    pack: "botanical",
    name: "Hoja",
    viewBox: "0 0 64 64",
    paths: [
      { d: "M12 52 C14 22 34 10 54 10 C54 30 42 50 12 52 Z", fill: "#10B981" },
      { d: "M12 52 L44 20", stroke: "#FFFFFF", strokeWidth: 2.5 },
    ],
  },
  {
    id: "st_flower",
    pack: "botanical",
    name: "Flor",
    viewBox: "0 0 64 64",
    paths: [
      { d: "M32 10 C38 10 40 22 32 28 C24 22 26 10 32 10 Z", fill: "#F9A8D4" },
      { d: "M32 54 C38 54 40 42 32 36 C24 42 26 54 32 54 Z", fill: "#F9A8D4" },
      { d: "M10 32 C10 26 22 24 28 32 C22 40 10 38 10 32 Z", fill: "#F9A8D4" },
      { d: "M54 32 C54 26 42 24 36 32 C42 40 54 38 54 32 Z", fill: "#F9A8D4" },
      { d: "M32 26 A6 6 0 1 0 32 38 A6 6 0 1 0 32 26 Z", fill: "#FBBF24" },
    ],
  },

  // Minimal Hearts & Doodles
  {
    id: "st_heart_line",
    pack: "minimal",
    name: "Corazón",
    viewBox: "0 0 64 64",
    paths: [
      { d: "M32 54 L12 34 C4 26 6 14 16 12 C23 10 29 15 32 21 C35 15 41 10 48 12 C58 14 60 26 52 34 Z", fill: "#FB7185" },
    ],
  },
  {
    id: "st_wave",
    pack: "minimal",
    name: "Onda",
    viewBox: "0 0 100 32",
    paths: [
      { d: "M4 16 Q16 4 28 16 T52 16 T76 16 T96 16", stroke: "#FFFFFF", strokeWidth: 4, fill: "none" },
    ],
  },

  // Travel & Coffee
  {
    id: "st_sun",
    pack: "travel",
    name: "Sol",
    viewBox: "0 0 64 64",
    paths: [
      { d: "M32 18 A14 14 0 1 0 32 46 A14 14 0 1 0 32 18 Z", fill: "#F59E0B" },
      { d: "M32 4 V12 M32 52 V60 M4 32 H12 M52 32 H60 M12 12 L18 18 M46 46 L52 52 M52 12 L46 18 M18 46 L12 52", stroke: "#F59E0B", strokeWidth: 3.5 },
    ],
  },
  {
    id: "st_pin",
    pack: "travel",
    name: "Ubicación",
    viewBox: "0 0 64 64",
    paths: [
      { d: "M32 6 C20 6 12 15 12 26 C12 40 32 58 32 58 C32 58 52 40 52 26 C52 15 44 6 32 6 Z", fill: "#2DD4BF" },
      { d: "M32 19 A7 7 0 1 0 32 33 A7 7 0 1 0 32 19 Z", fill: "#09090B" },
    ],
  },

  // Retro Dates & Stamps
  {
    id: "st_stamp_ring",
    pack: "dates",
    name: "Sello 35mm",
    viewBox: "0 0 80 80",
    paths: [
      { d: "M40 8 A32 32 0 1 0 40 72 A32 32 0 1 0 40 8 Z", stroke: "#FFFFFF", strokeWidth: 3, fill: "none" },
      { d: "M40 16 A24 24 0 1 0 40 64 A24 24 0 1 0 40 16 Z", stroke: "#2DD4BF", strokeWidth: 2, fill: "none" },
    ],
  },

  // Labels & Frames
  {
    id: "st_badge",
    pack: "labels",
    name: "Etiqueta",
    viewBox: "0 0 110 44",
    paths: [
      { d: "M12 6 H98 A8 8 0 0 1 106 14 V30 A8 8 0 0 1 98 38 H12 A8 8 0 0 1 4 30 V14 A8 8 0 0 1 12 6 Z", fill: "#18181B", stroke: "#2DD4BF", strokeWidth: 2.5 },
    ],
  },

  // Arrows & Underlines
  {
    id: "st_arrow",
    pack: "arrows",
    name: "Flecha",
    viewBox: "0 0 80 40",
    paths: [
      { d: "M8 20 H66 M52 8 L68 20 L52 32", stroke: "#FFFFFF", strokeWidth: 4, fill: "none" },
    ],
  },
];

