import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";

export type RecipeCategory = string;

export interface RecipeCategoryItem {
  id: string;
  name: string;
  defaultKey?: string;
}

export const DEFAULT_CATEGORY_KEYS = [
  "starters",
  "mains",
  "bakery",
  "desserts",
  "drinks",
  "cocktails",
  "other",
] as const;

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
  voiceNoteUri?: string;
  utensils: string[];
  ingredients: RecipeIngredient[];
  steps: string[];
  familyNotes: string;
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface SavedCookbookPdf {
  id: string;
  title: string;
  localUri: string;
  recipeCount: number;
  createdAt: number;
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
  categories: RecipeCategoryItem[];
  cookbook: CookbookConfig;
  savedBooks: SavedCookbookPdf[];
  hydrated: boolean;
  hydrate: (
    defaultBookTitle: string,
    defaultCategoryNames?: Record<string, string>
  ) => Promise<void>;
  upsertRecipe: (
    data: Omit<Recipe, "id" | "createdAt" | "updatedAt"> & { id?: string }
  ) => Recipe;
  deleteRecipe: (id: string) => void;
  toggleFavorite: (id: string) => void;
  addCategory: (name: string) => RecipeCategoryItem;
  renameCategory: (id: string, name: string) => void;
  deleteCategory: (id: string) => void;
  updateCookbook: (patch: Partial<CookbookConfig>) => void;
  toggleRecipeInBook: (id: string) => void;
  selectAllInBook: (selectAll: boolean) => void;
  addSavedBook: (book: SavedCookbookPdf) => void;
  deleteSavedBook: (id: string) => void;
  importJson: (
    raw: string,
    audioBySafeTitle?: Record<string, string>
  ) => { ok: boolean; count: number };
}

function buildDefaultCategories(
  names?: Record<string, string>
): RecipeCategoryItem[] {
  return DEFAULT_CATEGORY_KEYS.map((key) => ({
    id: key,
    name: names?.[key] || key,
    defaultKey: key,
  }));
}

async function persist(
  recipes: Recipe[],
  categories: RecipeCategoryItem[],
  cookbook: CookbookConfig,
  savedBooks: SavedCookbookPdf[]
) {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ recipes, categories, cookbook, savedBooks })
    );
  } catch {
    // Non-fatal local storage error
  }
}

