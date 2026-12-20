import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Platform,
  requireNativeComponent,
  StyleProp,
  ViewStyle,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "nativewind";
import { useTranslation } from "react-i18next";
import { Activity, BarChart3, Disc3, Sparkles } from "lucide-react-native";
import { AudioEngine } from "../../modules/audio-engine";

export type VisualizerMode = "aurora" | "spectrum" | "waveform" | "vinyl";

const WAVEFORM_CACHE_KEY = "@4all/reproductor-waveforms-v2";
const memoryWaveformCache = new Map<string, number[]>();

interface NativeVisualizerProps {
  mode: VisualizerMode;
  isPlaying: boolean;
  progress: number;
  isDark: boolean;
  trackPeaks?: number[];
  style?: StyleProp<ViewStyle>;
}

const NativeVisualizerView =
  Platform.OS === "android"
    ? requireNativeComponent<NativeVisualizerProps>("ReproductorVisualizer4All")
    : null;

interface WaveformVisualizerProps {
  mode?: VisualizerMode;
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;
  trackUri?: string;
  onSeek: (positionMs: number) => void;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  mode = "aurora",
  isPlaying,
  positionMs,
  durationMs,
  trackUri,
  onSeek,
}) => {
  const { t } = useTranslation();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const accentHex = isDark ? "#2DD4BF" : "#0F766E";
  const [containerWidth, setContainerWidth] = useState(300);
  const [scrubFraction, setScrubFraction] = useState<number | null>(null);
  const [trackPeaks, setTrackPeaks] = useState<number[] | undefined>(undefined);

  // Extract real per-track 64-bar waveform ONLY when in "waveform" mode (cached in memory + AsyncStorage)
  useEffect(() => {
    if (mode !== "waveform" || !trackUri) return;
    let cancelled = false;

    const cachedMem = memoryWaveformCache.get(trackUri);
    if (cachedMem && cachedMem.length > 0) {
      setTrackPeaks(cachedMem);
      return;
    }

    const loadOrExtract = async () => {
      try {
        const storedRaw = await AsyncStorage.getItem(WAVEFORM_CACHE_KEY);
        const storedMap: Record<string, number[]> = storedRaw
          ? JSON.parse(storedRaw)
          : {};
        if (storedMap[trackUri] && storedMap[trackUri].length > 0) {
          memoryWaveformCache.set(trackUri, storedMap[trackUri]);
          if (!cancelled) setTrackPeaks(storedMap[trackUri]);
          return;
        }

        const peaks = await AudioEngine.extractTrackWaveform(trackUri, 64);
        if (cancelled) return;
        if (peaks.length > 0) {
          const rounded = peaks.map((v) => Math.round(v * 100) / 100);
          memoryWaveformCache.set(trackUri, rounded);
          setTrackPeaks(rounded);
          // Persist up to 150 recent tracks (~40 KB total)
          storedMap[trackUri] = rounded;
          const keys = Object.keys(storedMap);
          if (keys.length > 150) {
            delete storedMap[keys[0]];
          }
          AsyncStorage.setItem(
            WAVEFORM_CACHE_KEY,
            JSON.stringify(storedMap),
          ).catch(() => {});
        } else {
          setTrackPeaks(undefined);
        }
      } catch {
        if (!cancelled) setTrackPeaks(undefined);
      }
    };

    loadOrExtract();
    return () => {
      cancelled = true;
    };
  }, [mode, trackUri]);

  const progressFraction =
    scrubFraction !== null
      ? scrubFraction
      : durationMs > 0
        ? Math.max(0, Math.min(1, positionMs / durationMs))
        : 0;

  if (mode === "aurora") {
    return (
      <View className="w-full items-center justify-center">
        <View className="h-72 w-full items-center justify-center">
          {NativeVisualizerView ? (
            <NativeVisualizerView
              mode="aurora"
              isPlaying={isPlaying}
              progress={progressFraction}
              isDark={isDark}
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <Sparkles color={accentHex} size={64} />
          )}
        </View>
      </View>
    );
  }

  if (mode === "vinyl") {
    return (
      <View className="w-full items-center justify-center">
        <View className="h-60 w-full items-center justify-center">
          {NativeVisualizerView ? (
            <NativeVisualizerView
              mode="vinyl"
              isPlaying={isPlaying}
              progress={progressFraction}
              isDark={isDark}
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <Disc3 color={accentHex} size={72} />
          )}
        </View>
      </View>
    );
  }

  if (mode === "spectrum") {
    return (
      <View className="w-full">
        <View className="w-full rounded-3xl bg-zinc-950/95 dark:bg-[#06080b] border border-zinc-200 dark:border-zinc-800/90 p-3.5 shadow-lg">
          <View className="flex-row items-center justify-between mb-2 px-1">
            <View className="flex-row items-center">
              <View
                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  isPlaying ? "bg-teal-400" : "bg-zinc-600"
                }`}
              />
              <BarChart3 color={accentHex} size={13} />
              <Text className="text-[10px] font-bold text-teal-400 tracking-wider uppercase ml-1.5">
                {t("reproductor_spectrum_short", "Espectro")}
              </Text>
            </View>
          </View>

          <View className="h-44 w-full overflow-hidden rounded-xl">
            {NativeVisualizerView ? (
              <NativeVisualizerView
                mode="spectrum"
                isPlaying={isPlaying}
                progress={progressFraction}
                isDark={true}
                style={{ width: "100%", height: "100%" }}
              />
            ) : null}
          </View>
        </View>
      </View>
    );
  }

  // Mode: Editorial Interactive Dense Waveform
  return (
    <View className="w-full">
      <View className="w-full rounded-3xl bg-white/90 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800/90 p-3.5">
        <View className="flex-row items-center justify-between mb-2 px-1">
          <View className="flex-row items-center">
            <Activity color={accentHex} size={13} />
            <Text className="text-[10px] font-bold text-teal-700 dark:text-teal-400 tracking-wider uppercase ml-1.5">
              {t("reproductor_waveform_short", "Onda")}
            </Text>
          </View>
          <Text className="text-[10px] font-mono font-bold text-teal-700 dark:text-teal-400">
            {Math.round(progressFraction * 100)}%
          </Text>
        </View>

        <View
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            if (w > 0) setContainerWidth(w);
          }}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={(e) => {
            if (durationMs <= 0) return;
            const touchX = e.nativeEvent.locationX;
            const frac = Math.max(0, Math.min(1, touchX / Math.max(1, containerWidth)));
            setScrubFraction(frac);
          }}
          onResponderMove={(e) => {
            if (durationMs <= 0) return;
            const touchX = e.nativeEvent.locationX;
            const frac = Math.max(0, Math.min(1, touchX / Math.max(1, containerWidth)));
            setScrubFraction(frac);
          }}
          onResponderRelease={(e) => {
            if (durationMs <= 0) {
              setScrubFraction(null);
              return;
            }
            const touchX = e.nativeEvent.locationX;
            const frac = Math.max(0, Math.min(1, touchX / Math.max(1, containerWidth)));
            setScrubFraction(null);
            onSeek(frac * durationMs);
          }}
          onResponderTerminate={() => setScrubFraction(null)}
          className="h-40 w-full overflow-hidden rounded-xl"
        >
          {NativeVisualizerView ? (
            <NativeVisualizerView
              mode="waveform"
              isPlaying={isPlaying}
              progress={progressFraction}
              isDark={isDark}
              trackPeaks={trackPeaks}
              style={{ width: "100%", height: "100%" }}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
};
