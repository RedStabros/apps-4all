import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Share,
  Alert,
  Vibration,
  NativeModules,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useKeepAwake } from "expo-keep-awake";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import {
  X,
  Minus,
  Plus,
  Check,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Share2,
  FileDown,
  Flame,
} from "lucide-react-native";
import { Recipe } from "../store/useRecipeStore";
import {
  scaleAmount,
  formatRecipeAsText,
  optimizeRecipePhotoToDataUri,
} from "../utils/recipeHelpers";
import {
  generateSingleRecipeHtml,
  CookbookPdfLabels,
} from "../utils/cookbookPdfGenerator";
import { embedRecipesInPdf } from "../utils/smartRecipePdf";
import { RecipeVoiceNoteCard } from "./RecipeVoiceNoteCard";

interface CookingModeModalProps {
  visible: boolean;
  recipe: Recipe | null;
  accentColor: string;
  pdfLabels: CookbookPdfLabels;
  onClose: () => void;
}

function KeepAwakeGuard() {
  useKeepAwake();
  return null;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function CookingModeModal({
  visible,
  recipe,
  accentColor,
  pdfLabels,
  onClose,
}: CookingModeModalProps) {
  const { t } = useTranslation();
  const [servings, setServings] = useState(2);
  const [checkedIngs, setCheckedIngs] = useState<Record<string, boolean>>({});
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (recipe) {
      setServings(Math.max(1, recipe.servings || 2));
      setCheckedIngs({});
      setCheckedSteps({});
      setTimerSec(0);
      setTimerRunning(false);
    }
  }, [recipe]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          Vibration.vibrate([0, 400, 200, 400]);
          Alert.alert(t("rec_timer_done_title"), t("rec_timer_done_msg"));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, t]);

  if (!recipe) return null;

  const handleShareText = async () => {
    const text = formatRecipeAsText(recipe, servings, {
      servings: t("rec_servings"),
      utensils: t("rec_utensils"),
      ingredients: t("rec_ingredients"),
      steps: t("rec_steps"),
      notes: t("rec_family_notes"),
    });
    await Share.share({ message: text });
  };

  const runExportPdf = async (includeAudio: boolean) => {
    setExporting(true);
    try {
      const allUris = recipe.photoUris?.length
        ? recipe.photoUris
        : recipe.photoUri
          ? [recipe.photoUri]
          : [];
      const photoDatas: string[] = [];
      for (const u of allUris.slice(0, 4)) {
        const d = await optimizeRecipePhotoToDataUri(u, 800);
        if (d) photoDatas.push(d);
      }
      const html = generateSingleRecipeHtml(
        recipe,
        servings,
        photoDatas,
        pdfLabels,
        i18n.language
      );
      const { uri } = await Print.printToFileAsync({ html });
      const safe = (recipe.title || "Receta")
        .replace(/[^a-zA-Z0-9_\-\s]/g, "")
        .trim()
        .replace(/\s+/g, "_") || "Receta";
      const pdfTarget = `${FileSystem.cacheDirectory}${safe}.pdf`;
      await FileSystem.copyAsync({ from: uri, to: pdfTarget });
      await embedRecipesInPdf(pdfTarget, [recipe]);

      if (
        includeAudio &&
        recipe.voiceNoteUri &&
        Platform.OS === "android" &&
        NativeModules.RecetarioShare4All?.shareMultiple
      ) {
        const safeAudio = (safe || "Receta").replace(/[^a-zA-Z0-9_\-]/g, "");
        const audioTarget = `${FileSystem.cacheDirectory}${safeAudio}_Audio.m4a`;
        await FileSystem.deleteAsync(audioTarget, { idempotent: true });
        await FileSystem.copyAsync({
          from: recipe.voiceNoteUri,
          to: audioTarget,
        });
        await NativeModules.RecetarioShare4All.shareMultiple(
          [pdfTarget, audioTarget],
          recipe.title
        );
      } else {
        await Sharing.shareAsync(pdfTarget, {
          mimeType: "application/pdf",
          dialogTitle: recipe.title,
          UTI: "com.adobe.pdf",
        });
      }
    } catch {
      Alert.alert(t("rec_app_name"), t("rec_export_error"));
    } finally {
      setExporting(false);
    }
  };

  const handleExportPdf = () => {
    if (recipe.voiceNoteUri) {
      Alert.alert(t("rec_share_pdf_title"), t("rec_share_pdf_choose"), [
        { text: t("rec_cancel"), style: "cancel" },
        { text: t("rec_share_pdf_only"), onPress: () => runExportPdf(false) },
        { text: t("rec_share_pdf_audio"), onPress: () => runExportPdf(true) },
      ]);
      return;
    }
    runExportPdf(false);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      {visible && <KeepAwakeGuard />}
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-zinc-50 dark:bg-zinc-950"
      >
        {/* Top bar */}
        <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
          <View className="flex-row items-center flex-1 me-2">
            <Flame size={18} color={accentColor} />
            <Text
              numberOfLines={1}
              className="text-base font-black text-zinc-900 dark:text-white ms-2 flex-1 text-start"
            >
              {recipe.title}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={handleShareText}
              className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
            >
              <Share2 size={17} color={accentColor} />
            </TouchableOpacity>
            <TouchableOpacity
              disabled={exporting}
              onPress={handleExportPdf}
              className="w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 items-center justify-center"
              style={{ opacity: exporting ? 0.5 : 1 }}
            >
              <FileDown size={17} color="#ffffff" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onClose}
              className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
            >
              <X size={18} color="#71717a" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          className="flex-1 px-4 pt-4"
          contentContainerStyle={{ paddingBottom: 56 }}
        >
          {(() => {
            const gallery = recipe.photoUris?.length
              ? recipe.photoUris
              : recipe.photoUri
                ? [recipe.photoUri]
                : [];
            if (gallery.length === 0) return null;
            return (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="mb-4"
                contentContainerStyle={{ gap: 10 }}
              >
                {gallery.map((u, i) => (
                  <Image
                    key={u + i}
                    source={{ uri: u }}
                    className={
                      gallery.length === 1
                        ? "w-80 h-52 rounded-2xl"
                        : "w-64 h-48 rounded-2xl"
                    }
                    resizeMode="cover"
                  />
                ))}
              </ScrollView>
            );
          })()}

          {recipe.utensils && recipe.utensils.length > 0 && (
            <View className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 border border-zinc-200 dark:border-zinc-800 mb-4">
              <Text className="text-[11px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2 text-start">
                {t("rec_utensils")}
              </Text>
              <View className="flex-row flex-wrap gap-1.5">
                {recipe.utensils.map((u) => (
                  <View
                    key={u}
                    className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Text className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      {u}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {recipe.voiceNoteUri && (
            <RecipeVoiceNoteCard
              voiceNoteUri={recipe.voiceNoteUri}
              recipeTitle={recipe.title}
              accentColor={accentColor}
            />
          )}

          {/* Portion Scaler (full-width compact row) */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl px-4 py-3 border border-zinc-200 dark:border-zinc-800 mb-3 flex-row items-center justify-between">
            <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {t("rec_servings")}
            </Text>
            <View className="flex-row items-center gap-4">
              <TouchableOpacity
                onPress={() => setServings((s) => Math.max(1, s - 1))}
                className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
              >
                <Minus size={16} color={accentColor} />
              </TouchableOpacity>
              <Text className="text-xl font-black text-zinc-900 dark:text-white min-w-[28px] text-center">
                {servings}
              </Text>
              <TouchableOpacity
                onPress={() => setServings((s) => Math.min(50, s + 1))}
                className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
              >
                <Plus size={16} color={accentColor} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Kitchen Cooking Timer (full-width, zero overflow) */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl px-4 py-3 border border-zinc-200 dark:border-zinc-800 mb-4">
            <View className="flex-row items-center justify-between mb-2.5">
              <View className="flex-row items-center">
                <Timer size={15} color={accentColor} />
                <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 ms-1.5">
                  {t("rec_timer")}
                </Text>
              </View>
              <Text className="text-lg font-black font-mono text-zinc-900 dark:text-white">
                {formatTimer(timerSec)}
              </Text>
            </View>
            <View className="flex-row items-center justify-between gap-2">
              <View className="flex-row items-center gap-1.5 flex-wrap">
                {[1, 5, 10, 15].map((m) => (
                  <TouchableOpacity
                    key={m}
                    onPress={() => setTimerSec((prev) => prev + m * 60)}
                    className="px-2.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Text className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                      +{m}m
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View className="flex-row items-center gap-2">
                <TouchableOpacity
                  disabled={timerSec === 0}
                  onPress={() => setTimerRunning((r) => !r)}
                  className="w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 items-center justify-center"
                  style={{ opacity: timerSec === 0 ? 0.4 : 1 }}
                >
                  {timerRunning ? (
                    <Pause size={16} color="#ffffff" />
                  ) : (
                    <Play size={16} color="#ffffff" />
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setTimerRunning(false);
                    setTimerSec(0);
                  }}
                  className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
                >
                  <RotateCcw size={15} color="#71717a" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Ingredients checklist */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-4">
            <Text className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-3 text-start">
              {t("rec_ingredients")}
            </Text>
            <View className="gap-2.5">
              {recipe.ingredients.map((ing) => {
                const done = Boolean(checkedIngs[ing.id]);
                const qty = scaleAmount(ing.amount, recipe.servings, servings);
                return (
                  <TouchableOpacity
                    key={ing.id}
                    onPress={() =>
                      setCheckedIngs((prev) => ({
                        ...prev,
                        [ing.id]: !prev[ing.id],
                      }))
                    }
                    className="flex-row items-center"
                  >
                    <View
                      className={`w-6 h-6 rounded-lg items-center justify-center me-3 border ${
                        done
                          ? "bg-blue-600 border-blue-600"
                          : "border-zinc-300 dark:border-zinc-600"
                      }`}
                    >
                      {done && <Check size={14} color="#ffffff" />}
                    </View>
                    <Text
                      className={`text-base flex-1 text-start ${
                        done
                          ? "line-through text-zinc-400 dark:text-zinc-500"
                          : "text-zinc-900 dark:text-white"
                      }`}
                    >
                      {Boolean(qty || ing.unit) && (
                        <Text className="font-bold">
                          {[qty, ing.unit].filter(Boolean).join(" ")}{" "}
                        </Text>
                      )}
                      {ing.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Steps checklist */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-4">
            <Text className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-3 text-start">
              {t("rec_steps")}
            </Text>
            <View className="gap-3">
              {recipe.steps.map((step, idx) => {
                const done = Boolean(checkedSteps[idx]);
                return (
                  <TouchableOpacity
                    key={idx}
                    onPress={() =>
                      setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className="flex-row items-start"
                  >
                    <View
                      className={`w-7 h-7 rounded-full items-center justify-center me-3 mt-0.5 ${
                        done
                          ? "bg-emerald-600"
                          : "bg-blue-100 dark:bg-blue-950"
                      }`}
                    >
                      {done ? (
                        <Check size={14} color="#ffffff" />
                      ) : (
                        <Text className="text-xs font-black text-blue-700 dark:text-blue-300">
                          {idx + 1}
                        </Text>
                      )}
                    </View>
                    <Text
                      className={`text-base leading-6 flex-1 text-start ${
                        done
                          ? "line-through text-zinc-400 dark:text-zinc-500"
                          : "text-zinc-900 dark:text-white"
                      }`}
                    >
                      {step}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {recipe.familyNotes.trim().length > 0 && (
            <View className="bg-blue-50/70 dark:bg-blue-950/30 rounded-2xl p-4 border border-blue-200 dark:border-blue-900">
              <Text className="text-xs font-black uppercase tracking-wider text-blue-700 dark:text-blue-300 mb-1.5 text-start">
                {t("rec_family_notes")}
              </Text>
              <Text className="text-sm text-zinc-800 dark:text-zinc-200 text-start leading-5">
                {recipe.familyNotes}
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
