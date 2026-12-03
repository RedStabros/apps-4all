import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { GpuFilterParams, NEUTRAL_PARAMS } from "../data/filtersCatalog";

export type FrameStyle = "none" | "polaroid" | "film35" | "minimal";
export type TextOverlayStyle = "pill" | "shadow" | "clean";

export interface TextOverlayItem {
  id: string;
  text: string;
  x: number; // 0..1
  y: number; // 0..1
  color: string;
  style: TextOverlayStyle;
  size: number; // ratio e.g. 0.055
  rotation: number; // degrees
}

export interface StickerOverlayItem {
  id: string;
  stickerId: string;
  x: number; // 0..1
  y: number; // 0..1
  scale: number;
  rotation: number; // degrees
}

export interface SavedRecipePreset {
  id: string;
  name: string;
  filterId: string | null;
  filterIntensity: number;
  adjustments: GpuFilterParams;
  frame: FrameStyle;
}

interface StudioSnapshot {
  filterId: string | null;
  filterIntensity: number;
  adjustments: GpuFilterParams;
  frame: FrameStyle;
  mosaicEnabled: boolean;
  texts: TextOverlayItem[];
  stickers: StickerOverlayItem[];
}

interface StudioStoreState {
  favoriteFilterIds: string[];
  savedRecipes: SavedRecipePreset[];
  hydrated: boolean;
  // Active edit state
  sourceUri: string | null;
  activeFilterId: string | null;
  filterIntensity: number;
  adjustments: GpuFilterParams;
  frame: FrameStyle;
  mosaicEnabled: boolean;
  texts: TextOverlayItem[];
  stickers: StickerOverlayItem[];
  undoStack: StudioSnapshot[];
  redoStack: StudioSnapshot[];
  hydrate: () => Promise<void>;
  setSourceUri: (uri: string | null) => void;
  selectFilter: (id: string | null) => void;
  setFilterIntensity: (val: number) => void;
  setAdjustment: (key: keyof GpuFilterParams, val: number) => void;
  setFrame: (frame: FrameStyle) => void;
  toggleMosaic: () => void;
  addText: (text: string, color: string, style: TextOverlayStyle) => void;
  updateText: (id: string, patch: Partial<Omit<TextOverlayItem, "id">>) => void;
  removeText: (id: string) => void;
  addSticker: (stickerId: string) => void;
  updateSticker: (id: string, patch: Partial<Omit<StickerOverlayItem, "id">>) => void;
  removeSticker: (id: string) => void;
  pushHistorySnapshot: () => void;
  undo: () => void;
  redo: () => void;
  resetEdits: () => void;
  toggleFavoriteFilter: (id: string) => void;
  saveCurrentAsRecipe: (name: string) => void;
  applyRecipe: (recipe: SavedRecipePreset) => void;
  deleteRecipe: (id: string) => void;
}

const STORAGE_KEY = "@estudio4all_prefs_v1";

async function persistPrefs(
  favoriteFilterIds: string[],
  savedRecipes: SavedRecipePreset[]
) {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ favoriteFilterIds, savedRecipes })
    );
  } catch {
    // Non-fatal
  }
}

function takeSnapshot(s: StudioStoreState): StudioSnapshot {
  return {
    filterId: s.activeFilterId,
    filterIntensity: s.filterIntensity,
    adjustments: { ...s.adjustments },
    frame: s.frame,
    mosaicEnabled: s.mosaicEnabled,
    texts: s.texts.map((item) => ({ ...item })),
    stickers: s.stickers.map((item) => ({ ...item })),
  };
}

