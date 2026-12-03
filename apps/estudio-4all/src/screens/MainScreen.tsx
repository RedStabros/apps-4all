import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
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
  Minus,
  Plus,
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
import { DraggableOverlay } from "../components/DraggableOverlay";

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

const TEXT_COLORS = [
  "#FFFFFF",
  "#09090B",
  "#2DD4BF",
  "#FBBF24",
  "#FB7185",
  "#60A5FA",
  "#A78BFA",
  "#34D399",
];

const BEAUTY_QUICK_PRESETS: {
  id: string;
  labelKey: string;
  skinSmooth: number;
  blemishSoft: number;
  skinBrighten: number;
  sharpen: number;
}[] = [
  { id: "off", labelKey: "est_original", skinSmooth: 0, blemishSoft: 0, skinBrighten: 0, sharpen: 0 },
  { id: "natural", labelKey: "est_fcat_portrait", skinSmooth: 0.45, blemishSoft: 0.3, skinBrighten: 0.25, sharpen: 0.25 },
  { id: "soft", labelKey: "est_tstyle_clean", skinSmooth: 0.72, blemishSoft: 0.6, skinBrighten: 0.4, sharpen: 0.3 },
  { id: "porcelain", labelKey: "est_tab_beauty", skinSmooth: 0.9, blemishSoft: 0.85, skinBrighten: 0.55, sharpen: 0.35 },
];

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
    updateText,
    removeText,
    addSticker,
    updateSticker,
    removeSticker,
    pushHistorySnapshot,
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
  // Double-buffered preview URIs to eliminate any white/black flicker on frame swap
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [stablePreviewUri, setStablePreviewUri] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [compareBefore, setCompareBefore] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [textDraft, setTextDraft] = useState("");
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [textStyle, setTextStyle] = useState<TextOverlayStyle>("pill");
  const [recipeNameDraft, setRecipeNameDraft] = useState("");
  const [canvasBox, setCanvasBox] = useState({ w: 320, h: 420 });
  const [imgNatural, setImgNatural] = useState({ w: 1000, h: 1000 });
  const [selectedOverlay, setSelectedOverlay] = useState<{
    kind: "sticker" | "text";
    id: string;
  } | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!sourceUri) return;
    Image.getSize(
      sourceUri,
      (w, h) => {
        if (w > 0 && h > 0) setImgNatural({ w, h });
      },
      () => {}
    );
  }, [sourceUri]);

  // Exact rendered photo rectangle inside canvasBox (excludes black letterbox bars -> 1:1 export match)
  const imgRect = useMemo(() => {
    const cw = Math.max(1, canvasBox.w);
    const ch = Math.max(1, canvasBox.h);
    const aspect = imgNatural.w / Math.max(1, imgNatural.h);
    const boxAspect = cw / ch;
    let w = cw;
    let h = ch;
    if (aspect > boxAspect) {
      w = cw;
      h = cw / aspect;
    } else {
      h = ch;
      w = ch * aspect;
    }
    return {
      w,
      h,
      left: (cw - w) / 2,
      top: (ch - h) / 2,
    };
  }, [canvasBox, imgNatural]);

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

  // Fast 45ms debounced GPU OpenGL ES preview (720px warm-cached -> ~20ms, zero flicker)
  useEffect(() => {
    if (!sourceUri) {
      setPreviewUri(null);
      setStablePreviewUri(null);
      return;
    }
    if (Platform.OS !== "android" || !NativeModules.PhotoStudioGpu4All?.renderPreview) {
      setPreviewUri(sourceUri);
      setStablePreviewUri(sourceUri);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setRendering(true);
      try {
        const outUri: string = await NativeModules.PhotoStudioGpu4All.renderPreview(
          sourceUri,
          JSON.stringify(combinedParams),
          720
        );
        // Empty string means native side coalesced an obsolete frame
        if (outUri) {
          setPreviewUri(outUri);
        }
      } catch {
        setPreviewUri(sourceUri);
      } finally {
        setRendering(false);
      }
    }, 45);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [sourceUri, combinedParams]);

  const handlePickPhoto = async (useCamera: boolean) => {
    const res = useCamera
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.95 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.95 });
    if (!res.canceled && res.assets[0]?.uri) {
      const asset = res.assets[0];
      const uri = asset.uri;
      if (asset.width && asset.height) {
        setImgNatural({ w: asset.width, h: asset.height });
      }
      setSourceUri(uri);
      setPreviewUri(uri);
      setStablePreviewUri(uri);
      setSelectedOverlay(null);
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
      setStablePreviewUri(out.uri);
    } catch {
      // Ignore
    }
  };

  const handleExport = async () => {
    if (!sourceUri) return;
    setSelectedOverlay(null);
    setExporting(true);
    try {
      // Resolve vector SVG paths for native full-res sticker rendering
      const resolvedStickers = stickers
        .map((s) => {
          const def = STICKERS_CATALOG.find((x) => x.id === s.stickerId);
          if (!def) return null;
          const vbParts = def.viewBox.split(/\s+/).map(Number);
          const vbW = vbParts[2] || 64;
          const vbH = vbParts[3] || 64;
          return {
            x: s.x,
            y: s.y,
            scale: s.scale,
            rotation: s.rotation || 0,
            vbW,
            vbH,
            paths: def.paths,
          };
        })
        .filter(Boolean);

      if (Platform.OS === "android" && NativeModules.PhotoStudioGpu4All?.exportFullResolution) {
        await NativeModules.PhotoStudioGpu4All.exportFullResolution(
          sourceUri,
          JSON.stringify(combinedParams),
          JSON.stringify({
            frame,
            mosaicEnabled,
            texts,
            stickers: resolvedStickers,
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

  const applyBeautyQuick = (p: (typeof BEAUTY_QUICK_PRESETS)[number]) => {
    setAdjustment("skinSmooth", p.skinSmooth);
    setAdjustment("blemishSoft", p.blemishSoft);
    setAdjustment("skinBrighten", p.skinBrighten);
    setAdjustment("sharpen", p.sharpen);
  };

  const visibleFilters = useMemo(() => {
    if (filterCat === "favorites") {
      return FILTERS_CATALOG.filter((f) => favoriteFilterIds.includes(f.id));
    }
    return FILTERS_CATALOG.filter((f) => f.category === filterCat);
  }, [filterCat, favoriteFilterIds]);

  const selectedSticker =
    selectedOverlay?.kind === "sticker"
      ? stickers.find((s) => s.id === selectedOverlay.id) || null
      : null;

  const selectedText =
    selectedOverlay?.kind === "text"
      ? texts.find((x) => x.id === selectedOverlay.id) || null
      : null;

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
                className={`w-8 h-8 rounded-lg items-center justify-center ${
                  compareBefore
                    ? "bg-teal-700 dark:bg-teal-500"
                    : "bg-zinc-100 dark:bg-zinc-800"
                }`}
              >
                <Eye size={16} color={compareBefore ? "#ffffff" : "#71717a"} />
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
          {/* Preview Canvas (Zero-Flicker 3-Layer Stack) */}
          <View className="flex-1 items-center justify-center p-3 bg-zinc-950 relative">
            <Pressable
              onPress={() => setSelectedOverlay(null)}
              onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout;
                if (width > 10 && height > 10) {
                  setCanvasBox({ w: width, h: height });
                }
              }}
              className={`w-full h-full items-center justify-center overflow-hidden relative ${
                frame === "polaroid"
                  ? "bg-white p-3 pb-10 rounded-md"
                  : frame === "film35"
                    ? "bg-zinc-900 p-3 border-2 border-zinc-700 rounded-md"
                    : frame === "minimal"
                      ? "bg-white p-2.5 rounded-sm"
                      : ""
              }`}
            >
              {/* Layer 1: Original image ALWAYS resident in memory (0ms Before/After) */}
              <Image
                source={{ uri: sourceUri }}
                fadeDuration={0}
                style={{ position: "absolute", width: "100%", height: "100%" }}
                resizeMode="contain"
              />

              {/* Layers 2 & 3: Double-buffered filtered preview (toggled via opacity = 0ms, 0 flash) */}
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  opacity: compareBefore ? 0 : 1,
                }}
              >
                {stablePreviewUri && (
                  <Image
                    source={{ uri: stablePreviewUri }}
                    fadeDuration={0}
                    style={{ position: "absolute", width: "100%", height: "100%" }}
                    resizeMode="contain"
                  />
                )}
                {previewUri && previewUri !== stablePreviewUri && (
                  <Image
                    source={{ uri: previewUri }}
                    fadeDuration={0}
                    onLoadEnd={() => setStablePreviewUri(previewUri)}
                    style={{ position: "absolute", width: "100%", height: "100%" }}
                    resizeMode="contain"
                  />
                )}
              </View>

              {/* Overlays anchored 1:1 to exact rendered photo rectangle (matches export pixel-for-pixel) */}
              <View
                pointerEvents="box-none"
                style={{
                  position: "absolute",
                  left: imgRect.left,
                  top: imgRect.top,
                  width: imgRect.w,
                  height: imgRect.h,
                  overflow: "hidden",
                }}
              >
                {/* Live Mosaic Indicator */}
                {!compareBefore && mosaicEnabled && (
                  <View
                    style={{
                      position: "absolute",
                      left: imgRect.w * 0.35,
                      top: imgRect.h * 0.35,
                      width: imgRect.w * 0.3,
                      height: imgRect.h * 0.2,
                    }}
                    className="items-center justify-center rounded-lg bg-zinc-900/75 border border-teal-400"
                  >
                    <Text className="text-[10px] font-bold text-teal-300 text-center px-1">
                      {t("est_mosaic_active")}
                    </Text>
                  </View>
                )}

                {/* Interactive Draggable, Resizable & Rotatable Text Overlays */}
                {!compareBefore &&
                  texts.map((item) => {
                    const isSel =
                      selectedOverlay?.kind === "text" && selectedOverlay.id === item.id;
                    const baseMin = Math.min(imgRect.w, imgRect.h);
                    const fontPx = Math.max(10, Math.round(item.size * baseMin));
                    return (
                      <React.Fragment key={item.id}>
                        <DraggableOverlay
                          x={item.x}
                          y={item.y}
                          scale={item.size / 0.055}
                          rotation={item.rotation || 0}
                          minScale={0.45}
                          maxScale={2.6}
                          canvasWidth={imgRect.w}
                          canvasHeight={imgRect.h}
                          selected={isSel}
                          onSelect={() => setSelectedOverlay({ kind: "text", id: item.id })}
                          onGestureStart={pushHistorySnapshot}
                          onMove={(nx, ny) => updateText(item.id, { x: nx, y: ny })}
                          onScale={(sc) =>
                            updateText(item.id, {
                              size: Math.max(0.025, Math.min(0.15, Number((0.055 * sc).toFixed(4)))),
                            })
                          }
                          onRotate={(deg) => updateText(item.id, { rotation: deg })}
                          onDelete={() => {
                            removeText(item.id);
                            setSelectedOverlay(null);
                          }}
                        >
                          <View
                            style={{
                              paddingHorizontal: Math.round(fontPx * 0.45),
                              paddingVertical: Math.round(fontPx * 0.22),
                              borderRadius: Math.round(fontPx * 0.35),
                              backgroundColor:
                                item.style === "pill" ? "rgba(9, 9, 11, 0.75)" : "transparent",
                            }}
                          >
                            <Text
                              style={{
                                color: item.color,
                                fontSize: fontPx,
                                textShadowColor:
                                  item.style === "shadow" ? "rgba(0,0,0,0.9)" : "transparent",
                                textShadowOffset: { width: 0, height: 2 },
                                textShadowRadius: item.style === "shadow" ? 5 : 0,
                              }}
                              className="font-bold text-center"
                            >
                              {item.text}
                            </Text>
                          </View>
                        </DraggableOverlay>
                      </React.Fragment>
                    );
                  })}

                {/* Interactive Draggable, Resizable & Rotatable Vector SVG Stickers */}
                {!compareBefore &&
                  stickers.map((s) => {
                    const def = STICKERS_CATALOG.find((x) => x.id === s.stickerId);
                    if (!def) return null;
                    const isSel =
                      selectedOverlay?.kind === "sticker" && selectedOverlay.id === s.id;
                    const vbParts = def.viewBox.split(/\s+/).map(Number);
                    const vbW = vbParts[2] || 64;
                    const vbH = vbParts[3] || 64;
                    const baseSize = Math.min(imgRect.w, imgRect.h) * 0.18 * s.scale;
                    const ratio = baseSize / Math.max(vbW, vbH);
                    const w = Math.max(20, Math.round(vbW * ratio));
                    const h = Math.max(20, Math.round(vbH * ratio));
                    return (
                      <React.Fragment key={s.id}>
                        <DraggableOverlay
                          x={s.x}
                          y={s.y}
                          scale={s.scale}
                          rotation={s.rotation || 0}
                          minScale={0.45}
                          maxScale={2.8}
                          canvasWidth={imgRect.w}
                          canvasHeight={imgRect.h}
                          selected={isSel}
                          onSelect={() => setSelectedOverlay({ kind: "sticker", id: s.id })}
                          onGestureStart={pushHistorySnapshot}
                          onMove={(nx, ny) => updateSticker(s.id, { x: nx, y: ny })}
                          onScale={(sc) => updateSticker(s.id, { scale: sc })}
                          onRotate={(deg) => updateSticker(s.id, { rotation: deg })}
                          onDelete={() => {
                            removeSticker(s.id);
                            setSelectedOverlay(null);
                          }}
                        >
                          <Svg width={w} height={h} viewBox={def.viewBox}>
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
                        </DraggableOverlay>
                      </React.Fragment>
                    );
                  })}
              </View>
            </Pressable>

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
                onPress={() => {
                  resetEdits();
                  setSelectedOverlay(null);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-black/70"
              >
                <Text className="text-[11px] font-bold text-white">
                  {t("est_reset")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bottom Editor Panel */}
          <View className="bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 max-h-[45%]">
            <ScrollView
              className="px-4 pt-3"
              contentContainerStyle={{ paddingBottom: 14 }}
              keyboardShouldPersistTaps="handled"
            >
              {/* TAB 1: 92 CALIBRATED FILTERS */}
              {toolTab === "filters" && (
                <View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className="mb-2.5"
                    contentContainerStyle={{ gap: 6, paddingRight: 16 }}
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
                    contentContainerStyle={{ gap: 8, paddingRight: 16 }}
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

              {/* TAB 2: PRO SKIN-AWARE BEAUTY MODE */}
              {toolTab === "beauty" && (
                <View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className="mb-3"
                    contentContainerStyle={{ gap: 6, paddingRight: 16 }}
                  >
                    {BEAUTY_QUICK_PRESETS.map((bp) => {
                      const active =
                        Math.abs(adjustments.skinSmooth - bp.skinSmooth) < 0.04 &&
                        Math.abs(adjustments.blemishSoft - bp.blemishSoft) < 0.04;
                      return (
                        <TouchableOpacity
                          key={bp.id}
                          onPress={() => applyBeautyQuick(bp)}
                          className={`px-3 py-1.5 rounded-full border ${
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
                            {t(bp.labelKey)}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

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
                    label={t("est_beauty_blemish")}
                    value={adjustments.blemishSoft}
                    min={0}
                    max={1}
                    step={0.05}
                    accentColor={accentColor}
                    onChange={(v) => setAdjustment("blemishSoft", v)}
                  />
                  <StudioSlider
                    label={t("est_beauty_brighten")}
                    value={adjustments.skinBrighten}
                    min={0}
                    max={1}
                    step={0.05}
                    accentColor={accentColor}
                    onChange={(v) => setAdjustment("skinBrighten", v)}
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
                      ["fade", 0, 0.4],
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

              {/* TAB 4: VECTOR SVG STICKERS (Scrollable + Quick Size/Delete Controls) */}
              {toolTab === "stickers" && (
                <View className="gap-2.5">
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8, paddingRight: 16 }}
                  >
                    {STICKERS_CATALOG.map((st) => (
                      <TouchableOpacity
                        key={st.id}
                        onPress={() => {
                          addSticker(st.id);
                          setTimeout(() => {
                            const list = useStudioStore.getState().stickers;
                            const last = list[list.length - 1];
                            if (last) setSelectedOverlay({ kind: "sticker", id: last.id });
                          }, 0);
                        }}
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
                  </ScrollView>

                  {selectedSticker && (
                    <View className="flex-row items-center justify-between bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2 border border-zinc-200 dark:border-zinc-700">
                      <View className="flex-row items-center gap-2">
                        <TouchableOpacity
                          onPress={() =>
                            updateSticker(selectedSticker.id, {
                              scale: Math.max(0.45, Number((selectedSticker.scale - 0.15).toFixed(2))),
                            })
                          }
                          className="w-8 h-8 rounded-lg bg-zinc-200 dark:bg-zinc-700 items-center justify-center"
                        >
                          <Minus size={14} color={accentColor} />
                        </TouchableOpacity>
                        <Text className="text-xs font-bold text-zinc-800 dark:text-zinc-200 w-10 text-center">
                          {Math.round(selectedSticker.scale * 100)}%
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            updateSticker(selectedSticker.id, {
                              scale: Math.min(2.8, Number((selectedSticker.scale + 0.15).toFixed(2))),
                            })
                          }
                          className="w-8 h-8 rounded-lg bg-zinc-200 dark:bg-zinc-700 items-center justify-center"
                        >
                          <Plus size={14} color={accentColor} />
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity
                        onPress={() => {
                          removeSticker(selectedSticker.id);
                          setSelectedOverlay(null);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-red-500/15 flex-row items-center gap-1"
                      >
                        <Trash2 size={13} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  )}

                  {stickers.length > 0 && (
                    <Text className="text-[11px] text-zinc-500 text-start">
                      {t("est_longpress_remove")}
                    </Text>
                  )}
                </View>
              )}

              {/* TAB 5: INTERACTIVE TEXT OVERLAYS */}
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
                        if (!textDraft.trim()) return;
                        addText(textDraft, textColor, textStyle);
                        setTextDraft("");
                        setTimeout(() => {
                          const list = useStudioStore.getState().texts;
                          const last = list[list.length - 1];
                          if (last) setSelectedOverlay({ kind: "text", id: last.id });
                        }, 0);
                      }}
                      className="px-4 rounded-xl bg-teal-700 dark:bg-teal-500 items-center justify-center"
                    >
                      <Text className="text-xs font-bold text-white">
                        {t("est_add_text")}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8, paddingRight: 16 }}
                  >
                    {(["pill", "shadow", "clean"] as TextOverlayStyle[]).map((st) => (
                      <TouchableOpacity
                        key={st}
                        onPress={() => {
                          setTextStyle(st);
                          if (selectedText) updateText(selectedText.id, { style: st });
                        }}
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
                  </ScrollView>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8, paddingRight: 16 }}
                  >
                    {TEXT_COLORS.map((hex) => (
                      <TouchableOpacity
                        key={hex}
                        onPress={() => {
                          setTextColor(hex);
                          if (selectedText) updateText(selectedText.id, { color: hex });
                        }}
                        style={{
                          backgroundColor: hex,
                          borderWidth: textColor === hex ? 2.5 : 1,
                          borderColor: textColor === hex ? accentColor : "#a1a1aa",
                        }}
                        className="w-7 h-7 rounded-full"
                      />
                    ))}
                  </ScrollView>

                  {selectedText && (
                    <View className="flex-row items-center justify-between bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2 border border-zinc-200 dark:border-zinc-700">
                      <View className="flex-row items-center gap-2">
                        <TouchableOpacity
                          onPress={() =>
                            updateText(selectedText.id, {
                              size: Math.max(0.025, Number((selectedText.size - 0.008).toFixed(4))),
                            })
                          }
                          className="w-8 h-8 rounded-lg bg-zinc-200 dark:bg-zinc-700 items-center justify-center"
                        >
                          <Minus size={14} color={accentColor} />
                        </TouchableOpacity>
                        <Text className="text-xs font-bold text-zinc-800 dark:text-zinc-200 w-10 text-center">
                          {Math.round((selectedText.size / 0.055) * 100)}%
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            updateText(selectedText.id, {
                              size: Math.min(0.15, Number((selectedText.size + 0.008).toFixed(4))),
                            })
                          }
                          className="w-8 h-8 rounded-lg bg-zinc-200 dark:bg-zinc-700 items-center justify-center"
                        >
                          <Plus size={14} color={accentColor} />
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity
                        onPress={() => {
                          removeText(selectedText.id);
                          setSelectedOverlay(null);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-red-500/15 flex-row items-center gap-1"
                      >
                        <Trash2 size={13} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  )}

                  {texts.map((item) => (
                    <View
                      key={item.id}
                      className="flex-row items-center justify-between bg-zinc-50 dark:bg-zinc-800 rounded-lg px-3 py-1.5"
                    >
                      <TouchableOpacity
                        onPress={() => setSelectedOverlay({ kind: "text", id: item.id })}
                        className="flex-1 me-2"
                      >
                        <Text className="text-xs text-zinc-800 dark:text-zinc-200 text-start">
                          {item.text}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          removeText(item.id);
                          if (selectedOverlay?.id === item.id) setSelectedOverlay(null);
                        }}
                      >
                        <X size={14} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}

              {/* TAB 6: FRAMES, PRIVACY MOSAIC & MY RECIPES */}
              {toolTab === "extras" && (
                <View className="gap-3">
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 6, paddingRight: 16 }}
                  >
                    {(["none", "polaroid", "film35", "minimal"] as FrameStyle[]).map((fr) => (
                      <TouchableOpacity
                        key={fr}
                        onPress={() => setFrame(fr)}
                        className={`px-4 py-2 rounded-xl border items-center ${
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
                  </ScrollView>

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

            {/* Bottom Tool Selector Bar (Scrollable for small screens / long labels) */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
              contentContainerStyle={{
                flexGrow: 1,
                paddingHorizontal: 8,
                paddingVertical: 8,
                justifyContent: "space-between",
              }}
            >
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
                    className="min-w-[60px] items-center py-1 px-1.5"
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
            </ScrollView>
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
