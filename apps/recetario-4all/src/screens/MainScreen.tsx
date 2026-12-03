import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import { SettingsModal4All } from "@apps4all/ui-components";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import * as DocumentPicker from "expo-document-picker";
import {
  ChefHat,
  Settings,
  Plus,
  Search,
  Heart,
  Clock,
  Users,
  Edit3,
  Trash2,
  Download,
  Upload,
} from "lucide-react-native";
import {
  useRecipeStore,
  Recipe,
  RecipeCategory,
} from "../store/useRecipeStore";
import { CookbookPdfLabels } from "../utils/cookbookPdfGenerator";
import { CookingModeModal } from "../components/CookingModeModal";
import { RecipeEditorModal } from "../components/RecipeEditorModal";
import { CookbookBuilderTab } from "../components/CookbookBuilderTab";

type ActiveTab = "recipes" | "book";
const ALL_CATEGORIES: ("all" | "favorites" | RecipeCategory)[] = [
  "all",
  "favorites",
  "starters",
  "mains",
  "bakery",
  "desserts",
  "drinks",
  "other",
];

export default function MainScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const accentColor = colorScheme === "dark" ? "#60A5FA" : "#2563EB";

  const {
    recipes,
    cookbook,
    hydrated,
    hydrate,
    upsertRecipe,
    deleteRecipe,
    toggleFavorite,
    updateCookbook,
    toggleRecipeInBook,
    selectAllInBook,
    importJson,
  } = useRecipeStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>("recipes");
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<"all" | "favorites" | RecipeCategory>("all");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [cookingRecipe, setCookingRecipe] = useState<Recipe | null>(null);

  useEffect(() => {
    hydrate(t("rec_default_book_title"));
  }, [hydrate, t]);

  const pdfLabels: CookbookPdfLabels = useMemo(
    () => ({
      toc: t("rec_book_toc"),
      servings: t("rec_servings"),
      prep: t("rec_prep"),
      cook: t("rec_cook"),
      minutes: t("rec_min_short"),
      utensils: t("rec_utensils"),
      ingredients: t("rec_ingredients"),
      steps: t("rec_steps"),
      notes: t("rec_family_notes"),
      categories: {
        starters: t("rec_cat_starters"),
        mains: t("rec_cat_mains"),
        bakery: t("rec_cat_bakery"),
        desserts: t("rec_cat_desserts"),
        drinks: t("rec_cat_drinks"),
        other: t("rec_cat_other"),
      },
      difficulties: {
        easy: t("rec_diff_easy"),
        medium: t("rec_diff_medium"),
        hard: t("rec_diff_hard"),
      },
    }),
    [t]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((r) => {
      if (filterCat === "favorites" && !r.favorite) return false;
      if (
        filterCat !== "all" &&
        filterCat !== "favorites" &&
        r.category !== filterCat
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [recipes, filterCat, search]);

  const handleBackup = async () => {
    try {
      const path = `${FileSystem.cacheDirectory}recetario-4all-backup.json`;
      await FileSystem.writeAsStringAsync(
        path,
        JSON.stringify({ recipes, cookbook }, null, 2),
        { encoding: FileSystem.EncodingType.UTF8 }
      );
      await Sharing.shareAsync(path, {
        mimeType: "application/json",
        dialogTitle: t("rec_backup_json"),
      });
    } catch {
      Alert.alert(t("rec_app_name"), t("rec_export_error"));
    }
  };

  const handleRestore = async () => {
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["application/json", "text/plain"],
        copyToCacheDirectory: true,
      });
      if (picked.canceled || !picked.assets[0]?.uri) return;
      const raw = await FileSystem.readAsStringAsync(picked.assets[0].uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      const res = importJson(raw);
      Alert.alert(
        t("rec_app_name"),
        res.ok
          ? t("rec_restore_ok", { count: res.count })
          : t("rec_restore_invalid")
      );
    } catch {
      Alert.alert(t("rec_app_name"), t("rec_restore_invalid"));
    }
  };

  if (!hydrated) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-zinc-50 dark:bg-zinc-950 items-center justify-center"
      >
        <ChefHat size={32} color={accentColor} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1 bg-zinc-50 dark:bg-zinc-950"
    >
      {/* Header */}
      <View className="px-4 pt-2 pb-3 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center flex-1 me-2">
            <View className="w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 items-center justify-center me-3">
              <ChefHat size={19} color="#ffffff" />
            </View>
            <View className="flex-1">
              <Text className="text-base font-black text-zinc-900 dark:text-white text-start">
                {t("rec_app_name")}
              </Text>
              <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-start">
                {t("rec_count_label", { count: recipes.length })}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => {
                setEditingRecipe(null);
                setEditorOpen(true);
              }}
              className="px-3 py-2 rounded-xl bg-blue-600 dark:bg-blue-500 flex-row items-center"
            >
              <Plus size={15} color="#ffffff" />
              <Text className="text-xs font-bold text-white ms-1">
                {t("rec_add_short")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSettingsOpen(true)}
              className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
            >
              <Settings size={18} color="#71717a" />
            </TouchableOpacity>
          </View>
        </View>

        <View className="flex-row bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
          {(
            [
              { id: "recipes", label: t("rec_tab_recipes") },
              { id: "book", label: t("rec_tab_book") },
            ] as { id: ActiveTab; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 rounded-lg items-center ${
                  active ? "bg-white dark:bg-zinc-900 shadow-sm" : ""
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    active
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-zinc-500 dark:text-zinc-400"
                  }`}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {activeTab === "recipes" ? (
        <View className="flex-1">
          {/* Search + category filter */}
          <View className="px-4 pt-3 pb-2">
            <View className="flex-row items-center bg-white dark:bg-zinc-900 rounded-xl px-3 border border-zinc-200 dark:border-zinc-800 mb-2.5">
              <Search size={16} color="#a1a1aa" />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder={t("rec_search_placeholder")}
                placeholderTextColor="#a1a1aa"
                className="flex-1 py-2.5 px-2 text-sm text-zinc-900 dark:text-white text-start"
              />
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 6 }}
            >
              {ALL_CATEGORIES.map((cat) => {
                const active = filterCat === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setFilterCat(cat)}
                    className={`px-3 py-1.5 rounded-full border ${
                      active
                        ? "bg-blue-600 border-blue-600"
                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active
                          ? "text-white"
                          : "text-zinc-600 dark:text-zinc-300"
                      }`}
                    >
                      {t(`rec_cat_${cat}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <ScrollView
            className="flex-1 px-4 pt-2"
            contentContainerStyle={{ paddingBottom: 48 }}
          >
            {filtered.length === 0 ? (
              <View className="bg-white dark:bg-zinc-900 rounded-2xl p-8 border border-zinc-200 dark:border-zinc-800 items-center mt-4">
                <ChefHat size={34} color="#a1a1aa" />
                <Text className="text-sm font-bold text-zinc-700 dark:text-zinc-300 mt-3 text-center">
                  {t("rec_empty_title")}
                </Text>
                <Text className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 text-center">
                  {t("rec_empty_desc")}
                </Text>
              </View>
            ) : (
              <View className="gap-3">
                {filtered.map((rec) => {
                  const totalMin = rec.prepMinutes + rec.cookMinutes;
                  return (
                    <TouchableOpacity
                      key={rec.id}
                      activeOpacity={0.8}
                      onPress={() => setCookingRecipe(rec)}
                      className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden"
                    >
                      {(rec.photoUris?.[0] || rec.photoUri) && (
                        <Image
                          source={{ uri: rec.photoUris?.[0] || rec.photoUri }}
                          className="w-full h-36"
                          resizeMode="cover"
                        />
                      )}
                      <View className="p-3.5">
                        <View className="flex-row items-start justify-between">
                          <View className="flex-1 me-2">
                            <Text className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 text-start">
                              {t(`rec_cat_${rec.category}`)} ·{" "}
                              {t(`rec_diff_${rec.difficulty}`)}
                            </Text>
                            <Text className="text-base font-black text-zinc-900 dark:text-white mt-0.5 text-start">
                              {rec.title}
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={() => toggleFavorite(rec.id)}
                            className="p-1.5"
                          >
                            <Heart
                              size={18}
                              color={rec.favorite ? "#e11d48" : "#a1a1aa"}
                              fill={rec.favorite ? "#e11d48" : "transparent"}
                            />
                          </TouchableOpacity>
                        </View>

                        <View className="flex-row items-center justify-between mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800">
                          <View className="flex-row items-center gap-3">
                            <View className="flex-row items-center">
                              <Users size={13} color="#71717a" />
                              <Text className="text-xs text-zinc-600 dark:text-zinc-400 ms-1">
                                {rec.servings}
                              </Text>
                            </View>
                            {totalMin > 0 && (
                              <View className="flex-row items-center">
                                <Clock size={13} color="#71717a" />
                                <Text className="text-xs text-zinc-600 dark:text-zinc-400 ms-1">
                                  {totalMin} {t("rec_min_short")}
                                </Text>
                              </View>
                            )}
                          </View>

                          <View className="flex-row items-center gap-2">
                            <TouchableOpacity
                              onPress={() => {
                                setEditingRecipe(rec);
                                setEditorOpen(true);
                              }}
                              className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                            >
                              <Edit3 size={14} color={accentColor} />
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={() => deleteRecipe(rec.id)}
                              className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                            >
                              <Trash2 size={14} color="#ef4444" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </ScrollView>
        </View>
      ) : (
        <CookbookBuilderTab
          recipes={recipes}
          cookbook={cookbook}
          accentColor={accentColor}
          pdfLabels={pdfLabels}
          onUpdateCookbook={updateCookbook}
          onToggleRecipe={toggleRecipeInBook}
          onSelectAll={selectAllInBook}
        />
      )}

      <CookingModeModal
        visible={Boolean(cookingRecipe)}
        recipe={cookingRecipe}
        accentColor={accentColor}
        pdfLabels={pdfLabels}
        onClose={() => setCookingRecipe(null)}
      />

      <RecipeEditorModal
        visible={editorOpen}
        editing={editingRecipe}
        accentColor={accentColor}
        onClose={() => setEditorOpen(false)}
        onSave={upsertRecipe}
      />

      <SettingsModal4All
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        appName={t("rec_app_name")}
        appSlug="recetario-4all"
        appVersion="1.0.0"
        accentColor={accentColor}
        i18nInstance={i18n}
        appSpecificSection={
          <View className="gap-2">
            <TouchableOpacity
              onPress={handleBackup}
              className="flex-row items-center px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800"
            >
              <Download size={16} color={accentColor} />
              <Text className="text-sm font-semibold text-zinc-900 dark:text-white ms-3">
                {t("rec_backup_json")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleRestore}
              className="flex-row items-center px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800"
            >
              <Upload size={16} color={accentColor} />
              <Text className="text-sm font-semibold text-zinc-900 dark:text-white ms-3">
                {t("rec_restore_json")}
              </Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}
