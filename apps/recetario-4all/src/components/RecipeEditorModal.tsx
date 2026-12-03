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
import { X, Plus, Trash2, Camera, Check, ClipboardPaste, ChevronDown, ChevronUp } from "lucide-react-native";
import {
  Recipe,
  RecipeCategory,
  RecipeCategoryItem,
  RecipeDifficulty,
  RecipeIngredient,
} from "../store/useRecipeStore";
import {
  saveLocalRecipePhoto,
  parseRecipeFromPlainText,
} from "../utils/recipeHelpers";
import { RecipeVoiceNoteCard } from "./RecipeVoiceNoteCard";

interface RecipeEditorModalProps {
  visible: boolean;
  editing: Recipe | null;
  categories: RecipeCategoryItem[];
  getCategoryLabel: (cat: RecipeCategoryItem) => string;
  onAddCategory: (name: string) => RecipeCategoryItem;
  accentColor: string;
  onClose: () => void;
  onSave: (
    data: Omit<Recipe, "id" | "createdAt" | "updatedAt"> & { id?: string }
  ) => void;
}

const DIFFICULTIES: RecipeDifficulty[] = ["easy", "medium", "hard"];

export function RecipeEditorModal({
  visible,
  editing,
  categories,
  getCategoryLabel,
  onAddCategory,
  accentColor,
  onClose,
  onSave,
}: RecipeEditorModalProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<RecipeCategory>("mains");
  const [newCatName, setNewCatName] = useState("");
  const [difficulty, setDifficulty] = useState<RecipeDifficulty>("easy");
  const [servings, setServings] = useState("4");
  const [prepMinutes, setPrepMinutes] = useState("15");
  const [cookMinutes, setCookMinutes] = useState("30");
  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const [voiceNoteUri, setVoiceNoteUri] = useState<string | undefined>(undefined);
  const [utensilPickerOpen, setUtensilPickerOpen] = useState(false);
  const [utensils, setUtensils] = useState<string[]>([]);
  const [utensilInput, setUtensilInput] = useState("");
  const [pasteBoxOpen, setPasteBoxOpen] = useState(false);
  const [pasteRaw, setPasteRaw] = useState("");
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
      setPhotoUris(
        editing.photoUris?.length
          ? editing.photoUris
          : editing.photoUri
            ? [editing.photoUri]
            : []
      );
      setVoiceNoteUri(editing.voiceNoteUri);
      setUtensils(editing.utensils || []);
      setUtensilInput("");
      setPasteBoxOpen(false);
      setPasteRaw("");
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
      setPhotoUris([]);
      setVoiceNoteUri(undefined);
      setUtensils([]);
      setUtensilInput("");
      setPasteBoxOpen(false);
      setPasteRaw("");
      setIngredients([
        { id: `ing_${Date.now()}`, amount: "", unit: "", name: "" },
      ]);
      setStepsText("");
      setFamilyNotes("");
    }
  }, [visible, editing]);

  const handlePickPhoto = async () => {
    const remaining = Math.max(0, 6 - photoUris.length);
    if (remaining === 0) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.length) {
      const optimized: string[] = [];
      for (const asset of res.assets.slice(0, remaining)) {
        try {
          const local = await saveLocalRecipePhoto(asset.uri);
          optimized.push(local);
        } catch {
          optimized.push(asset.uri);
        }
      }
      setPhotoUris((prev) => [...prev, ...optimized].slice(0, 6));
    }
  };

  const handleAddUtensils = () => {
    const tokens = utensilInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;
    setUtensils((prev) => {
      const existing = new Set(prev.map((x) => x.toLowerCase()));
      const next = [...prev];
      for (const tk of tokens) {
        if (!existing.has(tk.toLowerCase())) {
          next.push(tk);
          existing.add(tk.toLowerCase());
        }
      }
      return next;
    });
    setUtensilInput("");
  };

  const handleApplyPastedText = () => {
    const parsed = parseRecipeFromPlainText(pasteRaw);
    if (parsed.title && !title.trim()) setTitle(parsed.title);
    if (parsed.ingredients.length > 0) setIngredients(parsed.ingredients);
    if (parsed.steps.length > 0) setStepsText(parsed.steps.join("\n"));
    setPasteRaw("");
    setPasteBoxOpen(false);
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
      photoUri: photoUris[0],
      photoUris,
      voiceNoteUri,
      utensils,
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
            {/* Quick Paste from WhatsApp / Notes */}
            {!editing && (
              <View className="mb-3">
                <TouchableOpacity
                  onPress={() => setPasteBoxOpen((o) => !o)}
                  className="flex-row items-center justify-center py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800"
                >
                  <ClipboardPaste size={15} color={accentColor} />
                  <Text className="text-xs font-bold text-blue-700 dark:text-blue-300 ms-1.5">
                    {t("rec_paste_import_btn")}
                  </Text>
                </TouchableOpacity>
                {pasteBoxOpen && (
                  <View className="mt-2 bg-white dark:bg-zinc-900 rounded-xl p-3 border border-zinc-200 dark:border-zinc-800 gap-2">
                    <TextInput
                      value={pasteRaw}
                      onChangeText={setPasteRaw}
                      multiline
                      numberOfLines={4}
                      textAlignVertical="top"
                      placeholder={t("rec_paste_placeholder")}
                      placeholderTextColor="#a1a1aa"
                      className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-2.5 text-xs text-zinc-900 dark:text-white min-h-[84px] text-start"
                    />
                    <TouchableOpacity
                      onPress={handleApplyPastedText}
                      className="py-2 rounded-lg bg-blue-600 items-center"
                    >
                      <Text className="text-xs font-bold text-white">
                        {t("rec_paste_apply")}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}

            {/* Multi-photo picker (auto-optimized on upload, up to 6) */}
            <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5 text-start">
              {t("rec_photos_label")} ({photoUris.length}/6)
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-4"
              contentContainerStyle={{ gap: 10 }}
            >
              {photoUris.map((uri, idx) => (
                <View
                  key={uri + idx}
                  className="w-28 h-28 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 relative"
                >
                  <Image
                    source={{ uri }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    onPress={() =>
                      setPhotoUris((list) => list.filter((_, i) => i !== idx))
                    }
                    className="absolute top-1.5 end-1.5 w-6 h-6 rounded-full bg-black/70 items-center justify-center"
                  >
                    <X size={13} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              ))}
              {photoUris.length < 6 && (
                <TouchableOpacity
                  onPress={handlePickPhoto}
                  className="w-28 h-28 rounded-2xl bg-zinc-200/70 dark:bg-zinc-900 border border-dashed border-zinc-400 dark:border-zinc-700 items-center justify-center px-2"
                >
                  <Camera size={22} color={accentColor} />
                  <Text className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mt-1 text-center">
                    {t("rec_add_photo")}
                  </Text>
                </TouchableOpacity>
              )}
            </ScrollView>

            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder={t("rec_title_placeholder")}
              placeholderTextColor="#a1a1aa"
              className="bg-white dark:bg-zinc-900 rounded-xl px-3.5 py-3 text-base font-bold text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 mb-3 text-start"
            />

            {/* Category (default + custom editable) */}
            <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5 text-start">
              {t("rec_category")}
            </Text>
            <View className="flex-row flex-wrap gap-1.5 mb-2">
              {categories.map((cat) => {
                const active = category === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setCategory(cat.id)}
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
                      {getCategoryLabel(cat)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View className="flex-row gap-2 mb-3">
              <TextInput
                value={newCatName}
                onChangeText={setNewCatName}
                placeholder={t("rec_new_cat_placeholder")}
                placeholderTextColor="#a1a1aa"
                className="flex-1 bg-white dark:bg-zinc-900 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
              />
              <TouchableOpacity
                onPress={() => {
                  if (!newCatName.trim()) return;
                  const created = onAddCategory(newCatName);
                  setCategory(created.id);
                  setNewCatName("");
                }}
                className="px-3.5 rounded-xl bg-zinc-200 dark:bg-zinc-800 items-center justify-center flex-row"
              >
                <Plus size={14} color={accentColor} />
                <Text className="text-xs font-bold text-blue-600 dark:text-blue-400 ms-1">
                  {t("rec_add_short")}
                </Text>
              </TouchableOpacity>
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

            {/* Utensils / Instruments */}
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 text-start">
                {t("rec_utensils")}
              </Text>
              <TouchableOpacity
                onPress={() => setUtensilPickerOpen((v) => !v)}
                className="flex-row items-center px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800"
              >
                <Text className="text-[11px] font-bold text-blue-600 dark:text-blue-400 me-1">
                  {t("rec_utensils_quick_select")}
                </Text>
                {utensilPickerOpen ? (
                  <ChevronUp size={13} color={accentColor} />
                ) : (
                  <ChevronDown size={13} color={accentColor} />
                )}
              </TouchableOpacity>
            </View>

            {utensilPickerOpen && (() => {
              const basicList = t("rec_utensils_presets_basic")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
              const appList = t("rec_utensils_presets_appliances")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
              const togglePreset = (item: string) => {
                setUtensils((list) => {
                  const exists = list.some(
                    (x) => x.toLowerCase() === item.toLowerCase()
                  );
                  return exists
                    ? list.filter((x) => x.toLowerCase() !== item.toLowerCase())
                    : [...list, item];
                });
              };
              const renderGroup = (label: string, items: string[]) => (
                <View className="mb-2.5">
                  <Text className="text-[10px] font-black uppercase tracking-wider text-zinc-400 mb-1.5 text-start">
                    {label}
                  </Text>
                  <View className="flex-row flex-wrap gap-1.5">
                    {items.map((item) => {
                      const active = utensils.some(
                        (x) => x.toLowerCase() === item.toLowerCase()
                      );
                      return (
                        <TouchableOpacity
                          key={item}
                          onPress={() => togglePreset(item)}
                          className={`flex-row items-center px-2.5 py-1.5 rounded-full border ${
                            active
                              ? "bg-blue-600 dark:bg-blue-500 border-blue-600 dark:border-blue-500"
                              : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                          }`}
                        >
                          {active && (
                            <Check size={11} color="#ffffff" style={{ marginEnd: 4 }} />
                          )}
                          <Text
                            className={`text-xs font-semibold ${
                              active
                                ? "text-white"
                                : "text-zinc-700 dark:text-zinc-300"
                            }`}
                          >
                            {item}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              );
              return (
                <View className="bg-white dark:bg-zinc-900 rounded-2xl p-3 border border-zinc-200 dark:border-zinc-800 mb-2.5">
                  {renderGroup(t("rec_utensils_group_basic"), basicList)}
                  {renderGroup(t("rec_utensils_group_appliances"), appList)}
                </View>
              );
            })()}

            <View className="flex-row gap-2 mb-2">
              <TextInput
                value={utensilInput}
                onChangeText={setUtensilInput}
                onSubmitEditing={handleAddUtensils}
                placeholder={t("rec_utensils_placeholder")}
                placeholderTextColor="#a1a1aa"
                className="flex-1 bg-white dark:bg-zinc-900 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
              />
              <TouchableOpacity
                onPress={handleAddUtensils}
                className="px-3.5 rounded-xl bg-blue-600 dark:bg-blue-500 items-center justify-center"
              >
                <Plus size={16} color="#ffffff" />
              </TouchableOpacity>
            </View>
            {utensils.length > 0 && (
              <View className="flex-row flex-wrap gap-1.5 mb-4">
                {utensils.map((u) => (
                  <TouchableOpacity
                    key={u}
                    onPress={() =>
                      setUtensils((list) => list.filter((x) => x !== u))
                    }
                    className="flex-row items-center px-2.5 py-1 rounded-full bg-zinc-200/80 dark:bg-zinc-800"
                  >
                    <Text className="text-xs font-medium text-zinc-800 dark:text-zinc-200 me-1">
                      {u}
                    </Text>
                    <X size={11} color="#71717a" />
                  </TouchableOpacity>
                ))}
              </View>
            )}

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

            {/* Optional Local Voice Note */}
            <RecipeVoiceNoteCard
              voiceNoteUri={voiceNoteUri}
              recipeTitle={title}
              accentColor={accentColor}
              editable
              onChangeUri={setVoiceNoteUri}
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
