import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type RecipeCategory =
  | "starters"
  | "mains"
  | "desserts"
  | "drinks"
  | "bakery"
  | "other";

export type RecipeDifficulty = "easy" | "medium" | "hard";

export type CookbookFontStyle = "editorial" | "modern" | "rustic";

export interface RecipeIngredient {
  id: string;
  amount: string;
  unit: string;
  name: string;
}

export interface Recipe {
  id: string;
  title: string;
  category: RecipeCategory;
  difficulty: RecipeDifficulty;
  servings: number;
  prepMinutes: number;
  cookMinutes: number;
  photoUri?: string;
  photoUris: string[];
  utensils: string[];
  ingredients: RecipeIngredient[];
  steps: string[];
  familyNotes: string;
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface CookbookConfig {
  title: string;
  subtitle: string;
  author: string;
  dedication: string;
  coverPhotoUri?: string;
  accentColor: string;
  fontStyle: CookbookFontStyle;
  selectedRecipeIds: string[];
}

export const COOKBOOK_ACCENTS = [
  "#2563EB", // Blue 600
  "#B45309", // Warm Amber
  "#0F766E", // Deep Teal
  "#BE123C", // Wine Rose
  "#18181B", // Classic Ink
  "#15803D", // Herb Green
];

const STORAGE_KEY = "@recetario4all_v1";

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultCookbookConfig(defaultTitle: string): CookbookConfig {
  return {
    title: defaultTitle,
    subtitle: "",
    author: "",
    dedication: "",
    accentColor: "#2563EB",
    fontStyle: "editorial",
    selectedRecipeIds: [],
  };
}

interface RecipeStoreState {
  recipes: Recipe[];
  cookbook: CookbookConfig;
  hydrated: boolean;
  hydrate: (defaultBookTitle: string) => Promise<void>;
  upsertRecipe: (
    data: Omit<Recipe, "id" | "createdAt" | "updatedAt"> & { id?: string }
  ) => Recipe;
  deleteRecipe: (id: string) => void;
  toggleFavorite: (id: string) => void;
  updateCookbook: (patch: Partial<CookbookConfig>) => void;
  toggleRecipeInBook: (id: string) => void;
  selectAllInBook: (selectAll: boolean) => void;
  importJson: (raw: string) => { ok: boolean; count: number };
}

async function persist(recipes: Recipe[], cookbook: CookbookConfig) {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ recipes, cookbook })
    );
  } catch {
    // Non-fatal local storage error
  }
}

