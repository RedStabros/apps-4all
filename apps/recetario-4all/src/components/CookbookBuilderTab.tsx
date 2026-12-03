import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
} from "react-native";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import * as ImagePicker from "expo-image-picker";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import {
  BookOpen,
  Camera,
  Check,
  Download,
  Share2,
  Trash2,
} from "lucide-react-native";
import {
  Recipe,
  CookbookConfig,
  CookbookFontStyle,
  COOKBOOK_ACCENTS,
  SavedCookbookPdf,
} from "../store/useRecipeStore";
import {
  optimizeRecipePhotoToDataUri,
  saveLocalRecipePhoto,
} from "../utils/recipeHelpers";
import {
  generateCookbookHtml,
  CookbookPdfLabels,
} from "../utils/cookbookPdfGenerator";
import { embedRecipesInPdf } from "../utils/smartRecipePdf";

interface CookbookBuilderTabProps {
  recipes: Recipe[];
  cookbook: CookbookConfig;
  savedBooks: SavedCookbookPdf[];
  accentColor: string;
  pdfLabels: CookbookPdfLabels;
  onUpdateCookbook: (patch: Partial<CookbookConfig>) => void;
  onToggleRecipe: (id: string) => void;
  onSelectAll: (selectAll: boolean) => void;
  onAddSavedBook: (book: SavedCookbookPdf) => void;
  onDeleteSavedBook: (id: string) => void;
}