export const useRecipeStore = create<RecipeStoreState>((set, get) => ({
  recipes: [],
  categories: buildDefaultCategories(),
  cookbook: createDefaultCookbookConfig("Recetario Familiar"),
  savedBooks: [],
  hydrated: false,

  hydrate: async (defaultBookTitle, defaultCategoryNames) => {
    const defaults = buildDefaultCategories(defaultCategoryNames);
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
        const categories: RecipeCategoryItem[] =
          Array.isArray(parsed?.categories) && parsed.categories.length > 0
            ? parsed.categories
            : defaults;
        const cookbook: CookbookConfig = {
          ...createDefaultCookbookConfig(defaultBookTitle),
          ...(parsed?.cookbook || {}),
        };
        const savedBooks: SavedCookbookPdf[] = Array.isArray(parsed?.savedBooks)
          ? parsed.savedBooks
          : [];
        set({ recipes, categories, cookbook, savedBooks, hydrated: true });
        return;
      }
    } catch {
      // Fallback
    }
    const freshBook = createDefaultCookbookConfig(defaultBookTitle);
    set({
      recipes: [],
      categories: defaults,
      cookbook: freshBook,
      savedBooks: [],
      hydrated: true,
    });
  },

  upsertRecipe: (data) => {
    const now = Date.now();
    const { recipes, categories, cookbook, savedBooks } = get();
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
      persist(next, categories, cookbook, savedBooks);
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
    persist(next, categories, nextBook, savedBooks);
    return created;
  },

  deleteRecipe: (id: string) => {
    const { recipes, categories, cookbook, savedBooks } = get();
    const target = recipes.find((r) => r.id === id);
    if (target) {
      const filesToClean = [
        ...(target.photoUris || []),
        ...(target.photoUri ? [target.photoUri] : []),
        ...(target.voiceNoteUri ? [target.voiceNoteUri] : []),
      ];
      for (const uri of new Set(filesToClean)) {
        FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {});
      }
    }
    const next = recipes.filter((r) => r.id !== id);
    const nextBook: CookbookConfig = {
      ...cookbook,
      selectedRecipeIds: cookbook.selectedRecipeIds.filter((x) => x !== id),
    };
    set({ recipes: next, cookbook: nextBook });
    persist(next, categories, nextBook, savedBooks);
  },

  toggleFavorite: (id: string) => {
    const { recipes, categories, cookbook, savedBooks } = get();
    const next = recipes.map((r) =>
      r.id === id ? { ...r, favorite: !r.favorite } : r
    );
    set({ recipes: next });
    persist(next, categories, cookbook, savedBooks);
  },

  addCategory: (name: string) => {
    const { recipes, categories, cookbook, savedBooks } = get();
    const created: RecipeCategoryItem = {
      id: makeId("cat"),
      name: name.trim(),
    };
    const nextCats = [...categories, created];
    set({ categories: nextCats });
    persist(recipes, nextCats, cookbook, savedBooks);
    return created;
  },

  renameCategory: (id: string, name: string) => {
    const clean = name.trim();
    if (!clean) return;
    const { recipes, categories, cookbook, savedBooks } = get();
    const nextCats = categories.map((c) =>
      c.id === id ? { ...c, name: clean, defaultKey: undefined } : c
    );
    set({ categories: nextCats });
    persist(recipes, nextCats, cookbook, savedBooks);
  },

  deleteCategory: (id: string) => {
    if (id === "other") return;
    const { recipes, categories, cookbook, savedBooks } = get();
    const nextCats = categories.filter((c) => c.id !== id);
    const nextRecipes = recipes.map((r) =>
      r.category === id ? { ...r, category: "other" } : r
    );
    set({ categories: nextCats, recipes: nextRecipes });
    persist(nextRecipes, nextCats, cookbook, savedBooks);
  },

  updateCookbook: (patch) => {
    const { recipes, categories, cookbook, savedBooks } = get();
    const nextBook = { ...cookbook, ...patch };
    set({ cookbook: nextBook });
    persist(recipes, categories, nextBook, savedBooks);
  },

  toggleRecipeInBook: (id: string) => {
    const { recipes, categories, cookbook, savedBooks } = get();
    const exists = cookbook.selectedRecipeIds.includes(id);
    const nextIds = exists
      ? cookbook.selectedRecipeIds.filter((x) => x !== id)
      : [...cookbook.selectedRecipeIds, id];
    const nextBook = { ...cookbook, selectedRecipeIds: nextIds };
    set({ cookbook: nextBook });
    persist(recipes, categories, nextBook, savedBooks);
  },

  selectAllInBook: (selectAll: boolean) => {
    const { recipes, categories, cookbook, savedBooks } = get();
    const nextBook = {
      ...cookbook,
      selectedRecipeIds: selectAll ? recipes.map((r) => r.id) : [],
    };
    set({ cookbook: nextBook });
    persist(recipes, categories, nextBook, savedBooks);
  },

  addSavedBook: (book: SavedCookbookPdf) => {
    const { recipes, categories, cookbook, savedBooks } = get();
    const nextBooks = [book, ...savedBooks];
    set({ savedBooks: nextBooks });
    persist(recipes, categories, cookbook, nextBooks);
  },

  deleteSavedBook: (id: string) => {
    const { recipes, categories, cookbook, savedBooks } = get();
    const nextBooks = savedBooks.filter((b) => b.id !== id);
    set({ savedBooks: nextBooks });
    persist(recipes, categories, cookbook, nextBooks);
  },

  importJson: (raw: string, audioBySafeTitle?: Record<string, string>) => {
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
      const normalizeSlug = (s: string) =>
        (s || "")
          .replace(/[^a-zA-Z0-9_\-\s]/g, "")
          .trim()
          .replace(/\s+/g, "_")
          .toLowerCase();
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
          const title = String(item.name || "Receta");
          return {
            id: makeId("rec"),
            title,
            category: "other",
            difficulty: "easy",
            servings: Math.max(
              1,
              parseInt(String(item.recipeYield || "2"), 10) || 2
            ),
            prepMinutes: 0,
            cookMinutes: 0,
            photoUris: [],
            voiceNoteUri:
            audioBySafeTitle?.[normalizeSlug(title)] ||
            (rawList.length === 1 ? audioBySafeTitle?.__single__ : undefined),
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
        const title = r.title || "Receta";
        return {
          id: makeId("rec"),
          title,
          category: r.category || "other",
          difficulty: r.difficulty || "easy",
          servings: Math.max(1, Number(r.servings) || 2),
          prepMinutes: Math.max(0, Number(r.prepMinutes) || 0),
          cookMinutes: Math.max(0, Number(r.cookMinutes) || 0),
          photoUri: undefined,
          photoUris: [],
          voiceNoteUri:
            audioBySafeTitle?.[normalizeSlug(title)] ||
            (rawList.length === 1 ? audioBySafeTitle?.__single__ : undefined),
          utensils: Array.isArray(r.utensils) ? r.utensils : [],
          ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
          steps: Array.isArray(r.steps) ? r.steps : [],
          familyNotes: r.familyNotes || "",
          favorite: Boolean(r.favorite),
          createdAt: now,
          updatedAt: now,
        };
      });
      const { recipes, categories, cookbook, savedBooks } = get();
      const next = [...imported, ...recipes];
      const nextBook = {
        ...cookbook,
        selectedRecipeIds: [
          ...cookbook.selectedRecipeIds,
          ...imported.map((r) => r.id),
        ],
      };
      set({ recipes: next, cookbook: nextBook });
      persist(next, categories, nextBook, savedBooks);
      return { ok: true, count: imported.length };
    } catch {
      return { ok: false, count: 0 };
    }
  },
}));
