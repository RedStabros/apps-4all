import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "nativewind";
import * as ImagePicker from "expo-image-picker";
import * as Sharing from "expo-sharing";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import { SettingsModal4All } from "@apps4all/ui-components";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Film,
  History,
  Music,
  Play,
  Scissors,
  Settings,
  Share2,
  ShieldCheck,
  Trash2,
  TrendingDown,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react-native";
import {
  cancelCompress,
  checkUrisExist,
  clearTempCache,
  CompressFormat,
  CompressQuality,
  CompressResolution,
  compressVideo,
  CompressVideoResult,
  getAvailableStorageBytes,
  openMediaUri,
  probeVideo,
  ProbeVideoResult,
  saveToGallery,
  shareMediaUri,
  subscribeCompressProgress,
} from "../native/videoCompressor";

const HISTORY_KEY = "4all_videos_ligeros_history_v1";

interface SelectedVideo {
  uri: string;
  name: string;
  probe: ProbeVideoResult;
}

interface HistoryEntry {
  id: string;
  name: string;
  formatLabel: string;
  origBytes: number;
  compBytes: number;
  savedPct: number;
  createdAt: number;
  savedUri?: string;
  isAudio?: boolean;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 MB";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function MainScreen() {
  const { t } = useTranslation();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const accentHex = isDark ? "#2DD4BF" : "#0F766E";
  const onPrimaryHex = isDark ? "#09090B" : "#FFFFFF";

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [video, setVideo] = useState<SelectedVideo | null>(null);

  // Compression Options
  const [format, setFormat] = useState<CompressFormat>("mp4_h264");
  const [quality, setQuality] = useState<CompressQuality>("balanced");
  const [resolution, setResolution] = useState<CompressResolution>("720p");
  const [muteAudio, setMuteAudio] = useState(false);
  const [trimStartMs, setTrimStartMs] = useState(0);
  const [trimEndMs, setTrimEndMs] = useState(0);

