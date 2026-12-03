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
  exposure: number;     // -1 .. 1
  contrast: number;     // -1 .. 1
  saturation: number;   // -1 .. 1
  vibrance: number;     // -1 .. 1
  temperature: number;  // -1 .. 1
  tint: number;         // -1 .. 1
  highlights: number;   // -1 .. 1
  shadows: number;      // -1 .. 1
  fade: number;         //  0 .. 0.35
  vignette: number;     //  0 .. 1
  grain: number;        //  0 .. 0.35
  skinSmooth: number;   //  0 .. 1
  sharpen: number;      //  0 .. 1
  bwMix: number;        //  0 .. 1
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
  sharpen: 0,
  bwMix: 0,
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
    fade: clamp((p.fade || 0) * k + manual.fade, 0, 0.35),
    vignette: clamp((p.vignette || 0) * k + manual.vignette, 0, 1),
    grain: clamp((p.grain || 0) * k + manual.grain, 0, 0.35),
    skinSmooth: clamp((p.skinSmooth || 0) * k + manual.skinSmooth, 0, 1),
    sharpen: clamp((p.sharpen || 0) * k + manual.sharpen, 0, 1),
    bwMix: clamp((p.bwMix || 0) * k + manual.bwMix, 0, 1),
  };
}

/**
 * 80 Original, Copyright-Free Professional Filters (< 30 KB portable JSON).
 * Directly reusable in Video 4All (#21) via Media3 GLSL.
 */
