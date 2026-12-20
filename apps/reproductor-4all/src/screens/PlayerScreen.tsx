import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Animated,
  Easing,
  Modal,
  Platform,
  PermissionsAndroid,
  TextInput,
  Alert,
  AppState,
  KeyboardAvoidingView,
  Keyboard,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useColorScheme } from "nativewind";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import { SettingsModal4All } from "@apps4all/ui-components";
import {
  useAudioPlayerStore,
  DEFAULT_EQ_PRESETS,
} from "../store/useAudioPlayerStore";
import { AudioEngine } from "../../modules/audio-engine";
import { WaveformVisualizer } from "../components/WaveformVisualizer";
import { FileExplorerModal } from "../components/FileExplorerModal";
import { LyricsModal } from "../components/LyricsModal";
import { BluetoothProfilesModal } from "../components/BluetoothProfilesModal";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Sliders,
  Disc,
  Bluetooth,
  Music,
  Settings,
  X,
  Sparkles,
  Volume2,
  FolderOpen,
  Activity,
  Trash2,
  Shuffle,
  Repeat,
  Repeat1,
  Timer,
  AlignLeft,
  BarChart3,
  EyeOff,
  RotateCcw,
  Search,
  BookmarkPlus,
  ListPlus,
  Check,
} from "lucide-react-native";

const AnimatedBox = Animated.View as unknown as React.ComponentType<{
  style?: object;
}>;

const formatTime = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
};