  // Execution State
  const [compressing, setCompressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<CompressVideoResult | null>(null);
  const [savedUri, setSavedUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Local History
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);
  const [missingUris, setMissingUris] = useState<Record<string, boolean>>({});

  const refreshMissingStatus = async (items: HistoryEntry[]) => {
    const uris = items
      .map((i) => i.savedUri)
      .filter((u): u is string => Boolean(u));
    if (uris.length === 0) {
      setMissingUris({});
      return;
    }
    const missing = await checkUrisExist(uris);
    const map: Record<string, boolean> = {};
    for (const u of missing) map[u] = true;
    setMissingUris(map);
  };

  useEffect(() => {
    AsyncStorage.getItem(HISTORY_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setHistory(parsed);
          void refreshMissingStatus(parsed);
        }
      })
      .catch(() => {});

    const unsub = subscribeCompressProgress((ev) => {
      setProgress(ev.progress);
    });
    return () => {
      unsub();
    };
  }, []);

  useEffect(() => {
    if (!video && history.length > 0) {
      void refreshMissingStatus(history);
    }
  }, [video]);

  const persistHistory = async (next: HistoryEntry[]) => {
    setHistory(next);
    try {
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next.slice(0, 20)));
    } catch {
      // Non-fatal
    }
  };

  const handlePickVideo = async () => {
    try {
      setPicking(true);
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["videos"],
        allowsMultipleSelection: false,
        quality: 1,
      });

      if (picked.canceled || !picked.assets || picked.assets.length === 0) {
        return;
      }

      const asset = picked.assets[0];
      const probe = await probeVideo(asset.uri);
      const rawName =
        asset.fileName ||
        asset.uri.split("/").pop()?.split("?")[0] ||
        `video_${Date.now()}.mp4`;

      setVideo({ uri: asset.uri, name: rawName, probe });
      setTrimStartMs(0);
      setTrimEndMs(probe.durationMs);
      setResult(null);
      setSavedUri(null);
      setMuteAudio(false);

      const srcShort = Math.min(probe.width, probe.height);
      setResolution(srcShort <= 540 ? "480p" : "720p");
    } catch {
      Alert.alert(t("vlig_err_title"), t("vlig_err_probe"));
    } finally {
      setPicking(false);
    }
  };

  const effectiveDurationMs = video
    ? Math.max(500, trimEndMs - trimStartMs)
    : 0;

  const estimatedBytes = (() => {
    if (!video) return 0;
    const secs = Math.max(1, effectiveDurationMs / 1000);
    if (format === "m4a_audio") {
      return Math.round((secs * 128_000) / 8);
    }
    const srcShort = Math.min(video.probe.width, video.probe.height);
    const effShort =
      resolution === "480p"
        ? 480
        : resolution === "720p"
          ? 720
          : resolution === "1080p"
            ? 1080
            : srcShort;
    const baseBps =
      effShort <= 540
        ? quality === "light"
          ? 850_000
          : quality === "balanced"
            ? 1_400_000
            : 2_400_000
        : effShort <= 800
          ? quality === "light"
            ? 1_600_000
            : quality === "balanced"
              ? 3_000_000
              : 5_500_000
          : quality === "light"
            ? 3_200_000
            : quality === "balanced"
              ? 5_500_000
              : 10_000_000;
    const codecMult = format === "mp4_hevc" ? 0.65 : 1.0;
    const audioBps = muteAudio ? 0 : 128_000;
    return Math.round((secs * (baseBps * codecMult + audioBps)) / 8);
  })();

  const estimatedSavedPct = (() => {
    if (!video || video.probe.fileSizeBytes <= 0) return 0;
    const pct = Math.round(
      ((video.probe.fileSizeBytes - estimatedBytes) / video.probe.fileSizeBytes) * 100
    );
    return Math.max(0, Math.min(98, pct));
  })();

  const handleAdjustTrimStart = (deltaMs: number) => {
    if (!video) return;
    const next = Math.max(0, Math.min(trimEndMs - 1000, trimStartMs + deltaMs));
    setTrimStartMs(next);
  };

  const handleAdjustTrimEnd = (deltaMs: number) => {
    if (!video) return;
    const next = Math.max(
      trimStartMs + 1000,
      Math.min(video.probe.durationMs, trimEndMs + deltaMs)
    );
    setTrimEndMs(next);
  };

  const handleCompress = async () => {
    if (!video) return;

    // Physical disk space guard
    const requiredMb = Math.max(
      format === "m4a_audio" ? 40 : 120,
      Math.ceil((estimatedBytes / (1024 * 1024)) * 2.2)
    );
    const freeBytes = await getAvailableStorageBytes();
    if (freeBytes >= 0) {
      const availableMb = Math.floor(freeBytes / (1024 * 1024));
      if (availableMb < requiredMb) {
        Alert.alert(
          t("vlig_low_storage_title"),
          t("vlig_low_storage_desc", {
            required: requiredMb,
            available: availableMb,
          })
        );
        return;
      }
    }

    setCompressing(true);
    setProgress(0);
    setResult(null);
    setSavedUri(null);

    try {
      const res = await compressVideo({
        uri: video.uri,
        trimStartMs,
        trimEndMs: trimEndMs < video.probe.durationMs - 200 ? trimEndMs : 0,
        resolution,
        quality,
        format,
        muteAudio,
        srcWidth: video.probe.width,
        srcHeight: video.probe.height,
      });
      setResult(res);

      const origBytes = video.probe.fileSizeBytes;
      const savedPct =
        origBytes > 0
          ? Math.max(
              0,
              Math.round(((origBytes - res.fileSizeBytes) / origBytes) * 100)
            )
          : 0;
      const fmtLabel =
        format === "m4a_audio"
          ? "M4A"
          : format === "mp4_hevc"
            ? `HEVC · ${resolution}`
            : `MP4 · ${resolution}`;

      const entryId = `vlig_${Date.now()}`;
      const entry: HistoryEntry = {
        id: entryId,
        name: video.name,
        formatLabel: fmtLabel,
        origBytes,
        compBytes: res.fileSizeBytes,
        savedPct,
        createdAt: Date.now(),
        isAudio: format === "m4a_audio",
      };
      setCurrentHistoryId(entryId);
      await persistHistory([entry, ...history]);
    } catch {
      Alert.alert(t("vlig_err_title"), t("vlig_err_compress"));
    } finally {
      setCompressing(false);
    }
  };

  const handleSave = async () => {
    if (!result || !video || saving) return;
    setSaving(true);
    try {
      const baseName = video.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
      const ext = format === "m4a_audio" ? "m4a" : "mp4";
      const uri = await saveToGallery(
        result.outputUri,
        `${baseName}_lite_${Date.now()}.${ext}`
      );
      setSavedUri(uri);
      if (currentHistoryId) {
        const updated = history.map((h) =>
          h.id === currentHistoryId
            ? { ...h, savedUri: uri, isAudio: format === "m4a_audio" }
            : h
        );
        await persistHistory(updated);
      }
    } catch {
      Alert.alert(t("vlig_err_title"), t("vlig_err_save"));
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    if (!result) return;
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(result.outputUri, {
        mimeType: format === "m4a_audio" ? "audio/mp4" : "video/mp4",
      });
    }
  };

  const handleReset = () => {
    setVideo(null);
    setResult(null);
    setSavedUri(null);
    void clearTempCache();
  };

  const actualSavedPct =
    video && result && video.probe.fileSizeBytes > 0
      ? Math.max(
          0,
          Math.round(
            ((video.probe.fileSizeBytes - result.fileSizeBytes) /
              video.probe.fileSizeBytes) *
              100
          )
        )
      : 0;

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1 bg-zinc-50 dark:bg-zinc-950"
    >
      {/* Top Header */}
      <View className="flex-row items-center justify-between px-5 pt-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
        <View className="flex-row items-center gap-3 flex-1">
          <View className="w-10 h-10 rounded-2xl bg-teal-700/10 dark:bg-teal-400/15 items-center justify-center">
            <TrendingDown size={21} color={accentHex} />
          </View>
          <View className="flex-1">
            <Text
              numberOfLines={1}
              className="text-lg font-extrabold text-zinc-900 dark:text-zinc-50"
            >
              {t("vlig_app_title")}
            </Text>
            <Text
              numberOfLines={1}
              className="text-xs text-zinc-500 dark:text-zinc-400"
            >
              {t("vlig_subtitle")}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => setSettingsOpen(true)}
          className="p-2.5 rounded-2xl bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-300/60 dark:border-zinc-800"
        >
          <Settings size={19} color={accentHex} />
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        {/* STEP 1: Empty / Pick Video Hero */}
        {!video ? (
          <>
            <View className="rounded-3xl bg-white dark:bg-zinc-900 p-6 border border-zinc-200 dark:border-zinc-800 items-center">
              <View className="w-16 h-16 rounded-3xl bg-teal-700/10 dark:bg-teal-400/15 items-center justify-center mb-4">
                <Film size={32} color={accentHex} />
              </View>
              <Text className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 text-center">
                {t("vlig_hero_title")}
              </Text>
              <Text className="text-sm text-zinc-500 dark:text-zinc-400 text-center mt-2 leading-5">
                {t("vlig_hero_desc")}
              </Text>

              <TouchableOpacity
                disabled={picking}
                onPress={handlePickVideo}
                className="w-full mt-6 py-4 rounded-2xl bg-teal-700 dark:bg-teal-400 flex-row items-center justify-center gap-2"
              >
                {picking ? (
                  <ActivityIndicator color={onPrimaryHex} size="small" />
                ) : (
                  <>
                    <Zap size={18} color={onPrimaryHex} />
                    <Text className="text-base font-bold text-white dark:text-zinc-950">
                      {t("vlig_pick_video")}
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <View className="flex-row items-center gap-1.5 mt-4">
                <ShieldCheck size={14} color={accentHex} />
                <Text className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {t("vlig_offline_note")}
                </Text>
              </View>
            </View>

            {/* Recent History */}
            {history.length > 0 && (
              <View className="mt-6">
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-row items-center gap-2">
                    <History size={16} color={accentHex} />
                    <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      {t("vlig_history")}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => persistHistory([])}>
                    <Trash2 size={15} color="#71717a" />
                  </TouchableOpacity>
                </View>

                <View className="gap-2.5">
                  {history.slice(0, 10).map((item) => {
                    const isMissing = Boolean(item.savedUri && missingUris[item.savedUri]);
                    const mime = item.isAudio ? "audio/mp4" : "video/mp4";
                    return (
                      <View
                        key={item.id}
                        className="rounded-2xl bg-white dark:bg-zinc-900 p-3.5 border border-zinc-200 dark:border-zinc-800"
                      >
                        <View className="flex-row items-center justify-between">
                          <View className="flex-1 mr-3">
                            <Text
                              numberOfLines={1}
                              className="text-sm font-bold text-zinc-900 dark:text-zinc-100"
                            >
                              {item.name}
                            </Text>
                            <Text className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                              {item.formatLabel} · {formatBytes(item.origBytes)} →{" "}
                              {formatBytes(item.compBytes)}
                            </Text>
                          </View>
                          <View className="px-2.5 py-1 rounded-xl bg-teal-700/10 dark:bg-teal-400/15">
                            <Text className="text-xs font-extrabold text-teal-700 dark:text-teal-400">
                              -{item.savedPct}%
                            </Text>
                          </View>
                        </View>

                        <View className="flex-row items-center justify-between mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800">
                          {item.savedUri && !isMissing ? (
                            <View className="flex-row items-center gap-2">
                              <TouchableOpacity
                                onPress={() => {
                                  openMediaUri(item.savedUri as string, mime).catch(() =>
                                    Alert.alert(t("vlig_err_title"), t("vlig_err_open"))
                                  );
                                }}
                                className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-700/10 dark:bg-teal-400/15"
                              >
                                <Play size={13} color={accentHex} />
                                <Text className="text-xs font-bold text-teal-700 dark:text-teal-400">
                                  {t("vlig_hist_open")}
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => {
                                  shareMediaUri(item.savedUri as string, mime, item.name).catch(
                                    () => Alert.alert(t("vlig_err_title"), t("vlig_err_open"))
                                  );
                                }}
                                className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                              >
                                <Share2 size={13} color={accentHex} />
                                <Text className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                                  {t("vlig_share")}
                                </Text>
                              </TouchableOpacity>
                            </View>
                          ) : isMissing ? (
                            <View className="flex-row items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/15">
                              <AlertTriangle size={13} color="#d97706" />
                              <Text className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
                                {t("vlig_hist_missing")}
                              </Text>
                            </View>
                          ) : (
                            <Text className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                              {t("vlig_hist_not_saved")}
                            </Text>
                          )}

                          <TouchableOpacity
                            onPress={() =>
                              persistHistory(history.filter((h) => h.id !== item.id))
                            }
                            className="p-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                          >
                            <X size={13} color="#71717a" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}
          </>
        ) : result ? (
          /* STEP 3: Result Before/After Comparison */
          <View className="rounded-3xl bg-white dark:bg-zinc-900 p-6 border border-zinc-200 dark:border-zinc-800">
            <View className="items-center mb-5">
              <View className="w-14 h-14 rounded-full bg-teal-700/15 dark:bg-teal-400/20 items-center justify-center mb-3">
                <CheckCircle2 size={32} color={accentHex} />
              </View>
              <Text className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 text-center">
                {t("vlig_done_title")}
              </Text>
              <View className="mt-2 px-3 py-1 rounded-full bg-teal-700/15 dark:bg-teal-400/20">
                <Text className="text-sm font-extrabold text-teal-700 dark:text-teal-400">
                  -{actualSavedPct}% {t("vlig_saved_label")}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-3 mb-5">
              <View className="flex-1 rounded-2xl bg-zinc-100 dark:bg-zinc-800 p-3.5 items-center">
                <Text className="text-[11px] font-bold uppercase text-zinc-500">
                  {t("vlig_before")}
                </Text>
                <Text className="text-base font-extrabold text-zinc-900 dark:text-zinc-100 mt-1">
                  {formatBytes(video.probe.fileSizeBytes)}
                </Text>
              </View>
              <View className="flex-1 rounded-2xl bg-teal-700/10 dark:bg-teal-400/15 border border-teal-600/30 p-3.5 items-center">
                <Text className="text-[11px] font-bold uppercase text-teal-700 dark:text-teal-400">
                  {t("vlig_after")}
                </Text>
                <Text className="text-base font-extrabold text-teal-700 dark:text-teal-400 mt-1">
                  {formatBytes(result.fileSizeBytes)}
                </Text>
              </View>
            </View>

            <View className="gap-3">
              <TouchableOpacity
                disabled={saving || Boolean(savedUri)}
                onPress={handleSave}
                className={`py-4 rounded-2xl flex-row items-center justify-center gap-2 ${
                  savedUri
                    ? "bg-emerald-600/20 border border-emerald-500/40"
                    : "bg-teal-700 dark:bg-teal-400"
                }`}
              >
                {saving ? (
                  <ActivityIndicator color={onPrimaryHex} size="small" />
                ) : (
                  <>
                    <Download
                      size={18}
                      color={savedUri ? "#10b981" : onPrimaryHex}
                    />
                    <Text
                      className={`text-base font-bold ${
                        savedUri
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-white dark:text-zinc-950"
                      }`}
                    >
                      {savedUri ? t("vlig_saved_ok") : t("vlig_save_gallery")}
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleShare}
                className="py-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex-row items-center justify-center gap-2"
              >
                <Share2 size={17} color={accentHex} />
                <Text className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {t("vlig_share")}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleReset}
                className="py-3 rounded-2xl items-center"
              >
                <Text className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                  {t("vlig_compress_another")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          /* STEP 2: Configure Compression, Format & Quick Trim */
          <View className="gap-4">
            {/* Selected Video Summary */}
            <View className="rounded-3xl bg-white dark:bg-zinc-900 p-4 border border-zinc-200 dark:border-zinc-800 flex-row items-center gap-3.5">
              {video.probe.thumbnailUri ? (
                <Image
                  source={{ uri: video.probe.thumbnailUri }}
                  className="w-16 h-20 rounded-2xl bg-zinc-800"
                  resizeMode="cover"
                />
              ) : (
                <View className="w-16 h-20 rounded-2xl bg-zinc-200 dark:bg-zinc-800 items-center justify-center">
                  <Film size={24} color={accentHex} />
                </View>
              )}
              <View className="flex-1">
                <Text
                  numberOfLines={1}
                  className="text-sm font-extrabold text-zinc-900 dark:text-zinc-50"
                >
                  {video.name}
                </Text>
                <Text className="text-xs font-semibold text-teal-700 dark:text-teal-400 mt-1">
                  {formatBytes(video.probe.fileSizeBytes)} ·{" "}
                  {video.probe.width}×{video.probe.height} ·{" "}
                  {formatDuration(video.probe.durationMs)}
                </Text>
                <TouchableOpacity
                  onPress={handlePickVideo}
                  className="self-start mt-2 px-3 py-1 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                >
                  <Text className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    {t("vlig_change_video")}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Format Selector */}
            <View className="rounded-3xl bg-white dark:bg-zinc-900 p-4 border border-zinc-200 dark:border-zinc-800">
              <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2.5">
                {t("vlig_format")}
              </Text>
              <View className="flex-row gap-2">
                {(
                  [
                    { id: "mp4_h264", label: "MP4 H.264" },
                    { id: "mp4_hevc", label: t("vlig_format_hevc") },
                    { id: "m4a_audio", label: t("vlig_format_audio") },
                  ] as { id: CompressFormat; label: string }[]
                ).map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => setFormat(item.id)}
                    className={`flex-1 py-2.5 px-2 rounded-2xl items-center border ${
                      format === item.id
                        ? "bg-teal-700 dark:bg-teal-400 border-teal-500"
                        : "bg-zinc-100 dark:bg-zinc-800 border-transparent"
                    }`}
                  >
                    <Text
                      numberOfLines={1}
                      className={`text-xs font-bold ${
                        format === item.id
                          ? "text-white dark:text-zinc-950"
                          : "text-zinc-800 dark:text-zinc-200"
                      }`}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {format !== "m4a_audio" && (
                <>
                  {/* Compression Quality */}
                  <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500 mt-4 mb-2.5">
                    {t("vlig_quality")}
                  </Text>
                  <View className="flex-row gap-2">
                    {(
                      [
                        { id: "light", label: t("vlig_q_light") },
                        { id: "balanced", label: t("vlig_q_balanced") },
                        { id: "high", label: t("vlig_q_high") },
                      ] as { id: CompressQuality; label: string }[]
                    ).map((q) => (
                      <TouchableOpacity
                        key={q.id}
                        onPress={() => setQuality(q.id)}
                        className={`flex-1 py-2.5 px-2 rounded-2xl items-center border ${
                          quality === q.id
                            ? "bg-teal-700 dark:bg-teal-400 border-teal-500"
                            : "bg-zinc-100 dark:bg-zinc-800 border-transparent"
                        }`}
                      >
                        <Text
                          numberOfLines={1}
                          className={`text-xs font-bold ${
                            quality === q.id
                              ? "text-white dark:text-zinc-950"
                              : "text-zinc-800 dark:text-zinc-200"
                          }`}
                        >
                          {q.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Resolution */}
                  <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500 mt-4 mb-2.5">
                    {t("vlig_resolution")}
                  </Text>
                  <View className="flex-row gap-2">
                    {(
                      [
                        { id: "480p", label: "480p" },
                        { id: "720p", label: "720p" },
                        { id: "1080p", label: "1080p" },
                        { id: "original", label: t("vlig_res_original") },
                      ] as { id: CompressResolution; label: string }[]
                    ).map((r) => (
                      <TouchableOpacity
                        key={r.id}
                        onPress={() => setResolution(r.id)}
                        className={`flex-1 py-2.5 px-1 rounded-2xl items-center border ${
                          resolution === r.id
                            ? "bg-teal-700 dark:bg-teal-400 border-teal-500"
                            : "bg-zinc-100 dark:bg-zinc-800 border-transparent"
                        }`}
                      >
                        <Text
                          numberOfLines={1}
                          className={`text-xs font-bold ${
                            resolution === r.id
                              ? "text-white dark:text-zinc-950"
                              : "text-zinc-800 dark:text-zinc-200"
                          }`}
                        >
                          {r.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Optional Mute Audio */}
                  {video.probe.hasAudio && (
                    <TouchableOpacity
                      onPress={() => setMuteAudio((m) => !m)}
                      className="mt-4 flex-row items-center justify-between p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800"
                    >
                      <View className="flex-row items-center gap-2.5">
                        {muteAudio ? (
                          <VolumeX size={17} color="#ef4444" />
                        ) : (
                          <Volume2 size={17} color={accentHex} />
                        )}
                        <Text className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                          {t("vlig_mute_audio")}
                        </Text>
                      </View>
                      <Text
                        className={`text-xs font-extrabold ${
                          muteAudio
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-zinc-500"
                        }`}
                      >
                        {muteAudio ? t("vlig_on") : t("vlig_off")}
                      </Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </View>

            {/* Quick Trim Card */}
            <View className="rounded-3xl bg-white dark:bg-zinc-900 p-4 border border-zinc-200 dark:border-zinc-800">
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center gap-2">
                  <Scissors size={15} color={accentHex} />
                  <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    {t("vlig_trim_title")} ({formatDuration(effectiveDurationMs)})
                  </Text>
                </View>
                {(trimStartMs > 0 || trimEndMs < video.probe.durationMs) && (
                  <TouchableOpacity
                    onPress={() => {
                      setTrimStartMs(0);
                      setTrimEndMs(video.probe.durationMs);
                    }}
                  >
                    <Text className="text-xs font-bold text-teal-700 dark:text-teal-400">
                      {t("vlig_trim_reset")}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              <View className="gap-2.5">
                <View className="flex-row items-center justify-between">
                  <Text className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    {t("vlig_trim_start")}: {formatDuration(trimStartMs)}
                  </Text>
                  <View className="flex-row gap-1.5">
                    {[-5000, -1000, 1000, 5000].map((d) => (
                      <TouchableOpacity
                        key={`s_${d}`}
                        onPress={() => handleAdjustTrimStart(d)}
                        className="px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                      >
                        <Text className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                          {d > 0 ? `+${d / 1000}s` : `${d / 1000}s`}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View className="flex-row items-center justify-between">
                  <Text className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    {t("vlig_trim_end")}: {formatDuration(trimEndMs)}
                  </Text>
                  <View className="flex-row gap-1.5">
                    {[-5000, -1000, 1000, 5000].map((d) => (
                      <TouchableOpacity
                        key={`e_${d}`}
                        onPress={() => handleAdjustTrimEnd(d)}
                        className="px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                      >
                        <Text className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                          {d > 0 ? `+${d / 1000}s` : `${d / 1000}s`}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
            </View>

            {/* Estimated Savings + Primary Action */}
            <View className="rounded-3xl bg-teal-700/10 dark:bg-teal-400/15 border border-teal-600/25 p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-xs font-bold text-teal-800 dark:text-teal-300">
                  {t("vlig_estimated_output")}
                </Text>
                <Text className="text-base font-extrabold text-teal-700 dark:text-teal-400 mt-0.5">
                  {formatBytes(video.probe.fileSizeBytes)} → ~{formatBytes(estimatedBytes)}
                </Text>
              </View>
              {estimatedSavedPct > 0 && (
                <View className="px-3 py-1.5 rounded-2xl bg-teal-700 dark:bg-teal-400">
                  <Text className="text-sm font-extrabold text-white dark:text-zinc-950">
                    -{estimatedSavedPct}%
                  </Text>
                </View>
              )}
            </View>

            {effectiveDurationMs >= 10 * 60 * 1000 && (
              <View className="px-3.5 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-500/30">
                <Text className="text-xs text-amber-800 dark:text-amber-300 text-center">
                  {t("vlig_long_video_tip")}
                </Text>
              </View>
            )}

            <TouchableOpacity
              onPress={handleCompress}
              className="py-4 rounded-2xl bg-teal-700 dark:bg-teal-400 flex-row items-center justify-center gap-2 shadow-sm"
            >
              {format === "m4a_audio" ? (
                <Music size={19} color={onPrimaryHex} />
              ) : (
                <Zap size={19} color={onPrimaryHex} />
              )}
              <Text className="text-base font-extrabold text-white dark:text-zinc-950">
                {format === "m4a_audio"
                  ? t("vlig_cta_audio")
                  : t("vlig_cta_compress")}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Compression Progress Modal */}
      <Modal visible={compressing} transparent animationType="fade">
        <View className="flex-1 bg-black/75 justify-center px-6">
          <View className="rounded-3xl bg-white dark:bg-zinc-900 p-6 border border-zinc-200 dark:border-zinc-800">
            <Text className="text-lg font-extrabold text-zinc-900 dark:text-zinc-50 text-center">
              {t("vlig_processing_title")}
            </Text>
            <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-center mt-1">
              {t("vlig_processing_desc")}
            </Text>

            <View className="w-full h-3 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden mt-5">
              <View
                style={{ width: `${progress}%` }}
                className="h-full bg-teal-600 dark:bg-teal-400"
              />
            </View>
            <Text className="text-2xl font-extrabold text-teal-700 dark:text-teal-400 text-center mt-3">
              {progress}%
            </Text>

            <TouchableOpacity
              onPress={async () => {
                await cancelCompress();
                setCompressing(false);
              }}
              className="mt-5 py-3 rounded-2xl bg-zinc-200 dark:bg-zinc-800 items-center"
            >
              <Text className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                {t("cancel")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Unified 4All Settings Modal */}
      <SettingsModal4All
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        appName={t("vlig_app_title")}
        accentColor={accentHex}
        i18nInstance={i18n}
      />
    </SafeAreaView>
  );
}
