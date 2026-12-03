import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import * as ImagePicker from "expo-image-picker";
import { X, Plus, Trash2, Camera, Check } from "lucide-react-native";
import {
  Recipe,
  RecipeCategory,
  RecipeDifficulty,
  RecipeIngredient,
} from "../store/useRecipeStore";
import { saveLocalRecipePhoto } from "../utils/recipeHelpers";

interface RecipeEditorModalProps {
  visible: boolean;
  editing: Recipe | null;
  accentColor: string;
  onClose: () => void;
  onSave: (
    data: Omit<Recipe, "id" | "createdAt" | "updatedAt"> & { id?: string }
  ) => void;
}

const CATEGORIES: RecipeCategory[] = [
  "starters",
  "mains",
  "bakery",
  "desserts",
  "drinks",
  "other",
];

const DIFFICULTIES: RecipeDifficulty[] = ["easy", "medium", "hard"];

export function RecipeEditorModal({
  visible,
  editing,
  accentColor,
  onClose,
  onSave,
}: RecipeEditorModalProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<RecipeCategory>("mains");
  const [difficulty, setDifficulty] = useState<RecipeDifficulty>("easy");
  const [servings, setServings] = useState("4");
  const [prepMinutes, setPrepMinutes] = useState("15");
  const [cookMinutes, setCookMinutes] = useState("30");
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([]);
  const [stepsText, setStepsText] = useState("");
  const [familyNotes, setFamilyNotes] = useState("");

  useEffect(() => {
    if (!visible) return;
    if (editing) {
      setTitle(editing.title);
      setCategory(editing.category);
      setDifficulty(editing.difficulty);
      setServings(String(editing.servings));
      setPrepMinutes(String(editing.prepMinutes));
      setCookMinutes(String(editing.cookMinutes));
      setPhotoUri(editing.photoUri);
      setIngredients(
        editing.ingredients.length > 0
          ? editing.ingredients
          : [{ id: `ing_${Date.now()}`, amount: "", unit: "", name: "" }]
      );
      setStepsText(editing.steps.join("\n"));
      setFamilyNotes(editing.familyNotes);
    } else {
      setTitle("");
      setCategory("mains");
      setDifficulty("easy");
      setServings("4");
      setPrepMinutes("15");
      setCookMinutes("25");
      setPhotoUri(undefined);
      setIngredients([
        { id: `ing_${Date.now()}`, amount: "", unit: "", name: "" },
      ]);
      setStepsText("");
      setFamilyNotes("");
    }
  }, [visible, editing]);

  const handlePickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]?.uri) {
      try {
        const local = await saveLocalRecipePhoto(res.assets[0].uri);
        setPhotoUri(local);
      } catch {
        setPhotoUri(res.assets[0].uri);
      }
    }
  };

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert(t("rec_app_name"), t("rec_title_required"));
      return;
    }
    const cleanIngs = ingredients.filter((i) => i.name.trim().length > 0);
    const cleanSteps = stepsText
      .split(/\r?\n/)
      .map((s) => s.replace(/^\d+[.)]\s*/, "").trim())
      .filter(Boolean);

    onSave({
      id: editing?.id,
      title: title.trim(),
      category,
      difficulty,
      servings: Math.max(1, parseInt(servings, 10) || 2),
      prepMinutes: Math.max(0, parseInt(prepMinutes, 10) || 0),
      cookMinutes: Math.max(0, parseInt(cookMinutes, 10) || 0),
      photoUri,
      ingredients: cleanIngs,
      steps: cleanSteps,
      familyNotes: familyNotes.trim(),
      favorite: editing?.favorite || false,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-zinc-50 dark:bg-zinc-950"
      >
        <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
          <TouchableOpacity onPress={onClose} className="p-1.5">
            <X size={20} color="#71717a" />
          </TouchableOpacity>
          <Text className="text-base font-black text-zinc-900 dark:text-white">
            {editing ? t("rec_edit_recipe") : t("rec_new_recipe")}
          </Text>
          <TouchableOpacity
            onPress={handleSave}
            className="px-3.5 py-1.5 rounded-xl bg-blue-600 dark:bg-blue-500 flex-row items-center"
          >
            <Check size={15} color="#ffffff" />
            <Text className="text-xs font-bold text-white ms-1">
              {t("rec_save")}
            </Text>
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            className="flex-1 px-4 pt-4"
            contentContainerStyle={{ paddingBottom: 60 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Photo picker */}
            <TouchableOpacity
              onPress={handlePickPhoto}
              className="h-40 rounded-2xl bg-zinc-200/70 dark:bg-zinc-900 border border-dashed border-zinc-400 dark:border-zinc-700 overflow-hidden items-center justify-center mb-4"
            >
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="items-center">
                  <Camera size={24} color={accentColor} />
                  <Text className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 mt-1.5">
                    {t("rec_add_photo")}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder={t("rec_title_placeholder")}
              placeholderTextColor="#a1a1aa"
              className="bg-white dark:bg-zinc-900 rounded-xl px-3.5 py-3 text-base font-bold text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 mb-3 text-start"
            />

            {/* Category */}
            <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5 text-start">
              {t("rec_category")}
            </Text>
            <View className="flex-row flex-wrap gap-1.5 mb-3">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl border ${
                      active
                        ? "bg-blue-600 border-blue-600"
                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active ? "text-white" : "text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {t(`rec_cat_${cat}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Difficulty + Numbers */}
            <View className="flex-row gap-2 mb-3">
              {DIFFICULTIES.map((diff) => {
                const active = difficulty === diff;
                return (
                  <TouchableOpacity
                    key={diff}
                    onPress={() => setDifficulty(diff)}
                    className={`flex-1 py-2 rounded-xl border items-center ${
                      active
                        ? "bg-blue-50 dark:bg-blue-950/60 border-blue-600"
                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active
                          ? "text-blue-700 dark:text-blue-300"
                          : "text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      {t(`rec_diff_${diff}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View className="flex-row gap-2 mb-4">
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-zinc-500 mb-1 text-start">
                  {t("rec_servings")}
                </Text>
                <TextInput
                  value={servings}
                  onChangeText={setServings}
                  keyboardType="numeric"
                  className="bg-white dark:bg-zinc-900 rounded-xl px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                />
              </View>
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-zinc-500 mb-1 text-start">
                  {t("rec_prep_min")}
                </Text>
                <TextInput
                  value={prepMinutes}
                  onChangeText={setPrepMinutes}
                  keyboardType="numeric"
                  className="bg-white dark:bg-zinc-900 rounded-xl px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                />
              </View>
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-zinc-500 mb-1 text-start">
                  {t("rec_cook_min")}
                </Text>
                <TextInput
                  value={cookMinutes}
                  onChangeText={setCookMinutes}
                  keyboardType="numeric"
                  className="bg-white dark:bg-zinc-900 rounded-xl px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                />
              </View>
            </View>

            {/* Structured ingredients */}
            <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
              {t("rec_ingredients")}
            </Text>
            <View className="gap-2 mb-4">
              {ingredients.map((ing) => (
                <View key={ing.id} className="flex-row items-center gap-1.5">
                  <TextInput
                    value={ing.amount}
                    onChangeText={(v) =>
                      setIngredients((list) =>
                        list.map((x) =>
                          x.id === ing.id ? { ...x, amount: v } : x
                        )
                      )
                    }
                    placeholder="1/2"
                    placeholderTextColor="#a1a1aa"
                    className="w-16 bg-white dark:bg-zinc-900 rounded-lg px-2 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                  />
                  <TextInput
                    value={ing.unit}
                    onChangeText={(v) =>
                      setIngredients((list) =>
                        list.map((x) =>
                          x.id === ing.id ? { ...x, unit: v } : x
                        )
                      )
                    }
                    placeholder={t("rec_unit_ph")}
                    placeholderTextColor="#a1a1aa"
                    className="w-20 bg-white dark:bg-zinc-900 rounded-lg px-2 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                  />
                  <TextInput
                    value={ing.name}
                    onChangeText={(v) =>
                      setIngredients((list) =>
                        list.map((x) =>
                          x.id === ing.id ? { ...x, name: v } : x
                        )
                      )
                    }
                    placeholder={t("rec_ing_name_ph")}
                    placeholderTextColor="#a1a1aa"
                    className="flex-1 bg-white dark:bg-zinc-900 rounded-lg px-2.5 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                  />
                  <TouchableOpacity
                    onPress={() =>
                      setIngredients((list) =>
                        list.filter((x) => x.id !== ing.id)
                      )
                    }
                    className="p-1.5"
                  >
                    <Trash2 size={15} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity
                onPress={() =>
                  setIngredients((list) => [
                    ...list,
                    { id: `ing_${Date.now()}`, amount: "", unit: "", name: "" },
                  ])
                }
                className="flex-row items-center justify-center py-2.5 rounded-xl border border-dashed border-blue-500 bg-blue-50/50 dark:bg-blue-950/30"
              >
                <Plus size={15} color={accentColor} />
                <Text className="text-xs font-bold text-blue-600 dark:text-blue-400 ms-1.5">
                  {t("rec_add_ingredient")}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Steps */}
            <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
              {t("rec_steps")}
            </Text>
            <TextInput
              value={stepsText}
              onChangeText={setStepsText}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              placeholder={t("rec_steps_placeholder")}
              placeholderTextColor="#a1a1aa"
              className="bg-white dark:bg-zinc-900 rounded-xl p-3 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 min-h-[120px] mb-4 text-start"
            />

            {/* Family Notes */}
            <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
              {t("rec_family_notes")}
            </Text>
            <TextInput
              value={familyNotes}
              onChangeText={setFamilyNotes}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              placeholder={t("rec_notes_placeholder")}
              placeholderTextColor="#a1a1aa"
              className="bg-white dark:bg-zinc-900 rounded-xl p-3 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 min-h-[80px] text-start"
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
