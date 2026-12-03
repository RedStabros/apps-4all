export type FilterCategoryId =
  | "portrait"
  | "film35"
  | "cinema"
  | "food"
  | "travel"
  | "bw"
  | "pastel"
  | "classic";

export interface GpuFilterParams {
  exposure: number;      // -1 .. 1
  contrast: number;      // -1 .. 1
  saturation: number;    // -1 .. 1
  vibrance: number;      // -1 .. 1
  temperature: number;   // -1 .. 1
  tint: number;          // -1 .. 1
  highlights: number;    // -1 .. 1
  shadows: number;       // -1 .. 1
  fade: number;          //  0 .. 0.4
  vignette: number;      //  0 .. 1
  grain: number;         //  0 .. 0.35
  skinSmooth: number;    //  0 .. 1
  skinBrighten: number;  //  0 .. 1
  blemishSoft: number;   //  0 .. 1
  sharpen: number;       //  0 .. 1
  bwMix: number;         //  0 .. 1
  shadowR: number;       // -0.35 .. 0.35
  shadowG: number;       // -0.35 .. 0.35
  shadowB: number;       // -0.35 .. 0.35
  highlightR: number;    // -0.35 .. 0.35
  highlightG: number;    // -0.35 .. 0.35
  highlightB: number;    // -0.35 .. 0.35
}

export interface FilterPreset {
  id: string;
  name: string;
  category: FilterCategoryId;
  swatch: string;
  params: Partial<GpuFilterParams>;
}

export const NEUTRAL_PARAMS: GpuFilterParams = {
  exposure: 0,
  contrast: 0,
  saturation: 0,
  vibrance: 0,
  temperature: 0,
  tint: 0,
  highlights: 0,
  shadows: 0,
  fade: 0,
  vignette: 0,
  grain: 0,
  skinSmooth: 0,
  skinBrighten: 0,
  blemishSoft: 0,
  sharpen: 0,
  bwMix: 0,
  shadowR: 0,
  shadowG: 0,
  shadowB: 0,
  highlightR: 0,
  highlightG: 0,
  highlightB: 0,
};

export function mergeFilterWithAdjustments(
  preset: FilterPreset | null,
  intensity: number,
  manual: GpuFilterParams
): GpuFilterParams {
  const k = Math.max(0, Math.min(1, intensity));
  const p = preset?.params || {};
  const clamp = (v: number, lo: number, hi: number) =>
    Math.max(lo, Math.min(hi, v));
  return {
    exposure: clamp((p.exposure || 0) * k + manual.exposure, -1, 1),
    contrast: clamp((p.contrast || 0) * k + manual.contrast, -1, 1),
    saturation: clamp((p.saturation || 0) * k + manual.saturation, -1, 1),
    vibrance: clamp((p.vibrance || 0) * k + manual.vibrance, -1, 1),
    temperature: clamp((p.temperature || 0) * k + manual.temperature, -1, 1),
    tint: clamp((p.tint || 0) * k + manual.tint, -1, 1),
    highlights: clamp((p.highlights || 0) * k + manual.highlights, -1, 1),
    shadows: clamp((p.shadows || 0) * k + manual.shadows, -1, 1),
    fade: clamp((p.fade || 0) * k + manual.fade, 0, 0.4),
    vignette: clamp((p.vignette || 0) * k + manual.vignette, 0, 1),
    grain: clamp((p.grain || 0) * k + manual.grain, 0, 0.35),
    skinSmooth: clamp((p.skinSmooth || 0) * k + manual.skinSmooth, 0, 1),
    skinBrighten: clamp((p.skinBrighten || 0) * k + manual.skinBrighten, 0, 1),
    blemishSoft: clamp((p.blemishSoft || 0) * k + manual.blemishSoft, 0, 1),
    sharpen: clamp((p.sharpen || 0) * k + manual.sharpen, 0, 1),
    bwMix: clamp((p.bwMix || 0) * k + manual.bwMix, 0, 1),
    shadowR: clamp((p.shadowR || 0) * k + manual.shadowR, -0.35, 0.35),
    shadowG: clamp((p.shadowG || 0) * k + manual.shadowG, -0.35, 0.35),
    shadowB: clamp((p.shadowB || 0) * k + manual.shadowB, -0.35, 0.35),
    highlightR: clamp((p.highlightR || 0) * k + manual.highlightR, -0.35, 0.35),
    highlightG: clamp((p.highlightG || 0) * k + manual.highlightG, -0.35, 0.35),
    highlightB: clamp((p.highlightB || 0) * k + manual.highlightB, -0.35, 0.35),
  };
}