export const FILTERS_CATALOG: FilterPreset[] = [
  // 1. PORTRAIT & CLEAN (12)
  { id: "p_seda", name: "Seda", category: "portrait", swatch: "#F5E6DC", params: { exposure: 0.1, shadows: 0.25, contrast: -0.08, skinSmooth: 0.35, vibrance: 0.1 } },
  { id: "p_marfil", name: "Marfil", category: "portrait", swatch: "#F7EFE5", params: { exposure: 0.15, temperature: 0.08, saturation: -0.1, shadows: 0.2, skinSmooth: 0.28 } },
  { id: "p_durazno", name: "Durazno", category: "portrait", swatch: "#F8C8B0", params: { temperature: 0.22, tint: 0.06, vibrance: 0.18, shadows: 0.18, skinSmooth: 0.3 } },
  { id: "p_porcelana", name: "Porcelana", category: "portrait", swatch: "#EEF2F6", params: { exposure: 0.18, temperature: -0.08, contrast: -0.05, skinSmooth: 0.42, highlights: -0.1 } },
  { id: "p_brisa", name: "Brisa", category: "portrait", swatch: "#E0F2FE", params: { exposure: 0.12, temperature: -0.1, shadows: 0.22, vibrance: 0.12, skinSmooth: 0.25 } },
  { id: "p_estudio", name: "Estudio", category: "portrait", swatch: "#E4E4E7", params: { contrast: 0.16, sharpen: 0.28, skinSmooth: 0.22, highlights: -0.12, shadows: 0.12 } },
  { id: "p_lino", name: "Lino", category: "portrait", swatch: "#EBE3D5", params: { temperature: 0.14, fade: 0.08, saturation: -0.14, shadows: 0.2, skinSmooth: 0.2 } },
  { id: "p_aura", name: "Aura", category: "portrait", swatch: "#FDE68A", params: { exposure: 0.14, temperature: 0.18, highlights: 0.12, fade: 0.06, skinSmooth: 0.32 } },
  { id: "p_crema", name: "Crema", category: "portrait", swatch: "#FEF3C7", params: { exposure: 0.08, temperature: 0.16, contrast: -0.12, fade: 0.1, skinSmooth: 0.3 } },
  { id: "p_perla", name: "Perla", category: "portrait", swatch: "#F1F5F9", params: { exposure: 0.16, saturation: -0.18, shadows: 0.26, skinSmooth: 0.36 } },
  { id: "p_brillo", name: "Brillo Suave", category: "portrait", swatch: "#FFEDD5", params: { exposure: 0.2, shadows: 0.3, contrast: -0.06, vibrance: 0.16, skinSmooth: 0.26 } },
  { id: "p_natural", name: "Natural Pro", category: "portrait", swatch: "#D6D3D1", params: { contrast: 0.08, vibrance: 0.15, shadows: 0.15, sharpen: 0.2, skinSmooth: 0.18 } },

  // 2. ANALOG FILM 35MM / 90s (14)
  { id: "f_ambar400", name: "Ámbar 400", category: "film35", swatch: "#D97706", params: { temperature: 0.24, shadows: 0.18, fade: 0.09, grain: 0.14, vibrance: 0.16 } },
  { id: "f_oro200", name: "Oro 200", category: "film35", swatch: "#EAB308", params: { temperature: 0.3, contrast: 0.12, saturation: 0.15, grain: 0.12, highlights: -0.1 } },
  { id: "f_verano98", name: "Verano 98", category: "film35", swatch: "#F59E0B", params: { temperature: 0.26, tint: 0.08, fade: 0.14, grain: 0.18, vignette: 0.18 } },
  { id: "f_bosque", name: "Verde Bosque", category: "film35", swatch: "#15803D", params: { tint: 0.22, temperature: -0.06, contrast: 0.14, fade: 0.1, grain: 0.14 } },
  { id: "f_instant", name: "Instantánea", category: "film35", swatch: "#A8A29E", params: { fade: 0.18, temperature: 0.12, tint: 0.08, contrast: -0.08, vignette: 0.25, grain: 0.15 } },
  { id: "f_diario90", name: "Diario 90s", category: "film35", swatch: "#CA8A04", params: { temperature: 0.22, fade: 0.16, shadows: 0.12, grain: 0.22, vignette: 0.2 } },
  { id: "f_mate", name: "Película Mate", category: "film35", swatch: "#78716C", params: { fade: 0.22, contrast: 0.1, saturation: -0.15, grain: 0.12 } },
  { id: "f_flash", name: "Flash Nocturno", category: "film35", swatch: "#3F3F46", params: { contrast: 0.28, exposure: 0.08, vignette: 0.35, grain: 0.2, sharpen: 0.2 } },
  { id: "f_cam135", name: "Cámara 135", category: "film35", swatch: "#EA580C", params: { temperature: 0.2, contrast: 0.18, saturation: 0.12, grain: 0.16, fade: 0.08 } },
  { id: "f_nostalgia", name: "Nostalgia", category: "film35", swatch: "#B45309", params: { temperature: 0.32, saturation: -0.18, fade: 0.16, vignette: 0.28, grain: 0.18 } },
  { id: "f_sepia", name: "Sepia Suave", category: "film35", swatch: "#92400E", params: { bwMix: 0.65, temperature: 0.45, fade: 0.12, grain: 0.14 } },
  { id: "f_grano", name: "Grano Fino", category: "film35", swatch: "#A1A1AA", params: { contrast: 0.1, fade: 0.08, grain: 0.26, sharpen: 0.15 } },
  { id: "f_calido", name: "Cálido 35", category: "film35", swatch: "#FB923C", params: { temperature: 0.28, shadows: 0.16, highlights: -0.12, fade: 0.07, grain: 0.1 } },
  { id: "f_clasico", name: "Clásico 35", category: "film35", swatch: "#57534E", params: { contrast: 0.15, temperature: 0.1, saturation: -0.08, fade: 0.11, grain: 0.13 } },

  // 3. CINEMA & MOOD (12)
  { id: "c_teal", name: "Teal & Naranja", category: "cinema", swatch: "#0F766E", params: { contrast: 0.22, temperature: 0.14, tint: -0.12, vibrance: 0.24, vignette: 0.25 } },
  { id: "c_dorada", name: "Hora Dorada", category: "cinema", swatch: "#F59E0B", params: { temperature: 0.36, exposure: 0.08, highlights: 0.12, shadows: 0.16, vibrance: 0.2 } },
  { id: "c_atardecer", name: "Atardecer", category: "cinema", swatch: "#F97316", params: { temperature: 0.38, tint: -0.1, contrast: 0.16, saturation: 0.18, vignette: 0.2 } },
  { id: "c_neon", name: "Neón Nocturno", category: "cinema", swatch: "#7C3AED", params: { contrast: 0.3, saturation: 0.28, temperature: -0.22, tint: -0.2, vignette: 0.3 } },
  { id: "c_lluvia", name: "Lluvia Urbana", category: "cinema", swatch: "#334155", params: { temperature: -0.24, contrast: 0.2, saturation: -0.22, shadows: -0.1, vignette: 0.32 } },
  { id: "c_indie", name: "Cine Indie", category: "cinema", swatch: "#4D7C0F", params: { tint: 0.16, fade: 0.15, saturation: -0.2, contrast: 0.12, grain: 0.15 } },
  { id: "c_bosque", name: "Bosque Profundo", category: "cinema", swatch: "#064E3B", params: { exposure: -0.1, contrast: 0.24, tint: 0.18, saturation: -0.14, vignette: 0.35 } },
  { id: "c_noche", name: "Noche Azul", category: "cinema", swatch: "#1E3A8A", params: { temperature: -0.34, exposure: -0.12, contrast: 0.22, vignette: 0.3 } },
  { id: "c_otono", name: "Otoño", category: "cinema", swatch: "#C2410C", params: { temperature: 0.34, contrast: 0.18, saturation: 0.1, vignette: 0.22, fade: 0.08 } },
  { id: "c_drama", name: "Drama Suave", category: "cinema", swatch: "#27272A", params: { contrast: 0.32, saturation: -0.26, highlights: -0.15, vignette: 0.38 } },
  { id: "c_sombra", name: "Sombra Fría", category: "cinema", swatch: "#475569", params: { temperature: -0.22, shadows: -0.15, contrast: 0.18, fade: 0.12 } },
  { id: "c_halacion", name: "Halación Cálida", category: "cinema", swatch: "#EA580C", params: { temperature: 0.25, highlights: 0.24, fade: 0.12, grain: 0.16 } },

  // 4. FOOD & CAFE (8)
  { id: "g_brunch", name: "Brunch", category: "food", swatch: "#FDBA74", params: { exposure: 0.12, temperature: 0.2, vibrance: 0.28, contrast: 0.12, sharpen: 0.22 } },
  { id: "g_espresso", name: "Espresso", category: "food", swatch: "#78350F", params: { temperature: 0.24, contrast: 0.24, shadows: -0.12, vignette: 0.28, sharpen: 0.2 } },
  { id: "g_fresco", name: "Fresco", category: "food", swatch: "#22C55E", params: { exposure: 0.1, vibrance: 0.32, contrast: 0.14, sharpen: 0.28, tint: 0.06 } },
  { id: "g_horneado", name: "Horneado", category: "food", swatch: "#D97706", params: { temperature: 0.3, contrast: 0.16, saturation: 0.18, shadows: 0.12 } },
  { id: "g_picnic", name: "Picnic", category: "food", swatch: "#84CC16", params: { exposure: 0.14, temperature: 0.16, vibrance: 0.26, shadows: 0.18 } },
  { id: "g_citrico", name: "Cítrico", category: "food", swatch: "#FACC15", params: { exposure: 0.1, contrast: 0.18, saturation: 0.24, temperature: 0.12, sharpen: 0.2 } },
  { id: "g_tostado", name: "Tostado", category: "food", swatch: "#9A3412", params: { temperature: 0.28, contrast: 0.2, fade: 0.08, vignette: 0.2 } },
  { id: "g_mesa", name: "Mesa Cálida", category: "food", swatch: "#FB923C", params: { temperature: 0.22, shadows: 0.2, vibrance: 0.22, sharpen: 0.18 } },

  // 5. TRAVEL, BEACH & LANDSCAPE (10)
  { id: "t_costa", name: "Costa", category: "travel", swatch: "#06B6D4", params: { temperature: -0.12, vibrance: 0.3, contrast: 0.14, highlights: -0.12 } },
  { id: "t_medit", name: "Mediterráneo", category: "travel", swatch: "#0284C7", params: { exposure: 0.1, temperature: 0.08, vibrance: 0.32, contrast: 0.16, sharpen: 0.22 } },
  { id: "t_montana", name: "Montaña", category: "travel", swatch: "#0F766E", params: { contrast: 0.22, temperature: -0.1, sharpen: 0.3, shadows: 0.14 } },
  { id: "t_desierto", name: "Desierto", category: "travel", swatch: "#D97706", params: { temperature: 0.36, contrast: 0.18, fade: 0.08, highlights: -0.14 } },
  { id: "t_isla", name: "Isla", category: "travel", swatch: "#14B8A6", params: { vibrance: 0.36, exposure: 0.08, shadows: 0.18, temperature: -0.06 } },
  { id: "t_cielo", name: "Cielo Claro", category: "travel", swatch: "#38BDF8", params: { exposure: 0.12, temperature: -0.14, contrast: 0.12, vibrance: 0.22 } },
  { id: "t_nordico", name: "Nórdico", category: "travel", swatch: "#64748B", params: { temperature: -0.24, saturation: -0.2, contrast: 0.16, fade: 0.1 } },
  { id: "t_tropical", name: "Tropical", category: "travel", swatch: "#10B981", params: { saturation: 0.22, vibrance: 0.3, contrast: 0.14, temperature: 0.1 } },
  { id: "t_horizonte", name: "Horizonte", category: "travel", swatch: "#3B82F6", params: { contrast: 0.2, highlights: -0.18, shadows: 0.22, sharpen: 0.25 } },
  { id: "t_amanecer", name: "Amanecer", category: "travel", swatch: "#F472B6", params: { temperature: 0.22, tint: -0.12, exposure: 0.1, shadows: 0.2, vibrance: 0.18 } },

  // 6. EDITORIAL B&W (8)
  { id: "b_noir", name: "Noir", category: "bw", swatch: "#18181B", params: { bwMix: 1.0, contrast: 0.42, vignette: 0.35, shadows: -0.15 } },
  { id: "b_plata", name: "Plata", category: "bw", swatch: "#A1A1AA", params: { bwMix: 1.0, contrast: 0.14, exposure: 0.1, shadows: 0.16 } },
  { id: "b_calle", name: "Calle B&N", category: "bw", swatch: "#3F3F46", params: { bwMix: 1.0, contrast: 0.3, grain: 0.22, sharpen: 0.28 } },
  { id: "b_editorial", name: "Editorial", category: "bw", swatch: "#52525B", params: { bwMix: 1.0, contrast: 0.22, fade: 0.1, vignette: 0.18 } },
  { id: "b_carbon", name: "Carbón", category: "bw", swatch: "#09090B", params: { bwMix: 1.0, exposure: -0.14, contrast: 0.38, vignette: 0.4 } },
  { id: "b_suave", name: "Suave B&N", category: "bw", swatch: "#D4D4D8", params: { bwMix: 1.0, contrast: -0.06, fade: 0.18, shadows: 0.2 } },
  { id: "b_puro", name: "Contraste Puro", category: "bw", swatch: "#27272A", params: { bwMix: 1.0, contrast: 0.48, sharpen: 0.22 } },
  { id: "b_humo", name: "Humo", category: "bw", swatch: "#71717A", params: { bwMix: 1.0, fade: 0.22, grain: 0.16, vignette: 0.22 } },

  // 7. PASTEL & Y2K (8)
  { id: "y_lechete", name: "Leche & Té", category: "pastel", swatch: "#D6C0B3", params: { temperature: 0.18, fade: 0.18, saturation: -0.18, contrast: -0.1, exposure: 0.1 } },
  { id: "y_lavanda", name: "Lavanda", category: "pastel", swatch: "#C4B5FD", params: { temperature: -0.14, tint: -0.18, fade: 0.14, exposure: 0.1 } },
  { id: "y_cielo", name: "Cielo Pastel", category: "pastel", swatch: "#BAE6FD", params: { temperature: -0.18, exposure: 0.14, fade: 0.12, contrast: -0.1 } },
  { id: "y_ensueno", name: "Ensueño", category: "pastel", swatch: "#FBCFE8", params: { exposure: 0.16, tint: -0.14, fade: 0.16, skinSmooth: 0.3 } },
  { id: "y_y2k", name: "Y2K Suave", category: "pastel", swatch: "#93C5FD", params: { temperature: -0.12, contrast: 0.12, fade: 0.12, grain: 0.16, vibrance: 0.18 } },
  { id: "y_algodon", name: "Algodón", category: "pastel", swatch: "#FCE7F3", params: { exposure: 0.18, contrast: -0.14, fade: 0.16, temperature: 0.08 } },
  { id: "y_bruma", name: "Bruma Rosa", category: "pastel", swatch: "#F9A8D4", params: { temperature: 0.12, tint: -0.2, fade: 0.15, shadows: 0.18 } },
  { id: "y_atardecer", name: "Atardecer Pastel", category: "pastel", swatch: "#FDE68A", params: { temperature: 0.24, tint: -0.08, fade: 0.16, exposure: 0.1 } },

  // 8. UNIVERSAL 1-TAP CLASSICS (8)
  { id: "u_nitido", name: "Nítido", category: "classic", swatch: "#2563EB", params: { contrast: 0.18, vibrance: 0.22, sharpen: 0.3, shadows: 0.1 } },
  { id: "u_vivo", name: "Vivo", category: "classic", swatch: "#10B981", params: { saturation: 0.24, vibrance: 0.26, contrast: 0.16, exposure: 0.06 } },
  { id: "u_equilibrio", name: "Equilibrio", category: "classic", swatch: "#64748B", params: { highlights: -0.16, shadows: 0.22, contrast: 0.1, vibrance: 0.14 } },
  { id: "u_suave", name: "Suave", category: "classic", swatch: "#CBD5E1", params: { contrast: -0.1, shadows: 0.2, fade: 0.1, exposure: 0.08 } },
  { id: "u_contraste", name: "Contraste+", category: "classic", swatch: "#1E293B", params: { contrast: 0.3, sharpen: 0.2, vibrance: 0.14 } },
  { id: "u_luminoso", name: "Luminoso", category: "classic", swatch: "#FDE047", params: { exposure: 0.2, shadows: 0.24, vibrance: 0.16 } },
  { id: "u_fresco", name: "Fresco Pro", category: "classic", swatch: "#0EA5E9", params: { temperature: -0.14, contrast: 0.16, vibrance: 0.2, sharpen: 0.2 } },
  { id: "u_urbano", name: "Urbano", category: "classic", swatch: "#475569", params: { contrast: 0.24, saturation: -0.12, sharpen: 0.26, vignette: 0.22 } },
];

