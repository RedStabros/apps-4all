import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  NativeModules,
  Platform,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import { SettingsModal4All } from "@apps4all/ui-components";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import * as Sharing from "expo-sharing";
import Svg, { Path } from "react-native-svg";
import {
  Sparkles,
  Image as ImageIcon,
  Camera,
  Settings,
  Undo2,
  Redo2,
  RotateCw,
  FlipHorizontal,
  Save,
  Eye,
  Heart,
  Sliders,
  Smile,
  Type,
  Sticker,
  Frame,
  Shield,
  Bookmark,
  Trash2,
  X,
} from "lucide-react-native";
import {
  FILTERS_CATALOG,
  FilterCategoryId,
  GpuFilterParams,
  mergeFilterWithAdjustments,
} from "../data/filtersCatalog";
import { STICKERS_CATALOG } from "../data/stickersCatalog";
import {
  useStudioStore,
  FrameStyle,
  TextOverlayStyle,
} from "../store/useStudioStore";
import { StudioSlider } from "../components/StudioSlider";

type ToolTab = "filters" | "beauty" | "adjust" | "stickers" | "text" | "extras";

const FILTER_CATEGORIES: ("favorites" | FilterCategoryId)[] = [
  "portrait",
  "film35",
  "cinema",
  "food",
  "travel",
  "bw",
  "pastel",
  "classic",
  "favorites",
];

const TEXT_COLORS = ["#FFFFFF", "#09090B", "#2DD4BF", "#FBBF24", "#FB7185", "#60A5FA"];