/**
 * 92 Distinct, High-Impact, Copyright-Free Photographic Filters.
 * Calibrated with real split-toning (shadows vs highlights), film S-curve contrast,
 * and skin-aware beauty so every preset has an unmistakable signature look.
 */
export const FILTERS_CATALOG: FilterPreset[] = [
  // 1. PORTRAIT & BEAUTY (14)
  { id: "p_seda", name: "Seda", category: "portrait", swatch: "#F5E6DC", params: { exposure: 0.16, shadows: 0.32, contrast: -0.14, skinSmooth: 0.65, blemishSoft: 0.45, skinBrighten: 0.35, highlightR: 0.08, highlightG: 0.04 } },
  { id: "p_marfil", name: "Marfil", category: "portrait", swatch: "#F7EFE5", params: { exposure: 0.22, temperature: 0.14, saturation: -0.24, shadows: 0.28, skinSmooth: 0.55, skinBrighten: 0.4, fade: 0.08, highlightR: 0.07, highlightG: 0.05 } },
  { id: "p_durazno", name: "Durazno", category: "portrait", swatch: "#F8C8B0", params: { temperature: 0.34, tint: -0.1, vibrance: 0.32, shadows: 0.26, skinSmooth: 0.5, skinBrighten: 0.25, highlightR: 0.14, highlightG: 0.04, shadowR: 0.06 } },
  { id: "p_porcelana", name: "Porcelana", category: "portrait", swatch: "#EEF2F6", params: { exposure: 0.28, temperature: -0.18, contrast: -0.1, skinSmooth: 0.8, blemishSoft: 0.65, skinBrighten: 0.55, saturation: -0.18, shadowB: 0.08 } },
  { id: "p_brisa", name: "Brisa", category: "portrait", swatch: "#BAE6FD", params: { exposure: 0.2, temperature: -0.26, shadows: 0.32, vibrance: 0.22, skinSmooth: 0.45, shadowB: 0.1, highlightB: 0.08 } },
  { id: "p_estudio", name: "Estudio Pro", category: "portrait", swatch: "#71717A", params: { contrast: 0.36, sharpen: 0.5, skinSmooth: 0.45, blemishSoft: 0.35, highlights: -0.22, shadows: 0.2, vignette: 0.32 } },
  { id: "p_lino", name: "Lino", category: "portrait", swatch: "#D6C6B2", params: { temperature: 0.24, fade: 0.18, saturation: -0.32, shadows: 0.24, skinSmooth: 0.4, shadowR: 0.06, shadowG: 0.04 } },
  { id: "p_aura", name: "Aura Dorada", category: "portrait", swatch: "#FCD34D", params: { exposure: 0.18, temperature: 0.38, highlights: 0.18, fade: 0.1, skinSmooth: 0.55, blemishSoft: 0.5, highlightR: 0.14, highlightG: 0.09, highlightB: -0.06 } },
  { id: "p_crema", name: "Crema", category: "portrait", swatch: "#FDE68A", params: { exposure: 0.14, temperature: 0.28, contrast: -0.22, fade: 0.16, skinSmooth: 0.5, highlightR: 0.1, highlightG: 0.08 } },
  { id: "p_perla", name: "Perla Fría", category: "portrait", swatch: "#CBD5E1", params: { exposure: 0.24, saturation: -0.36, temperature: -0.14, shadows: 0.34, skinSmooth: 0.6, skinBrighten: 0.45, highlightB: 0.09 } },
  { id: "p_brillo", name: "Glow Selfie", category: "portrait", swatch: "#FDBA74", params: { exposure: 0.24, shadows: 0.36, contrast: -0.08, vibrance: 0.28, skinSmooth: 0.72, blemishSoft: 0.7, skinBrighten: 0.48, sharpen: 0.25 } },
  { id: "p_natural", name: "Natural HD", category: "portrait", swatch: "#A8A29E", params: { contrast: 0.18, vibrance: 0.26, shadows: 0.24, sharpen: 0.42, skinSmooth: 0.35, skinBrighten: 0.2 } },
  { id: "p_editorial", name: "Moda Vogue", category: "portrait", swatch: "#52525B", params: { contrast: 0.44, saturation: -0.28, temperature: -0.08, sharpen: 0.45, skinSmooth: 0.5, shadowB: 0.07, highlightR: 0.06, vignette: 0.36 } },
  { id: "p_rosado", name: "Rubor Rosa", category: "portrait", swatch: "#F9A8D4", params: { exposure: 0.16, tint: -0.26, temperature: 0.14, skinSmooth: 0.6, skinBrighten: 0.35, highlightR: 0.12, highlightB: 0.08 } },

  // 2. ANALOG FILM 35MM / KODAK & FUJI INSPIRED (15)
  { id: "f_ambar400", name: "Ámbar 400", category: "film35", swatch: "#D97706", params: { temperature: 0.36, shadows: 0.24, fade: 0.14, grain: 0.18, vibrance: 0.24, shadowR: 0.08, shadowG: 0.03, highlightR: 0.12, highlightG: 0.07 } },
  { id: "f_oro200", name: "Oro 200", category: "film35", swatch: "#EAB308", params: { temperature: 0.48, contrast: 0.26, saturation: 0.26, grain: 0.16, highlights: -0.14, highlightR: 0.16, highlightG: 0.1, highlightB: -0.08 } },
  { id: "f_verano98", name: "Verano 98", category: "film35", swatch: "#F59E0B", params: { temperature: 0.38, tint: 0.14, fade: 0.2, grain: 0.22, vignette: 0.28, shadowG: 0.06, highlightR: 0.14, highlightG: 0.08 } },
  { id: "f_bosque", name: "Fuji Bosque", category: "film35", swatch: "#15803D", params: { tint: 0.34, temperature: -0.12, contrast: 0.28, fade: 0.14, grain: 0.18, shadowG: 0.12, shadowB: 0.06, highlightG: 0.05 } },
  { id: "f_instant", name: "Instantánea", category: "film35", swatch: "#94A3B8", params: { fade: 0.26, temperature: 0.18, tint: 0.14, contrast: -0.14, vignette: 0.36, grain: 0.2, shadowB: 0.08, shadowG: 0.06, highlightR: 0.1, highlightG: 0.08 } },
  { id: "f_diario90", name: "Diario 90s", category: "film35", swatch: "#CA8A04", params: { temperature: 0.34, fade: 0.22, shadows: 0.18, saturation: -0.2, grain: 0.28, vignette: 0.3, shadowR: 0.08, shadowG: 0.05 } },
  { id: "f_mate", name: "Película Mate", category: "film35", swatch: "#78716C", params: { fade: 0.3, contrast: 0.22, saturation: -0.32, grain: 0.16, shadowB: 0.06, highlightR: 0.05 } },
  { id: "f_flash", name: "Flash 2000", category: "film35", swatch: "#27272A", params: { contrast: 0.48, exposure: 0.14, saturation: 0.16, vignette: 0.55, grain: 0.26, sharpen: 0.36 } },
  { id: "f_cam135", name: "Croma 135", category: "film35", swatch: "#EA580C", params: { temperature: 0.26, contrast: 0.36, saturation: 0.34, grain: 0.18, fade: 0.08, shadowB: 0.07, highlightR: 0.12 } },
  { id: "f_nostalgia", name: "Nostalgia", category: "film35", swatch: "#B45309", params: { temperature: 0.5, saturation: -0.34, fade: 0.24, vignette: 0.4, grain: 0.24, shadowR: 0.12, shadowG: 0.06 } },
  { id: "f_sepia", name: "Sepia Clásico", category: "film35", swatch: "#78350F", params: { bwMix: 0.88, temperature: 0.65, fade: 0.16, contrast: 0.2, grain: 0.18, shadowR: 0.12, shadowG: 0.05, highlightR: 0.14, highlightG: 0.08 } },
  { id: "f_grano", name: "Cromo Clásico", category: "film35", swatch: "#64748B", params: { contrast: 0.32, saturation: -0.28, temperature: -0.1, fade: 0.12, grain: 0.22, shadowB: 0.1, shadowG: 0.05, highlightR: 0.06 } },
  { id: "f_calido", name: "Cálido 35", category: "film35", swatch: "#FB923C", params: { temperature: 0.44, shadows: 0.22, highlights: -0.18, fade: 0.1, grain: 0.14, highlightR: 0.14, highlightG: 0.06 } },
  { id: "f_clasico", name: "Kodak Retrato", category: "film35", swatch: "#D6A87C", params: { contrast: 0.16, temperature: 0.22, saturation: -0.12, vibrance: 0.24, fade: 0.12, grain: 0.14, shadowG: 0.03, highlightR: 0.1, highlightG: 0.06 } },
  { id: "f_desechable", name: "Desechable", category: "film35", swatch: "#10B981", params: { tint: 0.26, contrast: 0.32, fade: 0.18, vignette: 0.42, grain: 0.3, shadowG: 0.1, shadowB: 0.06, highlightR: 0.1, highlightG: 0.08 } },

  // 3. CINEMA & MOOD (14)
  { id: "c_teal", name: "Teal & Naranja", category: "cinema", swatch: "#0F766E", params: { contrast: 0.38, temperature: 0.16, vibrance: 0.36, vignette: 0.36, shadowR: -0.12, shadowG: 0.08, shadowB: 0.16, highlightR: 0.18, highlightG: 0.08, highlightB: -0.1 } },
  { id: "c_dorada", name: "Hora Dorada", category: "cinema", swatch: "#F59E0B", params: { temperature: 0.56, exposure: 0.12, highlights: 0.16, shadows: 0.22, vibrance: 0.32, highlightR: 0.2, highlightG: 0.11, highlightB: -0.1 } },
  { id: "c_atardecer", name: "Atardecer", category: "cinema", swatch: "#F97316", params: { temperature: 0.52, tint: -0.22, contrast: 0.28, saturation: 0.28, vignette: 0.3, shadowR: 0.08, shadowB: 0.1, highlightR: 0.2, highlightG: 0.06 } },
  { id: "c_neon", name: "Cyberpunk", category: "cinema", swatch: "#7C3AED", params: { contrast: 0.46, saturation: 0.44, temperature: -0.32, tint: -0.34, vignette: 0.44, shadowR: 0.1, shadowB: 0.24, highlightR: 0.14, highlightB: 0.18 } },
  { id: "c_lluvia", name: "Lluvia Urbana", category: "cinema", swatch: "#334155", params: { temperature: -0.38, contrast: 0.34, saturation: -0.38, shadows: -0.16, vignette: 0.45, shadowB: 0.14, shadowG: 0.06 } },
  { id: "c_indie", name: "Cine Indie", category: "cinema", swatch: "#4D7C0F", params: { tint: 0.3, fade: 0.22, saturation: -0.28, contrast: 0.22, grain: 0.2, shadowG: 0.12, highlightR: 0.1, highlightG: 0.09 } },
  { id: "c_bosque", name: "Bosque Oscuro", category: "cinema", swatch: "#064E3B", params: { exposure: -0.18, contrast: 0.4, tint: 0.26, saturation: -0.24, vignette: 0.5, shadowG: 0.12, shadowB: 0.06 } },
  { id: "c_noche", name: "Noche Azul", category: "cinema", swatch: "#1E3A8A", params: { temperature: -0.54, exposure: -0.2, contrast: 0.36, vignette: 0.45, shadowB: 0.22, highlightB: 0.1 } },
  { id: "c_otono", name: "Otoño Intenso", category: "cinema", swatch: "#C2410C", params: { temperature: 0.54, contrast: 0.3, saturation: 0.22, vignette: 0.32, fade: 0.1, shadowR: 0.12, shadowG: 0.04, highlightR: 0.16, highlightG: 0.07 } },
  { id: "c_drama", name: "Drama Oscuro", category: "cinema", swatch: "#18181B", params: { exposure: -0.14, contrast: 0.52, saturation: -0.44, highlights: -0.22, vignette: 0.55, sharpen: 0.3 } },
  { id: "c_sombra", name: "Sombra Fría", category: "cinema", swatch: "#475569", params: { temperature: -0.36, shadows: -0.22, contrast: 0.3, fade: 0.16, shadowB: 0.16, shadowG: 0.05 } },
  { id: "c_halacion", name: "Halación Roja", category: "cinema", swatch: "#DC2626", params: { temperature: 0.38, highlights: 0.32, fade: 0.16, grain: 0.22, shadowR: 0.08, highlightR: 0.2, highlightG: 0.04 } },
  { id: "c_academia", name: "Dark Academia", category: "cinema", swatch: "#57361E", params: { exposure: -0.16, contrast: 0.34, temperature: 0.32, saturation: -0.32, fade: 0.14, vignette: 0.48, shadowR: 0.1, shadowG: 0.05 } },
  { id: "c_matrix", name: "Cine Verde", category: "cinema", swatch: "#166534", params: { contrast: 0.42, tint: 0.42, saturation: -0.22, vignette: 0.4, shadowG: 0.18, highlightG: 0.1 } },

  // 4. FOOD & CAFE (9)
  { id: "g_brunch", name: "Brunch", category: "food", swatch: "#FDBA74", params: { exposure: 0.2, temperature: 0.3, vibrance: 0.44, contrast: 0.22, sharpen: 0.38, highlightR: 0.1, highlightG: 0.06 } },
  { id: "g_espresso", name: "Espresso", category: "food", swatch: "#78350F", params: { exposure: -0.12, temperature: 0.38, contrast: 0.42, shadows: -0.2, vignette: 0.42, sharpen: 0.35, shadowR: 0.1, shadowG: 0.04 } },
  { id: "g_fresco", name: "Fresco HD", category: "food", swatch: "#22C55E", params: { exposure: 0.16, vibrance: 0.52, saturation: 0.18, contrast: 0.24, sharpen: 0.45, tint: 0.12 } },
  { id: "g_horneado", name: "Horneado", category: "food", swatch: "#D97706", params: { temperature: 0.46, contrast: 0.28, saturation: 0.32, shadows: 0.16, highlightR: 0.14, highlightG: 0.08 } },
  { id: "g_picnic", name: "Picnic", category: "food", swatch: "#84CC16", params: { exposure: 0.2, temperature: 0.24, vibrance: 0.42, shadows: 0.28, tint: 0.1 } },
  { id: "g_citrico", name: "Cítrico Pop", category: "food", swatch: "#FACC15", params: { exposure: 0.14, contrast: 0.34, saturation: 0.42, temperature: 0.22, sharpen: 0.35, highlightR: 0.12, highlightG: 0.1 } },
  { id: "g_tostado", name: "Tostado", category: "food", swatch: "#9A3412", params: { temperature: 0.44, contrast: 0.34, fade: 0.14, vignette: 0.32, shadowR: 0.12, shadowG: 0.04 } },
  { id: "g_mesa", name: "Mesa Cálida", category: "food", swatch: "#FB923C", params: { temperature: 0.36, shadows: 0.28, vibrance: 0.34, sharpen: 0.3, highlightR: 0.1, highlightG: 0.05 } },
  { id: "g_gourmet", name: "Gourmet Oscuro", category: "food", swatch: "#451A03", params: { exposure: -0.14, contrast: 0.46, vibrance: 0.38, temperature: 0.2, vignette: 0.48, sharpen: 0.42 } },

  // 5. TRAVEL, BEACH & LANDSCAPE (11)
  { id: "t_costa", name: "Costa Caribe", category: "travel", swatch: "#06B6D4", params: { temperature: -0.22, vibrance: 0.5, saturation: 0.18, contrast: 0.24, highlights: -0.2, shadowB: 0.12, highlightB: 0.08 } },
  { id: "t_medit", name: "Mediterráneo", category: "travel", swatch: "#0284C7", params: { exposure: 0.16, temperature: 0.12, vibrance: 0.52, contrast: 0.28, sharpen: 0.38, shadowB: 0.1, highlightR: 0.08 } },
  { id: "t_montana", name: "Montaña HDR", category: "travel", swatch: "#0F766E", params: { contrast: 0.38, temperature: -0.18, sharpen: 0.52, shadows: 0.26, highlights: -0.24, vibrance: 0.32 } },
  { id: "t_desierto", name: "Desierto", category: "travel", swatch: "#D97706", params: { temperature: 0.56, contrast: 0.3, fade: 0.14, highlights: -0.2, shadowR: 0.12, highlightR: 0.16, highlightG: 0.08 } },
  { id: "t_isla", name: "Isla Turquesa", category: "travel", swatch: "#14B8A6", params: { vibrance: 0.56, saturation: 0.22, exposure: 0.12, shadows: 0.26, shadowG: 0.08, shadowB: 0.12 } },
  { id: "t_cielo", name: "Cielo Claro", category: "travel", swatch: "#38BDF8", params: { exposure: 0.2, temperature: -0.28, contrast: 0.2, vibrance: 0.36, highlightB: 0.12 } },
  { id: "t_nordico", name: "Nórdico", category: "travel", swatch: "#64748B", params: { temperature: -0.4, saturation: -0.38, contrast: 0.28, fade: 0.16, shadowB: 0.14 } },
  { id: "t_tropical", name: "Velvia Pop", category: "travel", swatch: "#10B981", params: { saturation: 0.44, vibrance: 0.48, contrast: 0.32, temperature: 0.14, sharpen: 0.32 } },
  { id: "t_horizonte", name: "Horizonte", category: "travel", swatch: "#3B82F6", params: { contrast: 0.34, highlights: -0.28, shadows: 0.34, sharpen: 0.42, vibrance: 0.34 } },
  { id: "t_amanecer", name: "Amanecer", category: "travel", swatch: "#F472B6", params: { temperature: 0.34, tint: -0.24, exposure: 0.14, shadows: 0.26, vibrance: 0.32, highlightR: 0.16, highlightB: 0.1 } },
  { id: "t_bali", name: "Selva Bali", category: "travel", swatch: "#059669", params: { contrast: 0.3, temperature: 0.16, tint: 0.2, vibrance: 0.36, shadows: 0.18, shadowG: 0.1, highlightR: 0.1 } },

  // 6. EDITORIAL B&W (10)
  { id: "b_noir", name: "Noir", category: "bw", swatch: "#09090B", params: { bwMix: 1.0, contrast: 0.68, vignette: 0.52, shadows: -0.28, sharpen: 0.28 } },
  { id: "b_plata", name: "Plata Alta", category: "bw", swatch: "#D4D4D8", params: { bwMix: 1.0, exposure: 0.24, contrast: 0.22, shadows: 0.34, highlights: 0.12 } },
  { id: "b_calle", name: "Tri-X Calle", category: "bw", swatch: "#3F3F46", params: { bwMix: 1.0, contrast: 0.52, grain: 0.32, sharpen: 0.46, vignette: 0.24 } },
  { id: "b_editorial", name: "Editorial", category: "bw", swatch: "#52525B", params: { bwMix: 1.0, contrast: 0.36, fade: 0.16, vignette: 0.28, sharpen: 0.24 } },
  { id: "b_carbon", name: "Carbón", category: "bw", swatch: "#18181B", params: { bwMix: 1.0, exposure: -0.26, contrast: 0.62, vignette: 0.6 } },
  { id: "b_suave", name: "Niebla B&N", category: "bw", swatch: "#E4E4E7", params: { bwMix: 1.0, contrast: -0.14, fade: 0.28, shadows: 0.32, exposure: 0.12 } },
  { id: "b_puro", name: "Contraste+", category: "bw", swatch: "#27272A", params: { bwMix: 1.0, contrast: 0.78, sharpen: 0.36 } },
  { id: "b_humo", name: "Humo Mate", category: "bw", swatch: "#71717A", params: { bwMix: 1.0, fade: 0.32, grain: 0.22, vignette: 0.34 } },
  { id: "b_luna", name: "Luna Fría", category: "bw", swatch: "#94A3B8", params: { bwMix: 0.9, temperature: -0.3, contrast: 0.32, shadowB: 0.1, highlightB: 0.06, fade: 0.1 } },
  { id: "b_cobre", name: "B&N Cálido", category: "bw", swatch: "#A8A29E", params: { bwMix: 0.88, temperature: 0.32, contrast: 0.3, shadowR: 0.08, highlightR: 0.08, highlightG: 0.05 } },

  // 7. PASTEL, KOREAN & Y2K (9)
  { id: "y_lechete", name: "Leche & Té", category: "pastel", swatch: "#D6C0B3", params: { temperature: 0.28, fade: 0.26, saturation: -0.34, contrast: -0.16, exposure: 0.16, highlightR: 0.1, highlightG: 0.07 } },
  { id: "y_lavanda", name: "Lavanda", category: "pastel", swatch: "#C4B5FD", params: { temperature: -0.24, tint: -0.34, fade: 0.2, exposure: 0.14, shadowB: 0.14, highlightR: 0.1, highlightB: 0.14 } },
  { id: "y_cielo", name: "Cielo Pastel", category: "pastel", swatch: "#BAE6FD", params: { temperature: -0.32, exposure: 0.22, fade: 0.18, contrast: -0.16, highlightB: 0.14, shadowB: 0.1 } },
  { id: "y_ensueno", name: "Ensueño", category: "pastel", swatch: "#FBCFE8", params: { exposure: 0.22, tint: -0.28, fade: 0.22, skinSmooth: 0.55, blemishSoft: 0.5, highlightR: 0.14, highlightB: 0.1 } },
  { id: "y_y2k", name: "Y2K Digital", category: "pastel", swatch: "#60A5FA", params: { temperature: -0.22, contrast: 0.26, fade: 0.16, grain: 0.24, vibrance: 0.34, shadowB: 0.14, highlightG: 0.06 } },
  { id: "y_algodon", name: "Algodón", category: "pastel", swatch: "#FCE7F3", params: { exposure: 0.26, contrast: -0.22, fade: 0.24, temperature: 0.16, tint: -0.16, highlightR: 0.12, highlightB: 0.08 } },
  { id: "y_bruma", name: "Bruma Rosa", category: "pastel", swatch: "#F472B6", params: { temperature: 0.2, tint: -0.36, fade: 0.2, shadows: 0.24, shadowR: 0.1, shadowB: 0.1, highlightR: 0.14 } },
  { id: "y_atardecer", name: "Melocotón", category: "pastel", swatch: "#FDE68A", params: { temperature: 0.38, tint: -0.14, fade: 0.22, exposure: 0.14, highlightR: 0.16, highlightG: 0.1 } },
  { id: "y_menta", name: "Menta Coreana", category: "pastel", swatch: "#99F6E4", params: { exposure: 0.22, temperature: -0.18, tint: 0.22, fade: 0.18, skinSmooth: 0.45, shadowG: 0.08, shadowB: 0.08 } },

  // 8. UNIVERSAL 1-TAP CLASSICS (Instagram / Lightroom Style) (10)
  { id: "u_clarendon", name: "Claridad Pop", category: "classic", swatch: "#2563EB", params: { contrast: 0.36, vibrance: 0.42, saturation: 0.16, highlights: 0.12, shadows: -0.12, shadowB: 0.12, highlightR: 0.08, sharpen: 0.32 } },
  { id: "u_vivo", name: "Vivo Pro", category: "classic", swatch: "#10B981", params: { saturation: 0.42, vibrance: 0.46, contrast: 0.28, exposure: 0.1, sharpen: 0.25 } },
  { id: "u_valencia", name: "Valencia Sol", category: "classic", swatch: "#F59E0B", params: { exposure: 0.12, temperature: 0.34, fade: 0.14, contrast: 0.14, highlightR: 0.14, highlightG: 0.1, shadowR: 0.06 } },
  { id: "u_lofi", name: "Lo-Fi Intenso", category: "classic", swatch: "#EA580C", params: { contrast: 0.52, saturation: 0.38, shadows: -0.18, vignette: 0.38, sharpen: 0.25 } },
  { id: "u_lark", name: "Aire Luminoso", category: "classic", swatch: "#38BDF8", params: { exposure: 0.22, shadows: 0.32, vibrance: 0.28, temperature: -0.12, contrast: -0.06 } },
  { id: "u_juno", name: "Juno Cálido", category: "classic", swatch: "#F97316", params: { contrast: 0.32, temperature: 0.24, vibrance: 0.38, shadowB: 0.08, highlightR: 0.12, highlightG: 0.06 } },
  { id: "u_equilibrio", name: "HDR Auto", category: "classic", swatch: "#64748B", params: { highlights: -0.32, shadows: 0.38, contrast: 0.24, vibrance: 0.3, sharpen: 0.36 } },
  { id: "u_suave", name: "Suave Mate", category: "classic", swatch: "#CBD5E1", params: { contrast: -0.16, shadows: 0.3, fade: 0.18, exposure: 0.12 } },
  { id: "u_fresco", name: "Fresco Azul", category: "classic", swatch: "#0EA5E9", params: { temperature: -0.28, contrast: 0.28, vibrance: 0.34, sharpen: 0.3, shadowB: 0.1 } },
  { id: "u_urbano", name: "Urbano Gris", category: "classic", swatch: "#334155", params: { contrast: 0.42, saturation: -0.32, sharpen: 0.42, vignette: 0.34, shadowB: 0.08 } },
];