export const useStudioStore = create<StudioStoreState>((set, get) => ({
  favoriteFilterIds: [],
  savedRecipes: [],
  hydrated: false,
  sourceUri: null,
  activeFilterId: null,
  filterIntensity: 0.85,
  adjustments: { ...NEUTRAL_PARAMS },
  frame: "none",
  mosaicEnabled: false,
  texts: [],
  stickers: [],
  undoStack: [],
  redoStack: [],

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        set({
          favoriteFilterIds: Array.isArray(p?.favoriteFilterIds)
            ? p.favoriteFilterIds
            : [],
          savedRecipes: Array.isArray(p?.savedRecipes) ? p.savedRecipes : [],
          hydrated: true,
        });
        return;
      }
    } catch {
      // Fallback
    }
    set({ hydrated: true });
  },

  setSourceUri: (uri) =>
    set({
      sourceUri: uri,
      activeFilterId: null,
      filterIntensity: 0.85,
      adjustments: { ...NEUTRAL_PARAMS },
      frame: "none",
      mosaicEnabled: false,
      texts: [],
      stickers: [],
      undoStack: [],
      redoStack: [],
    }),

  selectFilter: (id) => {
    const s = get();
    set({
      undoStack: [...s.undoStack.slice(-19), takeSnapshot(s)],
      redoStack: [],
      activeFilterId: id,
    });
  },

  setFilterIntensity: (val) =>
    set({ filterIntensity: Math.max(0, Math.min(1, val)) }),

  setAdjustment: (key, val) => {
    const s = get();
    set({
      undoStack: [...s.undoStack.slice(-19), takeSnapshot(s)],
      redoStack: [],
      adjustments: { ...s.adjustments, [key]: val },
    });
  },

  setFrame: (frame) => {
    const s = get();
    set({
      undoStack: [...s.undoStack.slice(-19), takeSnapshot(s)],
      redoStack: [],
      frame,
    });
  },

  toggleMosaic: () => {
    const s = get();
    set({
      undoStack: [...s.undoStack.slice(-19), takeSnapshot(s)],
      redoStack: [],
      mosaicEnabled: !s.mosaicEnabled,
    });
  },

  addText: (text, color, style) => {
    const clean = text.trim();
    if (!clean) return;
    const s = get();
    set({
      undoStack: [...s.undoStack.slice(-19), takeSnapshot(s)],
      redoStack: [],
      texts: [
        ...s.texts,
        {
          id: `txt_${Date.now()}`,
          text: clean,
          x: 0.5,
          y: Math.min(0.85, 0.28 + s.texts.length * 0.14),
          color,
          style,
          size: 0.055,
          rotation: 0,
        },
      ],
    });
  },

  updateText: (id, patch) =>
    set((s) => ({
      texts: s.texts.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    })),

  removeText: (id) => {
    const s = get();
    set({
      undoStack: [...s.undoStack.slice(-19), takeSnapshot(s)],
      redoStack: [],
      texts: s.texts.filter((t) => t.id !== id),
    });
  },

  addSticker: (stickerId) => {
    const s = get();
    set({
      undoStack: [...s.undoStack.slice(-19), takeSnapshot(s)],
      redoStack: [],
      stickers: [
        ...s.stickers,
        {
          id: `stk_${Date.now()}`,
          stickerId,
          x: 0.35 + ((s.stickers.length * 0.14) % 0.35),
          y: 0.35 + ((s.stickers.length * 0.14) % 0.35),
          scale: 1,
          rotation: 0,
        },
      ],
    });
  },

  updateSticker: (id, patch) =>
    set((s) => ({
      stickers: s.stickers.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    })),

  removeSticker: (id) => {
    const s = get();
    set({
      undoStack: [...s.undoStack.slice(-19), takeSnapshot(s)],
      redoStack: [],
      stickers: s.stickers.filter((x) => x.id !== id),
    });
  },

  pushHistorySnapshot: () => {
    const s = get();
    set({
      undoStack: [...s.undoStack.slice(-19), takeSnapshot(s)],
      redoStack: [],
    });
  },

  undo: () => {
    const s = get();
    if (s.undoStack.length === 0) return;
    const prev = s.undoStack[s.undoStack.length - 1];
    set({
      undoStack: s.undoStack.slice(0, -1),
      redoStack: [...s.redoStack, takeSnapshot(s)],
      activeFilterId: prev.filterId,
      filterIntensity: prev.filterIntensity,
      adjustments: prev.adjustments,
      frame: prev.frame,
      mosaicEnabled: prev.mosaicEnabled,
      texts: prev.texts.map((item) => ({ ...item })),
      stickers: prev.stickers.map((item) => ({ ...item })),
    });
  },

  redo: () => {
    const s = get();
    if (s.redoStack.length === 0) return;
    const next = s.redoStack[s.redoStack.length - 1];
    set({
      redoStack: s.redoStack.slice(0, -1),
      undoStack: [...s.undoStack, takeSnapshot(s)],
      activeFilterId: next.filterId,
      filterIntensity: next.filterIntensity,
      adjustments: next.adjustments,
      frame: next.frame,
      mosaicEnabled: next.mosaicEnabled,
      texts: next.texts.map((item) => ({ ...item })),
      stickers: next.stickers.map((item) => ({ ...item })),
    });
  },

  resetEdits: () => {
    const s = get();
    set({
      undoStack: [...s.undoStack.slice(-19), takeSnapshot(s)],
      redoStack: [],
      activeFilterId: null,
      filterIntensity: 0.85,
      adjustments: { ...NEUTRAL_PARAMS },
      frame: "none",
      mosaicEnabled: false,
      texts: [],
      stickers: [],
    });
  },

  toggleFavoriteFilter: (id) => {
    const s = get();
    const exists = s.favoriteFilterIds.includes(id);
    const favoriteFilterIds = exists
      ? s.favoriteFilterIds.filter((x) => x !== id)
      : [...s.favoriteFilterIds, id];
    set({ favoriteFilterIds });
    persistPrefs(favoriteFilterIds, s.savedRecipes);
  },

  saveCurrentAsRecipe: (name) => {
    const s = get();
    const created: SavedRecipePreset = {
      id: `rcp_${Date.now()}`,
      name: name.trim() || "Mi Receta",
      filterId: s.activeFilterId,
      filterIntensity: s.filterIntensity,
      adjustments: { ...s.adjustments },
      frame: s.frame,
    };
    const savedRecipes = [created, ...s.savedRecipes];
    set({ savedRecipes });
    persistPrefs(s.favoriteFilterIds, savedRecipes);
  },

  applyRecipe: (recipe) => {
    const s = get();
    set({
      undoStack: [...s.undoStack.slice(-19), takeSnapshot(s)],
      redoStack: [],
      activeFilterId: recipe.filterId,
      filterIntensity: recipe.filterIntensity,
      adjustments: { ...recipe.adjustments },
      frame: recipe.frame,
    });
  },

  deleteRecipe: (id) => {
    const s = get();
    const savedRecipes = s.savedRecipes.filter((r) => r.id !== id);
    set({ savedRecipes });
    persistPrefs(s.favoriteFilterIds, savedRecipes);
  },
}));