export function CookbookBuilderTab({
  recipes,
  cookbook,
  savedBooks,
  accentColor,
  pdfLabels,
  onUpdateCookbook,
  onToggleRecipe,
  onSelectAll,
  onAddSavedBook,
  onDeleteSavedBook,
}: CookbookBuilderTabProps) {
  const { t } = useTranslation();
  const [generating, setGenerating] = useState(false);

  const selectedRecipes = recipes.filter((r) =>
    cookbook.selectedRecipeIds.includes(r.id)
  );

  const handlePickCover = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]?.uri) {
      const local = await saveLocalRecipePhoto(res.assets[0].uri);
      onUpdateCookbook({ coverPhotoUri: local });
    }
  };

  const handleGenerateBook = async () => {
    if (selectedRecipes.length === 0) {
      Alert.alert(t("rec_app_name"), t("rec_book_select_at_least_one"));
      return;
    }
    setGenerating(true);
    try {
      const coverData = await optimizeRecipePhotoToDataUri(
        cookbook.coverPhotoUri,
        900
      );
      const photoMap: Record<string, string[]> = {};
      // Optimize sequentially to keep RAM usage flat even on 50-100 recipes
      for (const rec of selectedRecipes) {
        const list = rec.photoUris?.length
          ? rec.photoUris
          : rec.photoUri
            ? [rec.photoUri]
            : [];
        const optimizedList: string[] = [];
        for (const u of list.slice(0, 4)) {
          const d = await optimizeRecipePhotoToDataUri(u, 680);
          if (d) optimizedList.push(d);
        }
        photoMap[rec.id] = optimizedList;
      }

      const html = generateCookbookHtml(
        selectedRecipes,
        photoMap,
        coverData,
        cookbook,
        pdfLabels,
        i18n.language
      );
      const { uri } = await Print.printToFileAsync({ html });
      const safe = (cookbook.title || "Recetario_Familiar")
        .replace(/[^a-zA-Z0-9_\-\s]/g, "")
        .trim()
        .replace(/\s+/g, "_");
      const booksDir = `${FileSystem.documentDirectory}cookbook-pdfs/`;
      const dirInfo = await FileSystem.getInfoAsync(booksDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(booksDir, { intermediates: true });
      }
      const now = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      const target = `${booksDir}${safe || "Recetario_4All"}_${dateStr}.pdf`;
      await FileSystem.copyAsync({ from: uri, to: target });
      await embedRecipesInPdf(target, selectedRecipes);
      onAddSavedBook({
        id: `book_${Date.now()}`,
        title: cookbook.title || t("rec_default_book_title"),
        localUri: target,
        recipeCount: selectedRecipes.length,
        createdAt: Date.now(),
      });
      onAddSavedBook({
        id: `book_${Date.now()}`,
        title: cookbook.title || t("rec_default_book_title"),
        localUri: target,
        recipeCount: selectedRecipes.length,
        createdAt: Date.now(),
      });
      await Sharing.shareAsync(target, {
        mimeType: "application/pdf",
        dialogTitle: cookbook.title || t("rec_book_generate_btn"),
        UTI: "com.adobe.pdf",
      });
    } catch {
      Alert.alert(t("rec_app_name"), t("rec_export_error"));
    } finally {
      setGenerating(false);
    }
  };

  const fontOptions: { id: CookbookFontStyle; label: string }[] = [
    { id: "editorial", label: t("rec_font_editorial") },
    { id: "modern", label: t("rec_font_modern") },
    { id: "rustic", label: t("rec_font_rustic") },
  ];

  return (
    <ScrollView
      className="flex-1 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: 56 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Cover settings */}
      <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-4 gap-3">
        <View className="flex-row items-center">
          <BookOpen size={17} color={accentColor} />
          <Text className="text-sm font-black text-zinc-900 dark:text-white ms-2 text-start">
            {t("rec_book_cover_title")}
          </Text>
        </View>

        <View className="flex-row items-center gap-3">
          <TouchableOpacity
            onPress={handlePickCover}
            className="w-20 h-20 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-dashed border-zinc-400 dark:border-zinc-600 items-center justify-center overflow-hidden"
          >
            {cookbook.coverPhotoUri ? (
              <Image
                source={{ uri: cookbook.coverPhotoUri }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <Camera size={20} color={accentColor} />
            )}
          </TouchableOpacity>
          <View className="flex-1 gap-2">
            <TextInput
              value={cookbook.title}
              onChangeText={(v) => onUpdateCookbook({ title: v })}
              placeholder={t("rec_book_title_ph")}
              placeholderTextColor="#a1a1aa"
              className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2 text-sm font-bold text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
            />
            <TextInput
              value={cookbook.subtitle}
              onChangeText={(v) => onUpdateCookbook({ subtitle: v })}
              placeholder={t("rec_book_subtitle_ph")}
              placeholderTextColor="#a1a1aa"
              className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
            />
          </View>
          {cookbook.coverPhotoUri && (
            <TouchableOpacity
              onPress={() => onUpdateCookbook({ coverPhotoUri: undefined })}
              className="p-2"
            >
              <Trash2 size={16} color="#ef4444" />
            </TouchableOpacity>
          )}
        </View>

        <TextInput
          value={cookbook.author}
          onChangeText={(v) => onUpdateCookbook({ author: v })}
          placeholder={t("rec_book_author_ph")}
          placeholderTextColor="#a1a1aa"
          className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
        />

        <TextInput
          value={cookbook.dedication}
          onChangeText={(v) => onUpdateCookbook({ dedication: v })}
          multiline
          numberOfLines={2}
          textAlignVertical="top"
          placeholder={t("rec_book_dedication_ph")}
          placeholderTextColor="#a1a1aa"
          className="bg-zinc-50 dark:bg-zinc-800 rounded-xl p-3 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 min-h-[64px] text-start"
        />

        {/* Accent palette */}
        <View className="flex-row items-center gap-2.5">
          {COOKBOOK_ACCENTS.map((hex) => {
            const active = cookbook.accentColor === hex;
            return (
              <TouchableOpacity
                key={hex}
                onPress={() => onUpdateCookbook({ accentColor: hex })}
                style={{ backgroundColor: hex }}
                className="w-8 h-8 rounded-full items-center justify-center"
              >
                {active && <Check size={14} color="#ffffff" />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Font style */}
        <View className="flex-row gap-2">
          {fontOptions.map((f) => {
            const active = cookbook.fontStyle === f.id;
            return (
              <TouchableOpacity
                key={f.id}
                onPress={() => onUpdateCookbook({ fontStyle: f.id })}
                className={`flex-1 py-2 rounded-xl border items-center ${
                  active
                    ? "bg-blue-50 dark:bg-blue-950/60 border-blue-600"
                    : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    active
                      ? "text-blue-700 dark:text-blue-300"
                      : "text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Generate Book CTA */}
      <TouchableOpacity
        disabled={generating || selectedRecipes.length === 0}
        onPress={handleGenerateBook}
        className="flex-row items-center justify-center py-3.5 rounded-2xl bg-blue-600 dark:bg-blue-500 mb-4"
        style={{ opacity: generating || selectedRecipes.length === 0 ? 0.5 : 1 }}
      >
        <Download size={18} color="#ffffff" />
        <Text className="text-sm font-bold text-white ms-2">
          {generating
            ? t("rec_book_generating")
            : `${t("rec_book_generate_btn")} (${selectedRecipes.length})`}
        </Text>
      </TouchableOpacity>

      {/* Recipe selection list */}
      <View className="flex-row items-center justify-between mb-2 px-1">
        <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          {t("rec_book_select_recipes")}
        </Text>
        <TouchableOpacity
          onPress={() =>
            onSelectAll(selectedRecipes.length < recipes.length)
          }
        >
          <Text className="text-xs font-bold text-blue-600 dark:text-blue-400">
            {selectedRecipes.length < recipes.length
              ? t("rec_select_all")
              : t("rec_deselect_all")}
          </Text>
        </TouchableOpacity>
      </View>

      <View className="gap-2">
        {recipes.map((rec) => {
          const checked = cookbook.selectedRecipeIds.includes(rec.id);
          return (
            <TouchableOpacity
              key={rec.id}
              onPress={() => onToggleRecipe(rec.id)}
              className="flex-row items-center bg-white dark:bg-zinc-900 rounded-xl p-3 border border-zinc-200 dark:border-zinc-800"
            >
              <View
                className={`w-6 h-6 rounded-lg items-center justify-center me-3 border ${
                  checked
                    ? "bg-blue-600 border-blue-600"
                    : "border-zinc-300 dark:border-zinc-600"
                }`}
              >
                {checked && <Check size={14} color="#ffffff" />}
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-zinc-900 dark:text-white text-start">
                  {rec.title}
                </Text>
                <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-start">
                  {pdfLabels.categories[rec.category] || rec.category} · {rec.servings}{" "}
                  {t("rec_servings")}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Saved PDF Cookbooks Shelf (Alacena) */}
      {savedBooks.length > 0 && (
        <View className="mt-5">
          <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 px-1 text-start">
            {t("rec_book_saved_shelf")} ({savedBooks.length})
          </Text>
          <View className="gap-2">
            {savedBooks.map((book) => (
              <View
                key={book.id}
                className="bg-white dark:bg-zinc-900 rounded-xl p-3 border border-zinc-200 dark:border-zinc-800 flex-row items-center justify-between"
              >
                <View className="flex-row items-center flex-1 me-2">
                  <View className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 items-center justify-center me-2.5">
                    <BookOpen size={15} color={accentColor} />
                  </View>
                  <View className="flex-1">
                    <Text
                      numberOfLines={1}
                      className="text-xs font-bold text-zinc-900 dark:text-white text-start"
                    >
                      {book.title}
                    </Text>
                    <Text className="text-[11px] text-zinc-500 dark:text-zinc-400 text-start">
                      {t("rec_count_label", { count: book.recipeCount })}
                    </Text>
                  </View>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <TouchableOpacity
                    onPress={async () => {
                      try {
                        await Sharing.shareAsync(book.localUri, {
                          mimeType: "application/pdf",
                          dialogTitle: book.title,
                          UTI: "com.adobe.pdf",
                        });
                      } catch {
                        Alert.alert(t("rec_app_name"), t("rec_export_error"));
                      }
                    }}
                    className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Share2 size={15} color={accentColor} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={async () => {
                      try {
                        await FileSystem.deleteAsync(book.localUri, {
                          idempotent: true,
                        });
                      } catch {
                        // Ignore
                      }
                      onDeleteSavedBook(book.id);
                    }}
                    className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Trash2 size={15} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}