export default function MainScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const accentColor = colorScheme === "dark" ? "#2DD4BF" : "#0F766E";

  const {
    favoriteFilterIds,
    savedRecipes,
    hydrated,
    sourceUri,
    activeFilterId,
    filterIntensity,
    adjustments,
    frame,
    mosaicEnabled,
    texts,
    stickers,
    undoStack,
    redoStack,
    hydrate,
    setSourceUri,
    selectFilter,
    setFilterIntensity,
    setAdjustment,
    setFrame,
    toggleMosaic,
    addText,
    removeText,
    addSticker,
    removeSticker,
    undo,
    redo,
    resetEdits,
    toggleFavoriteFilter,
    saveCurrentAsRecipe,
    applyRecipe,
    deleteRecipe,
  } = useStudioStore();

  const [toolTab, setToolTab] = useState<ToolTab>("filters");
  const [filterCat, setFilterCat] = useState<"favorites" | FilterCategoryId>("portrait");
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [compareBefore, setCompareBefore] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [textDraft, setTextDraft] = useState("");
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [textStyle, setTextStyle] = useState<TextOverlayStyle>("pill");
  const [recipeNameDraft, setRecipeNameDraft] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const activePreset = useMemo(
    () => FILTERS_CATALOG.find((f) => f.id === activeFilterId) || null,
    [activeFilterId]
  );

  const combinedParams: GpuFilterParams = useMemo(
    () => mergeFilterWithAdjustments(activePreset, filterIntensity, adjustments),
    [activePreset, filterIntensity, adjustments]
  );

  // Debounced GPU OpenGL ES preview (max 1080px for 60fps low-RAM responsiveness)
  useEffect(() => {
    if (!sourceUri) {
      setPreviewUri(null);
      return;
    }
    if (Platform.OS !== "android" || !NativeModules.PhotoStudioGpu4All?.renderPreview) {
      setPreviewUri(sourceUri);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setRendering(true);
      try {
        const outUri: string = await NativeModules.PhotoStudioGpu4All.renderPreview(
          sourceUri,
          JSON.stringify(combinedParams),
          1080
        );
        setPreviewUri(outUri);
      } catch {
        setPreviewUri(sourceUri);
      } finally {
        setRendering(false);
      }
    }, 90);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [sourceUri, combinedParams]);

  const handlePickPhoto = async (useCamera: boolean) => {
    const res = useCamera
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.95 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.95 });
    if (!res.canceled && res.assets[0]?.uri) {
      setSourceUri(res.assets[0].uri);
      setPreviewUri(res.assets[0].uri);
    }
  };

  const handleTransform = async (op: "rotate" | "flip") => {
    if (!sourceUri) return;
    try {
      const action: ImageManipulator.Action =
        op === "rotate"
          ? { rotate: 90 }
          : { flip: ImageManipulator.FlipType.Horizontal };
      const out = await ImageManipulator.manipulateAsync(sourceUri, [action], {
        compress: 0.95,
        format: ImageManipulator.SaveFormat.JPEG,
      });
      setSourceUri(out.uri);
      setPreviewUri(out.uri);
    } catch {
      // Ignore
    }
  };

  const handleExport = async () => {
    if (!sourceUri) return;
    setExporting(true);
    try {
      if (Platform.OS === "android" && NativeModules.PhotoStudioGpu4All?.exportFullResolution) {
        await NativeModules.PhotoStudioGpu4All.exportFullResolution(
          sourceUri,
          JSON.stringify(combinedParams),
          JSON.stringify({
            frame,
            mosaicEnabled,
            texts,
          }),
          94
        );
        Alert.alert(t("est_app_name"), t("est_saved_gallery_ok"));
      } else {
        await Sharing.shareAsync(previewUri || sourceUri);
      }
    } catch {
      Alert.alert(t("est_app_name"), t("est_export_error"));
    } finally {
      setExporting(false);
    }
  };

  const visibleFilters = useMemo(() => {
    if (filterCat === "favorites") {
      return FILTERS_CATALOG.filter((f) => favoriteFilterIds.includes(f.id));
    }
    return FILTERS_CATALOG.filter((f) => f.category === filterCat);
  }, [filterCat, favoriteFilterIds]);

  if (!hydrated) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-zinc-50 dark:bg-zinc-950 items-center justify-center"
      >
        <Sparkles size={32} color={accentColor} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1 bg-zinc-50 dark:bg-zinc-950"
    >
      {/* Top Bar */}
      <View className="px-4 py-2.5 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View className="w-8 h-8 rounded-xl bg-teal-700 dark:bg-teal-500 items-center justify-center me-2.5">
            <Sparkles size={17} color="#ffffff" />
          </View>
          <Text className="text-base font-black text-zinc-900 dark:text-white">
            {t("est_app_name")}
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5">
          {sourceUri && (
            <>
              <TouchableOpacity
                disabled={undoStack.length === 0}
                onPress={undo}
                className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
                style={{ opacity: undoStack.length === 0 ? 0.35 : 1 }}
              >
                <Undo2 size={16} color="#71717a" />
              </TouchableOpacity>
              <TouchableOpacity
                disabled={redoStack.length === 0}
                onPress={redo}
                className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
                style={{ opacity: redoStack.length === 0 ? 0.35 : 1 }}
              >
                <Redo2 size={16} color="#71717a" />
              </TouchableOpacity>
              <TouchableOpacity
                onPressIn={() => setCompareBefore(true)}
                onPressOut={() => setCompareBefore(false)}
                className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
              >
                <Eye size={16} color={compareBefore ? accentColor : "#71717a"} />
              </TouchableOpacity>
              <TouchableOpacity
                disabled={exporting}
                onPress={handleExport}
                className="px-3 py-1.5 rounded-xl bg-teal-700 dark:bg-teal-500 flex-row items-center"
                style={{ opacity: exporting ? 0.6 : 1 }}
              >
                <Save size={14} color="#ffffff" />
                <Text className="text-xs font-bold text-white ms-1">
                  {exporting ? "..." : t("est_save")}
                </Text>
              </TouchableOpacity>
            </>
          )}
          <TouchableOpacity
            onPress={() => setSettingsOpen(true)}
            className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
          >
            <Settings size={17} color="#71717a" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Empty State vs Active Studio */}
      {!sourceUri ? (
        <View className="flex-1 items-center justify-center px-6">
          <View className="w-20 h-20 rounded-3xl bg-teal-50 dark:bg-teal-950/60 items-center justify-center mb-4">
            <Sparkles size={38} color={accentColor} />
          </View>
          <Text className="text-xl font-black text-zinc-900 dark:text-white text-center mb-1.5">
            {t("est_hero_title")}
          </Text>
          <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-center mb-6 leading-5">
            {t("est_hero_subtitle")}
          </Text>
          <View className="flex-row gap-3 w-full">
            <TouchableOpacity
              onPress={() => handlePickPhoto(false)}
              className="flex-1 py-4 rounded-2xl bg-teal-700 dark:bg-teal-500 flex-row items-center justify-center"
            >
              <ImageIcon size={18} color="#ffffff" />
              <Text className="text-sm font-bold text-white ms-2">
                {t("est_pick_gallery")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handlePickPhoto(true)}
              className="flex-1 py-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex-row items-center justify-center"
            >
              <Camera size={18} color={accentColor} />
              <Text className="text-sm font-bold text-zinc-900 dark:text-white ms-2">
                {t("est_take_photo")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View className="flex-1">
          {/* Preview Canvas */}
          <View className="flex-1 items-center justify-center p-3 bg-zinc-950 relative">
            <View
              className={`w-full h-full items-center justify-center overflow-hidden ${
                frame === "polaroid"
                  ? "bg-white p-3 pb-10 rounded-md"
                  : frame === "film35"
                    ? "bg-zinc-900 p-3 border-2 border-zinc-700 rounded-md"
                    : frame === "minimal"
                      ? "bg-white p-2.5 rounded-sm"
                      : ""
              }`}
            >
              <Image
                source={{ uri: compareBefore ? sourceUri : previewUri || sourceUri }}
                className="w-full h-full"
                resizeMode="contain"
              />

              {/* Live Mosaic Indicator */}
              {!compareBefore && mosaicEnabled && (
                <View className="absolute px-3 py-1.5 rounded-lg bg-zinc-900/80 border border-teal-400">
                  <Text className="text-[11px] font-bold text-teal-300">
                    {t("est_mosaic_active")}
                  </Text>
                </View>
              )}

              {/* Live Text Overlays */}
              {!compareBefore &&
                texts.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    onLongPress={() => removeText(item.id)}
                    style={{ top: `${Math.round(item.y * 80)}%` }}
                    className={`absolute px-3 py-1 rounded-lg ${
                      item.style === "pill" ? "bg-zinc-950/75" : ""
                    }`}
                  >
                    <Text
                      style={{ color: item.color }}
                      className="text-base font-black text-center"
                    >
                      {item.text}
                    </Text>
                  </TouchableOpacity>
                ))}

              {/* Live Vector SVG Stickers */}
              {!compareBefore &&
                stickers.map((s) => {
                  const def = STICKERS_CATALOG.find((x) => x.id === s.stickerId);
                  if (!def) return null;
                  return (
                    <TouchableOpacity
                      key={s.id}
                      onLongPress={() => removeSticker(s.id)}
                      style={{
                        position: "absolute",
                        top: `${Math.round(s.y * 75)}%`,
                        start: `${Math.round(s.x * 75)}%`,
                      }}
                    >
                      <Svg width={54} height={54} viewBox={def.viewBox}>
                        {def.paths.map((p, idx) => (
                          <React.Fragment key={idx}>
                            <Path
                              d={p.d}
                              fill={p.fill || "none"}
                              stroke={p.stroke}
                              strokeWidth={p.strokeWidth}
                            />
                          </React.Fragment>
                        ))}
                      </Svg>
                    </TouchableOpacity>
                  );
                })}
            </View>

            {rendering && (
              <View className="absolute top-4 end-4 bg-black/70 px-2.5 py-1 rounded-full flex-row items-center">
                <ActivityIndicator size="small" color="#2DD4BF" />
              </View>
            )}

            {/* Quick Canvas Actions */}
            <View className="absolute bottom-4 start-4 flex-row gap-2">
              <TouchableOpacity
                onPress={() => handlePickPhoto(false)}
                className="px-2.5 py-1.5 rounded-lg bg-black/70 flex-row items-center"
              >
                <ImageIcon size={13} color="#ffffff" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleTransform("rotate")}
                className="px-2.5 py-1.5 rounded-lg bg-black/70"
              >
                <RotateCw size={13} color="#ffffff" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleTransform("flip")}
                className="px-2.5 py-1.5 rounded-lg bg-black/70"
              >
                <FlipHorizontal size={13} color="#ffffff" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={resetEdits}
                className="px-2.5 py-1.5 rounded-lg bg-black/70"
              >
                <Text className="text-[11px] font-bold text-white">
                  {t("est_reset")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bottom Editor Panel */}
          <View className="bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 max-h-[44%]">
            <ScrollView
              className="px-4 pt-3"
              contentContainerStyle={{ paddingBottom: 14 }}
              keyboardShouldPersistTaps="handled"
            >
              {/* TAB 1: 80 FILTERS */}
              {toolTab === "filters" && (
                <View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className="mb-2.5"
                    contentContainerStyle={{ gap: 6 }}
                  >
                    {FILTER_CATEGORIES.map((cat) => {
                      const active = filterCat === cat;
                      return (
                        <TouchableOpacity
                          key={cat}
                          onPress={() => setFilterCat(cat)}
                          className={`px-3 py-1 rounded-full border ${
                            active
                              ? "bg-teal-700 border-teal-700"
                              : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                          }`}
                        >
                          <Text
                            className={`text-xs font-bold ${
                              active
                                ? "text-white"
                                : "text-zinc-700 dark:text-zinc-300"
                            }`}
                          >
                            {t(`est_fcat_${cat}`)}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className="mb-3"
                    contentContainerStyle={{ gap: 8 }}
                  >
                    <TouchableOpacity
                      onPress={() => selectFilter(null)}
                      className={`w-16 items-center p-1.5 rounded-xl border ${
                        activeFilterId === null
                          ? "border-teal-600 bg-teal-50 dark:bg-teal-950/50"
                          : "border-zinc-200 dark:border-zinc-800"
                      }`}
                    >
                      <View className="w-11 h-11 rounded-lg bg-zinc-200 dark:bg-zinc-700 mb-1" />
                      <Text
                        numberOfLines={1}
                        className="text-[10px] font-bold text-zinc-700 dark:text-zinc-300"
                      >
                        {t("est_original")}
                      </Text>
                    </TouchableOpacity>
                    {visibleFilters.map((f) => {
                      const selected = activeFilterId === f.id;
                      const fav = favoriteFilterIds.includes(f.id);
                      return (
                        <TouchableOpacity
                          key={f.id}
                          onPress={() => selectFilter(f.id)}
                          onLongPress={() => toggleFavoriteFilter(f.id)}
                          className={`w-16 items-center p-1.5 rounded-xl border ${
                            selected
                              ? "border-teal-600 bg-teal-50 dark:bg-teal-950/50"
                              : "border-zinc-200 dark:border-zinc-800"
                          }`}
                        >
                          <View
                            style={{ backgroundColor: f.swatch }}
                            className="w-11 h-11 rounded-lg mb-1 items-end justify-start p-1"
                          >
                            {fav && <Heart size={10} color="#ffffff" fill="#ffffff" />}
                          </View>
                          <Text
                            numberOfLines={1}
                            className="text-[10px] font-bold text-zinc-700 dark:text-zinc-300"
                          >
                            {f.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  {activeFilterId && (
                    <StudioSlider
                      label={t("est_intensity")}
                      value={filterIntensity}
                      min={0}
                      max={1}
                      step={0.05}
                      accentColor={accentColor}
                      onChange={setFilterIntensity}
                    />
                  )}
                </View>
              )}

              {/* TAB 2: NATURAL BEAUTY (0% Distortion) */}
              {toolTab === "beauty" && (
                <View>
                  <StudioSlider
                    label={t("est_beauty_smooth")}
                    value={adjustments.skinSmooth}
                    min={0}
                    max={1}
                    step={0.05}
                    accentColor={accentColor}
                    onChange={(v) => setAdjustment("skinSmooth", v)}
                  />
                  <StudioSlider
                    label={t("est_beauty_light")}
                    value={adjustments.shadows}
                    min={-0.5}
                    max={0.8}
                    step={0.05}
                    accentColor={accentColor}
                    onChange={(v) => setAdjustment("shadows", v)}
                  />
                  <StudioSlider
                    label={t("est_adj_sharpen")}
                    value={adjustments.sharpen}
                    min={0}
                    max={1}
                    step={0.05}
                    accentColor={accentColor}
                    onChange={(v) => setAdjustment("sharpen", v)}
                  />
                </View>
              )}

              {/* TAB 3: PRO ADJUSTMENTS */}
              {toolTab === "adjust" && (
                <View>
                  {(
                    [
                      ["exposure", -1, 1],
                      ["contrast", -1, 1],
                      ["highlights", -1, 1],
                      ["shadows", -1, 1],
                      ["temperature", -1, 1],
                      ["tint", -1, 1],
                      ["vibrance", -1, 1],
                      ["saturation", -1, 1],
                      ["fade", 0, 0.35],
                      ["vignette", 0, 1],
                      ["grain", 0, 0.35],
                    ] as [keyof GpuFilterParams, number, number][]
                  ).map(([k, lo, hi]) => (
                    <StudioSlider
                      key={k}
                      label={t(`est_adj_${k}`)}
                      value={adjustments[k]}
                      min={lo}
                      max={hi}
                      step={0.05}
                      accentColor={accentColor}
                      onChange={(v) => setAdjustment(k, v)}
                    />
                  ))}
                </View>
              )}

              {/* TAB 4: VECTOR SVG STICKERS */}
              {toolTab === "stickers" && (
                <View>
                  <View className="flex-row flex-wrap gap-2 mb-2">
                    {STICKERS_CATALOG.map((st) => (
                      <TouchableOpacity
                        key={st.id}
                        onPress={() => addSticker(st.id)}
                        className="w-16 h-16 rounded-xl bg-zinc-900 border border-zinc-700 items-center justify-center"
                      >
                        <Svg width={36} height={36} viewBox={st.viewBox}>
                          {st.paths.map((p, idx) => (
                            <React.Fragment key={idx}>
                              <Path
                                d={p.d}
                                fill={p.fill || "none"}
                                stroke={p.stroke}
                                strokeWidth={p.strokeWidth}
                              />
                            </React.Fragment>
                          ))}
                        </Svg>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {stickers.length > 0 && (
                    <Text className="text-[11px] text-zinc-500 text-start">
                      {t("est_longpress_remove")}
                    </Text>
                  )}
                </View>
              )}

              {/* TAB 5: TEXT OVERLAYS */}
              {toolTab === "text" && (
                <View className="gap-2.5">
                  <View className="flex-row gap-2">
                    <TextInput
                      value={textDraft}
                      onChangeText={setTextDraft}
                      placeholder={t("est_text_placeholder")}
                      placeholderTextColor="#a1a1aa"
                      className="flex-1 bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                    />
                    <TouchableOpacity
                      onPress={() => {
                        addText(textDraft, textColor, textStyle);
                        setTextDraft("");
                      }}
                      className="px-4 rounded-xl bg-teal-700 dark:bg-teal-500 items-center justify-center"
                    >
                      <Text className="text-xs font-bold text-white">
                        {t("est_add_text")}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View className="flex-row items-center gap-2">
                    {(["pill", "shadow", "clean"] as TextOverlayStyle[]).map((st) => (
                      <TouchableOpacity
                        key={st}
                        onPress={() => setTextStyle(st)}
                        className={`px-3 py-1.5 rounded-lg border ${
                          textStyle === st
                            ? "bg-teal-700 border-teal-700"
                            : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            textStyle === st ? "text-white" : "text-zinc-600 dark:text-zinc-300"
                          }`}
                        >
                          {t(`est_tstyle_${st}`)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <View className="flex-row gap-2">
                    {TEXT_COLORS.map((hex) => (
                      <TouchableOpacity
                        key={hex}
                        onPress={() => setTextColor(hex)}
                        style={{ backgroundColor: hex }}
                        className="w-7 h-7 rounded-full border border-zinc-400"
                      />
                    ))}
                  </View>
                  {texts.map((item) => (
                    <View
                      key={item.id}
                      className="flex-row items-center justify-between bg-zinc-50 dark:bg-zinc-800 rounded-lg px-3 py-1.5"
                    >
                      <Text className="text-xs text-zinc-800 dark:text-zinc-200">
                        {item.text}
                      </Text>
                      <TouchableOpacity onPress={() => removeText(item.id)}>
                        <X size={14} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}

              {/* TAB 6: FRAMES, PRIVACY MOSAIC & MY RECIPES */}
              {toolTab === "extras" && (
                <View className="gap-3">
                  <View className="flex-row gap-1.5">
                    {(["none", "polaroid", "film35", "minimal"] as FrameStyle[]).map((fr) => (
                      <TouchableOpacity
                        key={fr}
                        onPress={() => setFrame(fr)}
                        className={`flex-1 py-2 rounded-xl border items-center ${
                          frame === fr
                            ? "bg-teal-700 border-teal-700"
                            : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            frame === fr ? "text-white" : "text-zinc-700 dark:text-zinc-300"
                          }`}
                        >
                          {t(`est_frame_${fr}`)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <TouchableOpacity
                    onPress={toggleMosaic}
                    className={`flex-row items-center justify-center py-2.5 rounded-xl border ${
                      mosaicEnabled
                        ? "bg-teal-700 border-teal-700"
                        : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                    }`}
                  >
                    <Shield size={15} color={mosaicEnabled ? "#ffffff" : accentColor} />
                    <Text
                      className={`text-xs font-bold ms-2 ${
                        mosaicEnabled ? "text-white" : "text-zinc-800 dark:text-zinc-200"
                      }`}
                    >
                      {t("est_privacy_mosaic")}
                    </Text>
                  </TouchableOpacity>

                  {/* Save My Recipe */}
                  <View className="flex-row gap-2">
                    <TextInput
                      value={recipeNameDraft}
                      onChangeText={setRecipeNameDraft}
                      placeholder={t("est_recipe_name_ph")}
                      placeholderTextColor="#a1a1aa"
                      className="flex-1 bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                    />
                    <TouchableOpacity
                      onPress={() => {
                        if (!recipeNameDraft.trim()) return;
                        saveCurrentAsRecipe(recipeNameDraft);
                        setRecipeNameDraft("");
                      }}
                      className="px-3.5 rounded-xl bg-teal-700 items-center justify-center flex-row"
                    >
                      <Bookmark size={14} color="#ffffff" />
                    </TouchableOpacity>
                  </View>

                  {savedRecipes.map((r) => (
                    <View
                      key={r.id}
                      className="flex-row items-center justify-between bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2"
                    >
                      <TouchableOpacity
                        onPress={() => applyRecipe(r)}
                        className="flex-1 me-2"
                      >
                        <Text className="text-xs font-bold text-zinc-900 dark:text-white text-start">
                          {r.name}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => deleteRecipe(r.id)}>
                        <Trash2 size={14} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>

            {/* Bottom Tool Selector Bar */}
            <View className="flex-row border-t border-zinc-200 dark:border-zinc-800 px-2 py-2 bg-zinc-50 dark:bg-zinc-950">
              {(
                [
                  { id: "filters", icon: Sparkles, label: t("est_tab_filters") },
                  { id: "beauty", icon: Smile, label: t("est_tab_beauty") },
                  { id: "adjust", icon: Sliders, label: t("est_tab_adjust") },
                  { id: "stickers", icon: Sticker, label: t("est_tab_stickers") },
                  { id: "text", icon: Type, label: t("est_tab_text") },
                  { id: "extras", icon: Frame, label: t("est_tab_extras") },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = toolTab === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => setToolTab(item.id)}
                    className="flex-1 items-center py-1"
                  >
                    <Icon size={17} color={active ? accentColor : "#71717a"} />
                    <Text
                      numberOfLines={1}
                      className={`text-[10px] font-bold mt-0.5 ${
                        active
                          ? "text-teal-700 dark:text-teal-400"
                          : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      )}

      <SettingsModal4All
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        appName={t("est_app_name")}
        appSlug="estudio-4all"
        appVersion="1.0.0"
        accentColor={accentColor}
        i18nInstance={i18n}
      />
    </SafeAreaView>
  );
}