export default function PlayerScreen() {
  const { t } = useTranslation();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const accentHex = isDark ? "#2DD4BF" : "#0F766E";
  const mutedHex = isDark ? "#A1A1AA" : "#71717A";

  const {
    playlist,
    priorityQueue,
    currentTrackIndex,
    isPlaying,
    positionMs,
    durationMs,
    bands,
    currentProfileId,
    activeBluetoothDevice,
    currentSampleRateHz,
    shuffleMode,
    shuffleOrder,
    shuffleCursor,
    repeatMode,
    sleepTimerEndAt,
    togglePlayPause,
    play,
    pause,
    playByMediaId,
    nextTrack,
    previousTrack,
    commitCrossfadeSwap,
    seekTo,
    updatePosition,
    cycleShuffleMode,
    cycleRepeatMode,
    setSleepTimer,
    setBandGain,
    applyProfile,
    handleBluetoothDeviceConnected,
    enqueueNext,
    removeFromPriorityQueue,
    clearPriorityQueue,
    removeTrack,
    createSavedPlaylist,
    normalizationEnabled,
    mixerFadeSeconds,
    setNormalizationEnabled,
    setMixerFadeSeconds,
  } = useAudioPlayerStore();

  const [settingsVisible, setSettingsVisible] = useState(false);
  const [eqModalVisible, setEqModalVisible] = useState(false);
  const [playlistModalVisible, setPlaylistModalVisible] = useState(false);
  const [queueSearch, setQueueSearch] = useState("");
  const [queueKeyboardHeight, setQueueKeyboardHeight] = useState(0);
  const [saveListModalVisible, setSaveListModalVisible] = useState(false);
  const [saveListName, setSaveListName] = useState("");

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
      setQueueKeyboardHeight(e.endCoordinates?.height || 0);
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setQueueKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);
  const [explorerModalVisible, setExplorerModalVisible] = useState(false);
  const [btModalVisible, setBtModalVisible] = useState(false);
  const [sleepModalVisible, setSleepModalVisible] = useState(false);
  const [lyricsModalVisible, setLyricsModalVisible] = useState(false);
  const [displayMode, setDisplayMode] = useState<
    "aurora" | "spectrum" | "waveform" | "vinyl" | "off"
  >("aurora");
  const [timelineWidth, setTimelineWidth] = useState(300);
  const [sleepRemainingMin, setSleepRemainingMin] = useState<number | null>(
    null,
  );

  // Sleep Timer watcher
  useEffect(() => {
    if (!sleepTimerEndAt) {
      setSleepRemainingMin(null);
      return;
    }

    const checkTimer = () => {
      const remainingMs = sleepTimerEndAt - Date.now();
      if (remainingMs <= 0) {
        pause();
        setSleepTimer(null);
        setSleepRemainingMin(null);
      } else {
        setSleepRemainingMin(Math.ceil(remainingMs / 60000));
      }
    };

    checkTimer();
    const id = setInterval(checkTimer, 5000);
    return () => clearInterval(id);
  }, [sleepTimerEndAt, pause, setSleepTimer]);

  // Native Bluetooth, Android Auto MediaSession buttons & playback progress polling
  useEffect(() => {
    if (
      Platform.OS === "android" &&
      typeof Platform.Version === "number" &&
      Platform.Version >= 31
    ) {
      PermissionsAndroid.request(
        "android.permission.BLUETOOTH_CONNECT" as Parameters<
          typeof PermissionsAndroid.request
        >[0],
      ).catch(() => {});
    }

    const btSub = AudioEngine.onBluetoothDeviceConnected((event) => {
      handleBluetoothDeviceConnected(event.deviceName);
    });

    const mediaSub = AudioEngine.onMediaButtonAction((event) => {
      if (event.action === "NEXT") nextTrack(false);
      else if (event.action === "TRACK_ENDED") nextTrack(true);
      else if (event.action === "CROSSFADE_SWAPPED") commitCrossfadeSwap();
      else if (event.action === "PREVIOUS") previousTrack();
      else if (event.action === "PLAY") play();
      else if (event.action === "PAUSE") pause();
      else if (event.action === "SHUFFLE") cycleShuffleMode();
      else if (event.action === "REPEAT") cycleRepeatMode();
      else if (event.action === "PLAY_ID" && event.mediaId) {
        playByMediaId(event.mediaId);
      }
    });

    const interval = setInterval(async () => {
      if (isPlaying && AppState.currentState === "active") {
        try {
          const status = await AudioEngine.getPlaybackStatus();
          const hasCrossfadeTarget =
            useAudioPlayerStore.getState().mixerFadeSeconds > 0 &&
            useAudioPlayerStore.getState().pendingCrossfadeTarget !== null;
          if (status?.isFinished) {
            nextTrack(true);
            return;
          }
          if (status?.positionMs !== undefined) {
            updatePosition(status.positionMs);
            if (
              !hasCrossfadeTarget &&
              durationMs > 0 &&
              status.positionMs >= durationMs - 600
            ) {
              nextTrack(true);
            }
          } else {
            const nextPos = Math.min(positionMs + 500, durationMs);
            updatePosition(nextPos);
            if (!hasCrossfadeTarget && durationMs > 0 && nextPos >= durationMs) {
              nextTrack(true);
            }
          }
        } catch {
          const nextPos = Math.min(positionMs + 500, durationMs);
          updatePosition(nextPos);
          if (durationMs > 0 && nextPos >= durationMs) {
            nextTrack(true);
          }
        }
      }
    }, 500);

    return () => {
      btSub?.remove();
      mediaSub?.remove();
      clearInterval(interval);
    };
  }, [
    isPlaying,
    positionMs,
    durationMs,
    nextTrack,
    previousTrack,
    commitCrossfadeSwap,
    play,
    pause,
    cycleShuffleMode,
    cycleRepeatMode,
    playByMediaId,
    updatePosition,
    handleBluetoothDeviceConnected,
  ]);

  const displayedQueue = useMemo(() => {
    let ordered: Array<{ track: (typeof playlist)[number]; originalIndex: number; cyclePos?: number }>;
    if (shuffleMode === "cycle" && shuffleOrder.length === playlist.length && playlist.length > 0) {
      const rotated: typeof ordered = [];
      for (let i = 0; i < shuffleOrder.length; i++) {
        const deckIdx = (shuffleCursor + i) % shuffleOrder.length;
        const origIdx = shuffleOrder[deckIdx];
        const tr = playlist[origIdx];
        if (tr) {
          rotated.push({ track: tr, originalIndex: origIdx, cyclePos: deckIdx });
        }
      }
      ordered = rotated;
    } else {
      ordered = playlist.map((track, originalIndex) => ({ track, originalIndex }));
    }

    const q = queueSearch.trim().toLowerCase();
    if (!q) return ordered;
    return ordered.filter(({ track }) => {
      const hay = `${track.title} ${track.artist} ${track.folder || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [playlist, shuffleMode, shuffleOrder, shuffleCursor, queueSearch]);

  const priorityIdSet = useMemo(
    () => new Set(priorityQueue.map((t) => t.id)),
    [priorityQueue],
  );

  const currentTrack = playlist[currentTrackIndex] || {
    title: t("reproductor_empty", "Sin pistas de audio en cola"),
    artist: t("reproductor_tap_explore", "Toca Explorar para cargar carpetas"),
    format: "FLAC" as const,
  };

  const progressPercent = durationMs > 0 ? (positionMs / durationMs) * 100 : 0;

  const shuffleLabel =
    shuffleMode === "cycle"
      ? t("reproductor_shuffle_cycle", "Sin repetir")
      : shuffleMode === "full"
        ? t("reproductor_shuffle_full", "Aleatorio total")
        : t("reproductor_shuffle_off", "Ordenado");

  const activePresetName = useMemo(() => {
    if (currentProfileId === "flat") return null;
    const found = DEFAULT_EQ_PRESETS.find((p) => p.id === currentProfileId);
    return found ? found.name : t("reproductor_eq_custom", "Personalizado");
  }, [currentProfileId, t]);

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1 bg-zinc-50 dark:bg-zinc-950 overflow-hidden"
    >
      {/* Header */}
      <View className="py-3 px-4 flex-row justify-between items-center bg-white dark:bg-zinc-900/80 border-b border-zinc-200 dark:border-zinc-800/80">
        <View className="flex-row items-center flex-1 mr-2">
          <View className="w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/30 items-center justify-center mr-2">
            <Volume2 color={accentHex} size={18} />
          </View>
          <View className="flex-1">
            <Text
              className="text-base font-black text-zinc-900 dark:text-white tracking-tight"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {t("reproductor_title", "Reproductor 4All")}
            </Text>
            <Text
              className="text-[10px] text-teal-700 dark:text-teal-400 font-bold uppercase tracking-wider"
              numberOfLines={1}
            >
              {playlist.length > 0 && currentTrack?.format
                ? currentSampleRateHz > 0
                  ? `${currentTrack.format} • ${(currentSampleRateHz / 1000).toFixed(1).replace(/\.0$/, "")} kHz`
                  : `${currentTrack.format} • ${t("reproductor_hifi_offline", "Audio Offline")}`
                : t("reproductor_hifi_offline", "Audio Hi-Fi Offline")}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-1">
          {/* Lyrics (.lrc) Button */}
          <TouchableOpacity
            onPress={() => setLyricsModalVisible(true)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t("reproductor_lyrics", "Letras")}
            className="p-2 bg-zinc-100 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700/60 rounded-xl"
          >
            <AlignLeft color={mutedHex} size={16} />
          </TouchableOpacity>

          {/* Sleep Timer Button */}
          <TouchableOpacity
            onPress={() => setSleepModalVisible(true)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t("reproductor_sleep_timer", "Temporizador")}
            className={`p-2 rounded-xl border flex-row items-center ${
              sleepRemainingMin !== null
                ? "bg-teal-500/15 border-teal-500/40"
                : "bg-zinc-100 dark:bg-zinc-800/90 border-zinc-200 dark:border-zinc-700/60"
            }`}
          >
            <Timer
              color={sleepRemainingMin !== null ? accentHex : mutedHex}
              size={16}
            />
            {sleepRemainingMin !== null && (
              <Text className="text-[10px] font-mono font-bold text-teal-600 dark:text-teal-400 ml-1">
                {sleepRemainingMin}m
              </Text>
            )}
          </TouchableOpacity>

          {/* Bluetooth Manager Button */}
          <TouchableOpacity
            onPress={() => setBtModalVisible(true)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t("reproductor_bt_manager", "Gestor Bluetooth & EQ")}
            className="p-2 bg-zinc-100 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700/60 rounded-xl"
          >
            <Bluetooth
              color={activeBluetoothDevice ? accentHex : mutedHex}
              size={16}
            />
          </TouchableOpacity>

          {/* EQ Button */}
          <TouchableOpacity
            onPress={() => setEqModalVisible(true)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t("reproductor_eq", "Ecualizador Paramétrico")}
            className="p-2 bg-zinc-100 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700/60 rounded-xl"
          >
            <Sliders color={accentHex} size={16} />
          </TouchableOpacity>

          {/* Settings Button */}
          <TouchableOpacity
            onPress={() => setSettingsVisible(true)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t("settings", "Configuración")}
            className="p-2 bg-zinc-100 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700/60 rounded-xl"
          >
            <Settings color={mutedHex} size={17} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Active Bluetooth Pill */}
      {activeBluetoothDevice && (
        <TouchableOpacity
          onPress={() => setBtModalVisible(true)}
          className="mx-5 mt-2.5 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 flex-row items-center self-start"
        >
          <Bluetooth color={accentHex} size={12} />
          <Text className="text-teal-700 dark:text-teal-400 text-[10px] font-bold ml-1.5">
            {activeBluetoothDevice} •{" "}
            {t("reproductor_calibrated_profile", "Perfil Calibrado")}
          </Text>
        </TouchableOpacity>
      )}

      {/* 5 Visualizer Modes: Aurora | Spectrum | Waveform | Vinyl | Off */}
      <View className="mt-3 mb-1 px-4">
        <View className="flex-row bg-zinc-100/90 dark:bg-zinc-900/85 border border-zinc-200 dark:border-zinc-800 p-1 rounded-2xl">
          {(
            [
              { id: "aurora", label: t("reproductor_aurora_short", "Aurora"), icon: Sparkles },
              { id: "spectrum", label: t("reproductor_spectrum_short", "Espectro"), icon: BarChart3 },
              { id: "waveform", label: t("reproductor_waveform_short", "Onda"), icon: Activity },
              { id: "vinyl", label: t("reproductor_vinyl", "Vinilo"), icon: Disc },
              { id: "off", label: t("reproductor_vis_off", "Off"), icon: EyeOff },
            ] as const
          ).map((item) => {
            const active = displayMode === item.id;
            const IconComp = item.icon;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => setDisplayMode(item.id)}
                className={`flex-1 flex-row items-center justify-center py-2 px-1 rounded-xl ${
                  active
                    ? "bg-teal-500/18 border border-teal-500/40"
                    : "border border-transparent"
                }`}
              >
                <IconComp color={active ? accentHex : mutedHex} size={12} />
                <Text
                  className={`text-[10px] font-bold ml-1 ${
                    active
                      ? "text-teal-700 dark:text-teal-400"
                      : "text-zinc-500"
                  }`}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Main Display */}
      <View className="flex-1 items-center justify-center px-5">
        {displayMode !== "off" ? (
          <WaveformVisualizer
            mode={displayMode}
            isPlaying={isPlaying}
            positionMs={positionMs}
            durationMs={durationMs}
            trackUri={"uri" in currentTrack ? currentTrack.uri : undefined}
            onSeek={seekTo}
          />
        ) : (
          <View className="w-28 h-28 rounded-3xl bg-zinc-200/70 dark:bg-zinc-900/90 border border-zinc-300 dark:border-zinc-800 items-center justify-center">
            <Music color={accentHex} size={42} />
          </View>
        )}

        {/* Track Info (OLED Studio Left-Aligned Row + Active DSP Badges) */}
        <View className="mt-4 w-full">
          <View className="flex-row items-center">
            <View className="w-12 h-12 rounded-2xl bg-teal-500/15 border border-teal-500/35 items-center justify-center mr-3">
              <Music color={accentHex} size={22} />
            </View>
            <View className="flex-1">
              <Text
                className="text-lg font-black text-zinc-900 dark:text-white tracking-tight"
                numberOfLines={1}
              >
                {currentTrack.title}
              </Text>
              <Text
                className="text-zinc-500 dark:text-zinc-400 text-xs font-medium mt-0.5"
                numberOfLines={1}
              >
                {currentTrack.artist}
              </Text>
            </View>
          </View>

          {/* Active DSP & Mode Status Badges */}
          {(mixerFadeSeconds > 0 || activePresetName || shuffleMode !== "off") && (
            <View className="flex-row flex-wrap gap-1.5 mt-2.5">
              {mixerFadeSeconds > 0 && (
                <TouchableOpacity
                  onPress={() => setEqModalVisible(true)}
                  className="px-2.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/35"
                >
                  <Text className="text-[10px] font-bold text-teal-700 dark:text-teal-400">
                    DJ Crossfade {mixerFadeSeconds}s
                  </Text>
                </TouchableOpacity>
              )}
              {activePresetName && (
                <TouchableOpacity
                  onPress={() => setEqModalVisible(true)}
                  className="px-2.5 py-0.5 rounded-full bg-zinc-200/80 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800"
                >
                  <Text className="text-[10px] font-bold text-zinc-700 dark:text-zinc-300">
                    EQ: {activePresetName}
                  </Text>
                </TouchableOpacity>
              )}
              {shuffleMode !== "off" && (
                <View className="px-2.5 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/30">
                  <Text className="text-[10px] font-bold text-teal-700 dark:text-teal-400">
                    {shuffleLabel}
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>
      </View>

      {/* Playback Controls & Progress Bar */}
      <View className="px-6 pb-8">
        {/* Tactile Timeline Bar with Scrubbing Thumb */}
        <View className="mb-4">
          <TouchableOpacity
            activeOpacity={0.9}
            onLayout={(e) => {
              const w = e.nativeEvent.layout.width;
              if (w > 0) setTimelineWidth(w);
            }}
            onPress={(e) => {
              if (durationMs <= 0) return;
              const touchX = e.nativeEvent.locationX;
              const targetMs = (touchX / Math.max(1, timelineWidth)) * durationMs;
              seekTo(Math.max(0, Math.min(targetMs, durationMs)));
            }}
            className="h-6 justify-center relative"
          >
            <View className="h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
              <View
                style={{ width: `${progressPercent}%` }}
                className="h-full bg-teal-500 rounded-full"
              />
            </View>
            <View
              style={{
                left: `${Math.max(0, Math.min(100, progressPercent))}%`,
                marginLeft: -7,
              }}
              className="absolute w-3.5 h-3.5 rounded-full bg-teal-400 border-2 border-zinc-50 dark:border-zinc-950"
            />
          </TouchableOpacity>

          <View className="flex-row justify-between items-center -mt-0.5">
            <Text className="text-[11px] font-mono font-bold text-zinc-500 dark:text-zinc-400">
              {formatTime(positionMs)}
            </Text>
            <Text className="text-[11px] font-mono font-bold text-zinc-400 dark:text-zinc-500">
              {formatTime(durationMs)}
            </Text>
          </View>
        </View>

        {/* Transport Buttons: Shuffle (3-mode) | Prev | Play/Pause | Next | Repeat */}
        <View className="flex-row justify-between items-center px-1">
          <TouchableOpacity
            onPress={cycleShuffleMode}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={shuffleLabel}
            className={`p-2.5 rounded-2xl border items-center justify-center ${
              shuffleMode !== "off"
                ? "bg-teal-500/15 border-teal-500/40"
                : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
            }`}
          >
            <Shuffle
              color={shuffleMode !== "off" ? accentHex : mutedHex}
              size={20}
            />
            {shuffleMode === "full" && (
              <Text className="text-[8px] font-black text-teal-600 dark:text-teal-400 -mt-0.5">
                ∞
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={previousTrack}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t("reproductor_prev", "Anterior")}
            className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl"
          >
            <SkipBack color={mutedHex} size={23} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={togglePlayPause}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={
              isPlaying
                ? t("voz_pause", "Pausar")
                : t("reproductor_play_now", "Reproducir")
            }
            style={{
              elevation: 10,
              shadowColor: "#2DD4BF",
              shadowOpacity: 0.38,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 6 },
            }}
            className="w-[68px] h-[68px] rounded-full bg-teal-600 dark:bg-teal-400 items-center justify-center"
          >
            {isPlaying ? (
              <Pause color="#09090b" size={28} />
            ) : (
              <Play color="#09090b" size={28} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => nextTrack(false)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t("reproductor_next", "Siguiente")}
            className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl"
          >
            <SkipForward color={mutedHex} size={23} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={cycleRepeatMode}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t("reproductor_repeat", "Repetir")}
            className={`p-2.5 rounded-2xl border items-center justify-center ${
              repeatMode !== "off"
                ? "bg-teal-500/15 border-teal-500/40"
                : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
            }`}
          >
            {repeatMode === "one" ? (
              <Repeat1 color={accentHex} size={20} />
            ) : (
              <Repeat
                color={repeatMode === "all" ? accentHex : mutedHex}
                size={20}
              />
            )}
          </TouchableOpacity>
        </View>

        {/* Quick Drawer Toggles (clean, responsive 3-button dock — zero overflow) */}
        <View className="flex-row gap-2 mt-5">
          <TouchableOpacity
            onPress={() => setExplorerModalVisible(true)}
            className="flex-1 flex-row items-center justify-center px-2.5 py-2.5 bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 rounded-xl"
          >
            <FolderOpen color={accentHex} size={14} />
            <Text
              className="text-zinc-800 dark:text-zinc-200 font-bold text-xs ml-1.5"
              numberOfLines={1}
            >
              {t("reproductor_explore_short", "Explorar")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setPlaylistModalVisible(true)}
            className="flex-1 flex-row items-center justify-center px-2.5 py-2.5 bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 rounded-xl"
          >
            <Music color={mutedHex} size={14} />
            <Text
              className="text-zinc-800 dark:text-zinc-200 font-bold text-xs ml-1.5"
              numberOfLines={1}
            >
              {t("reproductor_playlist", "Lista")} ({playlist.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setEqModalVisible(true)}
            className="flex-1 flex-row items-center justify-center px-2.5 py-2.5 bg-teal-500/10 border border-teal-500/35 rounded-xl"
          >
            <Sliders color={accentHex} size={14} />
            <Text
              className="text-teal-700 dark:text-teal-400 font-bold text-xs ml-1.5"
              numberOfLines={1}
            >
              {t("reproductor_eq_short", "Ecualizador")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Sleep Timer Modal */}
      <Modal
        visible={sleepModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSleepModalVisible(false)}
      >
        <View className="flex-1 bg-black/70 items-center justify-center p-6">
          <Pressable
            onPress={() => setSleepModalVisible(false)}
            className="absolute inset-0"
          />
          <View className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 w-full max-w-sm">
            <View className="flex-row justify-between items-center mb-4">
              <View className="flex-row items-center">
                <Timer color="#2DD4BF" size={20} />
                <Text className="text-lg font-black text-white ml-2">
                  {t("reproductor_sleep_timer", "Temporizador de Apagado")}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setSleepModalVisible(false)}
                className="p-2 bg-zinc-800 rounded-full"
              >
                <X color="#A1A1AA" size={18} />
              </TouchableOpacity>
            </View>

            <View className="gap-2">
              {[null, 15, 30, 45, 60].map((mins) => (
                <TouchableOpacity
                  key={String(mins)}
                  onPress={() => {
                    setSleepTimer(mins);
                    setSleepModalVisible(false);
                  }}
                  className="py-3 px-4 rounded-2xl bg-zinc-950 border border-zinc-800 flex-row justify-between items-center"
                >
                  <Text className="text-white font-bold text-sm">
                    {mins === null
                      ? t("reproductor_sleep_off", "Desactivado")
                      : `${mins} min`}
                  </Text>
                  {mins === null && sleepTimerEndAt === null && (
                    <View className="w-2.5 h-2.5 rounded-full bg-teal-400" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Ecualizador Paramétrico de 5 Bandas */}
      <Modal
        visible={eqModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setEqModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/70">
          <Pressable
            onPress={() => setEqModalVisible(false)}
            className="absolute inset-0"
          />
          <View className="bg-zinc-900 border-t border-zinc-800 rounded-t-3xl px-6 pt-6 pb-14 max-h-[82%]">
            <View className="flex-row justify-between items-center mb-4">
              <View className="flex-1 mr-2">
                <Text className="text-lg font-black text-white">
                  {t("reproductor_eq_short", "Ecualizador")}
                </Text>
                <Text className="text-xs text-zinc-400">
                  {t(
                    "reproductor_eq_friendly_subtitle",
                    "Ajusta graves, voces y brillos a tu gusto",
                  )}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setEqModalVisible(false)}
                className="p-2 bg-zinc-800 rounded-full"
              >
                <X color="#A1A1AA" size={18} />
              </TouchableOpacity>
            </View>

            {/* Presets (Audífonos, Parlante Celular, Carro / Android Auto, Bluetooth, etc.) */}
            <Text className="text-xs font-bold text-zinc-400 mb-2 uppercase">
              {t("reproductor_presets", "Perfiles de Audio")}
            </Text>
            <ScrollView
              horizontal={true}
              showsHorizontalScrollIndicator={false}
              className="mb-5"
            >
              <View className="flex-row gap-2">
                {DEFAULT_EQ_PRESETS.map((preset) => (
                  <TouchableOpacity
                    key={preset.id}
                    onPress={() => applyProfile(preset.id)}
                    className={`px-3.5 py-2 rounded-xl border ${
                      currentProfileId === preset.id
                        ? "bg-teal-500/20 border-teal-500"
                        : "bg-zinc-800/80 border-zinc-700"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        currentProfileId === preset.id
                          ? "text-teal-400"
                          : "text-zinc-300"
                      }`}
                    >
                      {preset.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Classic 5-Band Vertical Console EQ */}
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-[10px] font-mono text-zinc-400">
                +15 dB  •  0 dB (Centro)  •  -15 dB
              </Text>
              <TouchableOpacity
                onPress={() => applyProfile("flat")}
                className="flex-row items-center px-2.5 py-1 bg-zinc-800 rounded-lg"
              >
                <RotateCcw color="#2DD4BF" size={12} />
                <Text className="text-[10px] font-bold text-teal-400 ml-1">
                  {t("reproductor_eq_reset", "Plano (0 dB)")}
                </Text>
              </TouchableOpacity>
            </View>

            <View className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
              <View className="flex-row justify-between items-end h-52">
                {bands.map((band, idx) => {
                  const pct = Math.max(
                    0,
                    Math.min(100, ((band.gainDb + 15) / 30) * 100),
                  );
                  const freqLabel =
                    band.frequencyHz >= 1000
                      ? `${band.frequencyHz / 1000}kHz`
                      : `${band.frequencyHz}Hz`;
                  return (
                    <View
                      key={band.id}
                      className="flex-1 items-center h-full justify-between"
                    >
                      <Text className="text-[10px] font-mono font-bold text-teal-400 mb-1">
                        {band.gainDb > 0
                          ? `+${band.gainDb.toFixed(0)}`
                          : band.gainDb.toFixed(0)}
                      </Text>

                      {/* Interactive Vertical Fader Track */}
                      <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={(e) => {
                          const trackH = 140;
                          const y = Math.max(
                            0,
                            Math.min(trackH, e.nativeEvent.locationY),
                          );
                          const rawGain = 15 - (y / trackH) * 30;
                          const snapped = Math.round(rawGain * 2) / 2; // 0.5 dB steps
                          setBandGain(idx, Math.max(-15, Math.min(15, snapped)));
                        }}
                        style={{ height: 140 }}
                        className="w-10 items-center justify-center relative"
                      >
                        {/* 0 dB center tick */}
                        <View className="absolute left-1 right-1 h-[1px] bg-zinc-700" />
                        {/* Vertical rail */}
                        <View className="w-2.5 h-full bg-zinc-800 rounded-full overflow-hidden justify-end">
                          <View
                            style={{ height: `${pct}%` }}
                            className="w-full bg-teal-500 rounded-full"
                          />
                        </View>
                        {/* Fader knob */}
                        <View
                          style={{ bottom: `${pct}%`, marginBottom: -8 }}
                          className="absolute w-5 h-4 rounded-md bg-teal-300 border-2 border-zinc-950"
                        />
                      </TouchableOpacity>

                      {/* Fine +/- buttons */}
                      <View className="flex-row gap-1 mt-1.5">
                        <TouchableOpacity
                          onPress={() =>
                            setBandGain(idx, Math.max(-15, band.gainDb - 1.5))
                          }
                          className="w-5 h-5 bg-zinc-800 rounded items-center justify-center"
                        >
                          <Text className="text-zinc-300 text-xs font-bold">
                            -
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() =>
                            setBandGain(idx, Math.min(15, band.gainDb + 1.5))
                          }
                          className="w-5 h-5 bg-zinc-800 rounded items-center justify-center"
                        >
                          <Text className="text-zinc-300 text-xs font-bold">
                            +
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <Text className="text-[10px] font-bold text-zinc-400 mt-1">
                        {freqLabel}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* DSP Extras: Normalizar Volumen + Mixer Fade */}
            <View className="mt-4 gap-2.5">
              <View className="flex-row items-center justify-between bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3">
                <View className="flex-1 mr-3">
                  <Text className="text-xs font-black text-white">
                    {t("reproductor_normalize", "Normalizar Volumen")}
                  </Text>
                  <Text className="text-[10px] text-zinc-400">
                    {t(
                      "reproductor_normalize_friendly_desc",
                      "Mantiene un volumen parejo entre canciones",
                    )}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setNormalizationEnabled(!normalizationEnabled)}
                  className={`px-3.5 py-1.5 rounded-xl border ${
                    normalizationEnabled
                      ? "bg-teal-500/20 border-teal-500"
                      : "bg-zinc-800 border-zinc-700"
                  }`}
                >
                  <Text
                    className={`text-xs font-black ${
                      normalizationEnabled ? "text-teal-400" : "text-zinc-400"
                    }`}
                  >
                    {normalizationEnabled ? "ON" : "OFF"}
                  </Text>
                </TouchableOpacity>
              </View>

              <View className="flex-row items-center justify-between bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3">
                <View className="flex-1 mr-3">
                  <Text className="text-xs font-black text-white">
                    {t("reproductor_mixer_dj", "Mixer DJ (Crossfade)")}
                  </Text>
                  <Text className="text-[10px] text-zinc-400">
                    {t(
                      "reproductor_mixer_dj_desc",
                      "Automezcla real superponiendo 2 pistas + salta silencios",
                    )}
                  </Text>
                </View>
                <View className="flex-row gap-1">
                  {([0, 3, 5] as const).map((sec) => (
                    <TouchableOpacity
                      key={sec}
                      onPress={() => setMixerFadeSeconds(sec)}
                      className={`px-2.5 py-1.5 rounded-lg border ${
                        mixerFadeSeconds === sec
                          ? "bg-teal-500/20 border-teal-500"
                          : "bg-zinc-800 border-zinc-700"
                      }`}
                    >
                      <Text
                        className={`text-[11px] font-bold ${
                          mixerFadeSeconds === sec
                            ? "text-teal-400"
                            : "text-zinc-400"
                        }`}
                      >
                        {sec === 0 ? "Off" : `${sec}s`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Lista de Pistas (Virtualized FlatList) */}
      <Modal
        visible={playlistModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setPlaylistModalVisible(false)}
      >
        <View
          style={{ paddingBottom: queueKeyboardHeight }}
          className="flex-1 justify-end bg-black/70"
        >
          <Pressable
            onPress={() => setPlaylistModalVisible(false)}
            className="absolute inset-0"
          />
          <View
            className={`bg-zinc-900 border-t border-zinc-800 rounded-t-3xl px-5 pt-5 ${
              queueKeyboardHeight > 0 ? "pb-4 flex-1 mt-12" : "pb-14 h-[85%]"
            }`}
          >
            <View className="flex-row justify-between items-center mb-3">
              <View className="flex-1 mr-2">
                <Text className="text-lg font-black text-white" numberOfLines={1}>
                  {t("reproductor_queue", "Cola de Reproducción")}
                </Text>
                <View className="flex-row items-center gap-2">
                  <Text className="text-xs text-zinc-400">
                    {playlist.length} {t("reproductor_tracks", "pistas")}
                  </Text>
                  {shuffleMode === "cycle" && (
                    <View className="px-2 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/40">
                      <Text className="text-[10px] font-bold text-teal-400">
                        {t("reproductor_shuffle_order_badge", "Orden aleatorio")}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
              <View className="flex-row items-center gap-1.5">
                {playlist.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setSaveListModalVisible(true)}
                    accessible={true}
                    accessibilityRole="button"
                    accessibilityLabel={t("reproductor_save_list_title", "Guardar lista")}
                    className="p-2 bg-zinc-800 border border-zinc-700 rounded-xl"
                  >
                    <BookmarkPlus color="#2DD4BF" size={16} />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => {
                    setPlaylistModalVisible(false);
                    setExplorerModalVisible(true);
                  }}
                  className="flex-row items-center px-3 py-2 bg-teal-500 rounded-xl"
                >
                  <FolderOpen color="#09090b" size={14} />
                  <Text className="text-zinc-950 font-black text-xs ml-1.5">
                    {t("reproductor_add_local", "+ Importar")}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setPlaylistModalVisible(false)}
                  className="p-2 bg-zinc-800 rounded-full"
                >
                  <X color="#A1A1AA" size={18} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Buscador en vivo dentro de la cola */}
            {playlist.length > 0 && (
              <View className="flex-row items-center bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 mb-3">
                <Search color="#71717A" size={15} />
                <TextInput
                  value={queueSearch}
                  onChangeText={setQueueSearch}
                  placeholder={t(
                    "reproductor_search_queue_placeholder",
                    "Buscar canción, artista o carpeta...",
                  )}
                  placeholderTextColor="#71717A"
                  className="flex-1 text-white text-xs ml-2 py-0.5"
                />
                {queueSearch.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setQueueSearch("")}
                    className="p-1"
                  >
                    <X color="#A1A1AA" size={14} />
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* Subcola con prioridad (A continuación - FIFO) */}
            {priorityQueue.length > 0 && (
              <View className="mb-3 bg-teal-950/40 border border-teal-500/30 rounded-2xl p-3">
                <View className="flex-row justify-between items-center mb-2">
                  <View className="flex-row items-center">
                    <ListPlus color="#2DD4BF" size={14} />
                    <Text className="text-xs font-black text-teal-300 ml-1.5">
                      {t("reproductor_up_next_priority", {
                        count: priorityQueue.length,
                        defaultValue: "A continuación ({{count}})",
                      })}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={clearPriorityQueue}
                    className="px-2 py-0.5 rounded-lg bg-zinc-900"
                  >
                    <Text className="text-[10px] font-bold text-zinc-400">
                      {t("reproductor_clear_priority", "Limpiar")}
                    </Text>
                  </TouchableOpacity>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                >
                  <View className="flex-row gap-2">
                    {priorityQueue.map((pt, pIdx) => (
                      <View
                        key={pt.id}
                        className="flex-row items-center bg-zinc-900 border border-teal-500/30 rounded-xl px-2.5 py-1.5 max-w-[200px]"
                      >
                        <Text className="text-[10px] font-mono font-black text-teal-400 mr-1.5">
                          #{pIdx + 1}
                        </Text>
                        <Text
                          className="text-xs text-white font-semibold flex-shrink"
                          numberOfLines={1}
                        >
                          {pt.title}
                        </Text>
                        <TouchableOpacity
                          onPress={() => removeFromPriorityQueue(pt.id)}
                          className="ml-1.5 p-0.5"
                        >
                          <X color="#A1A1AA" size={12} />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </View>
            )}

            <FlatList
              data={displayedQueue}
              keyExtractor={(item) => item.track.id}
              keyboardShouldPersistTaps="handled"
              className="flex-1"
              ListEmptyComponent={
                <View className="py-12 items-center justify-center">
                  <Music color="#52525B" size={40} />
                  <Text className="text-zinc-400 text-xs mt-2">
                    {queueSearch.trim()
                      ? t("reproductor_no_search_results", "Sin coincidencias en la cola")
                      : t("reproductor_empty", "Sin pistas de audio en cola")}
                  </Text>
                </View>
              }
              renderItem={({ item: { track, originalIndex, cyclePos } }) => {
                const isCurrent = currentTrackIndex === originalIndex;
                const isQueuedNext = priorityIdSet.has(track.id);
                return (
                  <View
                    className={`p-3 rounded-2xl mb-2 flex-row justify-between items-center ${
                      isCurrent
                        ? "bg-teal-500/20 border border-teal-500/40"
                        : "bg-zinc-950 border border-zinc-800/80"
                    }`}
                  >
                    <TouchableOpacity
                      onPress={() => {
                        if (cyclePos !== undefined) {
                          useAudioPlayerStore.setState({ shuffleCursor: cyclePos });
                        }
                        useAudioPlayerStore.getState().loadTrack(originalIndex);
                        setPlaylistModalVisible(false);
                      }}
                      className="flex-1 mr-2"
                    >
                      <Text
                        className={`text-sm font-bold ${
                          isCurrent ? "text-teal-400" : "text-white"
                        }`}
                        numberOfLines={1}
                      >
                        {track.title}
                      </Text>
                      <Text className="text-zinc-400 text-xs" numberOfLines={1}>
                        {track.artist}
                      </Text>
                    </TouchableOpacity>

                    <View className="flex-row items-center gap-1.5">
                      <Text className="text-[10px] font-mono font-bold text-zinc-500">
                        {track.durationMs > 0
                          ? `${track.format} • ${formatTime(track.durationMs)}`
                          : track.format}
                      </Text>
                      {!isCurrent && (
                        <TouchableOpacity
                          onPress={() => {
                            if (isQueuedNext) {
                              removeFromPriorityQueue(track.id);
                            } else {
                              enqueueNext(track);
                            }
                          }}
                          accessible={true}
                          accessibilityRole="button"
                          accessibilityLabel={t(
                            "reproductor_play_next_btn",
                            "Agregar siguiente a la cola",
                          )}
                          className={`p-2 rounded-lg border ${
                            isQueuedNext
                              ? "bg-teal-500/20 border-teal-500/50"
                              : "bg-zinc-900 border-zinc-800"
                          }`}
                        >
                          {isQueuedNext ? (
                            <Check color="#2DD4BF" size={14} />
                          ) : (
                            <ListPlus color="#A1A1AA" size={14} />
                          )}
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        onPress={() => removeTrack(track.id)}
                        className="p-2 bg-zinc-900 rounded-lg"
                      >
                        <Trash2 color="#71717A" size={14} />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              }}
            />
          </View>
        </View>
      </Modal>

      {/* Modal con teclado para Guardar Lista */}
      <Modal
        visible={saveListModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSaveListModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 justify-center items-center bg-black/75 px-6"
        >
          <Pressable
            onPress={() => setSaveListModalVisible(false)}
            className="absolute inset-0"
          />
          <View className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-3xl p-5">
            <View className="flex-row justify-between items-center mb-3">
              <View className="flex-row items-center">
                <BookmarkPlus color="#2DD4BF" size={18} />
                <Text className="text-base font-black text-white ml-2">
                  {t("reproductor_save_list_title", "Guardar lista")}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setSaveListModalVisible(false)}
                className="p-1.5 bg-zinc-800 rounded-full"
              >
                <X color="#A1A1AA" size={16} />
              </TouchableOpacity>
            </View>
            <Text className="text-xs text-zinc-400 mb-3">
              {t("reproductor_save_list_desc", {
                count: playlist.length,
                defaultValue:
                  "Guarda las {{count}} pistas actuales para abrirlas cuando quieras.",
              })}
            </Text>
            <TextInput
              value={saveListName}
              onChangeText={setSaveListName}
              autoFocus={true}
              returnKeyType="done"
              onSubmitEditing={() => {
                const name = saveListName.trim();
                if (!name) return;
                createSavedPlaylist(name, playlist);
                setSaveListName("");
                setSaveListModalVisible(false);
                Alert.alert(
                  t("reproductor_list_saved", "Lista guardada"),
                  `"${name}" (${playlist.length})`,
                );
              }}
              placeholder={t(
                "reproductor_save_queue_placeholder",
                "Nombre para guardar esta lista...",
              )}
              placeholderTextColor="#71717A"
              className="bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-3 text-white text-sm mb-4"
            />
            <View className="flex-row justify-end gap-2">
              <TouchableOpacity
                onPress={() => setSaveListModalVisible(false)}
                className="px-4 py-2.5 rounded-xl bg-zinc-800"
              >
                <Text className="text-zinc-300 font-bold text-xs">
                  {t("cancel", "Cancelar")}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  const name = saveListName.trim();
                  if (!name) return;
                  createSavedPlaylist(name, playlist);
                  setSaveListName("");
                  setSaveListModalVisible(false);
                  Alert.alert(
                    t("reproductor_list_saved", "Lista guardada"),
                    `"${name}" (${playlist.length})`,
                  );
                }}
                className="px-4 py-2.5 rounded-xl bg-teal-500"
              >
                <Text className="text-zinc-950 font-black text-xs">
                  {t("save", "Guardar")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <FileExplorerModal
        visible={explorerModalVisible}
        onClose={() => setExplorerModalVisible(false)}
      />

      <BluetoothProfilesModal
        visible={btModalVisible}
        onClose={() => setBtModalVisible(false)}
      />

      <LyricsModal
        visible={lyricsModalVisible}
        onClose={() => setLyricsModalVisible(false)}
        trackKey={(currentTrack as any).id || currentTrack.title}
        trackTitle={currentTrack.title}
        trackUri={(currentTrack as any).uri}
        lrcUri={(currentTrack as any).lrcUri}
        positionMs={positionMs}
        onSeek={seekTo}
      />

      <SettingsModal4All
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        appName={t("reproductor_title", "Reproductor 4All")}
        accentColor={accentHex}
        i18nInstance={i18n}
      />
    </SafeAreaView>
  );
}