export const useRecipeStore = create<RecipeStoreState>((set, get) => ({
  recipes: [],
  cookbook: createDefaultCookbookConfig("Recetario Familiar"),
  hydrated: false,

  hydrate: async (defaultBookTitle: string) => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const recipes: Recipe[] = Array.isArray(parsed?.recipes)
          ? parsed.recipes.map((r: Recipe) => ({
              ...r,
              photoUris: Array.isArray(r.photoUris)
                ? r.photoUris
                : r.photoUri
                  ? [r.photoUri]
                  : [],
              utensils: Array.isArray(r.utensils) ? r.utensils : [],
            }))
          : [];
        const cookbook: CookbookConfig = {
          ...createDefaultCookbookConfig(defaultBookTitle),
          ...(parsed?.cookbook || {}),
        };
        set({ recipes, cookbook, hydrated: true });
        return;
      }
    } catch {
      // Fallback
    }
    const freshBook = createDefaultCookbookConfig(defaultBookTitle);
    set({ recipes: [], cookbook: freshBook, hydrated: true });
  },

  upsertRecipe: (data) => {
    const now = Date.now();
    const { recipes, cookbook } = get();
    if (data.id) {
      let updated!: Recipe;
      const next = recipes.map((r) => {
        if (r.id === data.id) {
          updated = { ...r, ...data, id: r.id, updatedAt: now };
          return updated;
        }
        return r;
      });
      set({ recipes: next });
      persist(next, cookbook);
      return updated;
    }
    const created: Recipe = {
      ...data,
      id: makeId("rec"),
      createdAt: now,
      updatedAt: now,
    };
    const next = [created, ...recipes];
    const nextBook: CookbookConfig = {
      ...cookbook,
      selectedRecipeIds: [...cookbook.selectedRecipeIds, created.id],
    };
    set({ recipes: next, cookbook: nextBook });
    persist(next, nextBook);
    return created;
  },

  deleteRecipe: (id: string) => {
    const { recipes, cookbook } = get();
    const next = recipes.filter((r) => r.id !== id);
    const nextBook: CookbookConfig = {
      ...cookbook,
      selectedRecipeIds: cookbook.selectedRecipeIds.filter((x) => x !== id),
    };
    set({ recipes: next, cookbook: nextBook });
    persist(next, nextBook);
  },

  toggleFavorite: (id: string) => {
    const { recipes, cookbook } = get();
    const next = recipes.map((r) =>
      r.id === id ? { ...r, favorite: !r.favorite } : r
    );
    set({ recipes: next });
    persist(next, cookbook);
  },

  updateCookbook: (patch) => {
    const { recipes, cookbook } = get();
    const nextBook = { ...cookbook, ...patch };
    set({ cookbook: nextBook });
    persist(recipes, nextBook);
  },

  toggleRecipeInBook: (id: string) => {
    const { recipes, cookbook } = get();
    const exists = cookbook.selectedRecipeIds.includes(id);
    const nextIds = exists
      ? cookbook.selectedRecipeIds.filter((x) => x !== id)
      : [...cookbook.selectedRecipeIds, id];
    const nextBook = { ...cookbook, selectedRecipeIds: nextIds };
    set({ cookbook: nextBook });
    persist(recipes, nextBook);
  },

  selectAllInBook: (selectAll: boolean) => {
    const { recipes, cookbook } = get();
    const nextBook = {
      ...cookbook,
      selectedRecipeIds: selectAll ? recipes.map((r) => r.id) : [],
    };
    set({ cookbook: nextBook });
    persist(recipes, nextBook);
  },

  importJson: (raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      const rawList = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.recipes)
          ? parsed.recipes
          : parsed?.["@type"] === "Recipe" || parsed?.recipeIngredient
            ? [parsed]
            : [];
      if (rawList.length === 0) return { ok: false, count: 0 };
      const now = Date.now();
      const imported: Recipe[] = rawList.map((item: Record<string, unknown>) => {
        // Support Schema.org Recipe JSON-LD (Broccoli, Mealie, Tandoor, Nextcloud)
        const isSchemaOrg =
          item["@type"] === "Recipe" || Array.isArray(item.recipeIngredient);
        if (isSchemaOrg) {
          const rawIngs = Array.isArray(item.recipeIngredient)
            ? (item.recipeIngredient as string[])
            : [];
          const rawSteps = Array.isArray(item.recipeInstructions)
            ? (item.recipeInstructions as unknown[]).map((s) =>
                typeof s === "string"
                  ? s
                  : String((s as { text?: string })?.text || "")
              )
            : typeof item.recipeInstructions === "string"
              ? item.recipeInstructions.split(/\r?\n/)
              : [];
          return {
            id: makeId("rec"),
            title: String(item.name || "Receta"),
            category: "other",
            difficulty: "easy",
            servings: Math.max(
              1,
              parseInt(String(item.recipeYield || "2"), 10) || 2
            ),
            prepMinutes: 0,
            cookMinutes: 0,
            photoUris: [],
            utensils: [],
            ingredients: rawIngs
              .filter(Boolean)
              .map((line, idx) => ({
                id: `ing_${now}_${idx}`,
                amount: "",
                unit: "",
                name: String(line).trim(),
              })),
            steps: rawSteps.map((s) => s.trim()).filter(Boolean),
            familyNotes: String(item.description || ""),
            favorite: false,
            createdAt: now,
            updatedAt: now,
          };
        }

        const r = item as Partial<Recipe>;
        return {
          id: makeId("rec"),
          title: r.title || "Receta",
          category: r.category || "other",
          difficulty: r.difficulty || "easy",
          servings: Math.max(1, Number(r.servings) || 2),
          prepMinutes: Math.max(0, Number(r.prepMinutes) || 0),
          cookMinutes: Math.max(0, Number(r.cookMinutes) || 0),
          photoUri: undefined,
          photoUris: [],
          utensils: Array.isArray(r.utensils) ? r.utensils : [],
          ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
          steps: Array.isArray(r.steps) ? r.steps : [],
          familyNotes: r.familyNotes || "",
          favorite: Boolean(r.favorite),
          createdAt: now,
          updatedAt: now,
        };
      });
      const { recipes, cookbook } = get();
      const next = [...imported, ...recipes];
      const nextBook = {
        ...cookbook,
        selectedRecipeIds: [
          ...cookbook.selectedRecipeIds,
          ...imported.map((r) => r.id),
        ],
      };
      set({ recipes: next, cookbook: nextBook });
      persist(next, nextBook);
      return { ok: true, count: imported.length };
    } catch {
      return { ok: false, count: 0 };
    }
  },
}));
