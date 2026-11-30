import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  requireNativeComponent,
  StyleProp,
  ViewStyle,
} from "react-native";
import { useColorScheme } from "nativewind";
import { useTranslation } from "react-i18next";
import { Activity, BarChart3, Disc3 } from "lucide-react-native";

interface NativeVisualizerProps {
  mode: "waveform" | "spectrum" | "vinyl";
  isPlaying: boolean;
  progress: number;
  isDark: boolean;
  style?: StyleProp<ViewStyle>;
}

const NativeVisualizerView =
  Platform.OS === "android"
    ? requireNativeComponent<NativeVisualizerProps>("ReproductorVisualizer4All")
    : null;

interface WaveformVisualizerProps {
  mode?: "waveform" | "spectrum" | "vinyl";
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;
  onSeek: (positionMs: number) => void;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  mode = "spectrum",
  isPlaying,
  positionMs,
  durationMs,
  onSeek,
}) => {
  const { t } = useTranslation();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const accentHex = isDark ? "#2DD4BF" : "#0F766E";
  const [containerWidth, setContainerWidth] = useState(300);

  const progressFraction =
    durationMs > 0 ? Math.max(0, Math.min(1, positionMs / durationMs)) : 0;

  if (mode === "vinyl") {
    return (
      <View className="w-full px-4 py-2 items-center">
        <View className="flex-row items-center justify-between w-full mb-2 px-1">
          <View className="flex-row items-center">
            <Disc3 color={accentHex} size={14} />
            <Text className="text-[10px] font-mono font-black text-teal-700 dark:text-teal-400 tracking-wider uppercase ml-1.5">
              {t("reproductor_vinyl", "Vinilo")} • 60-120 FPS
            </Text>
          </View>
          <Text className="text-[10px] font-mono text-zinc-500 font-bold">
            {isPlaying
              ? t("reproductor_analyzing", "EN VIVO")
              : t("reproductor_paused", "PAUSADO")}
          </Text>
        </View>

        <View className="h-44 w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden items-center justify-center">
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
      <View className="w-full px-4 py-3 items-center">
        <View className="flex-row items-center justify-between w-full mb-2.5 px-1">
          <View className="flex-row items-center">
            <BarChart3 color={accentHex} size={14} />
            <Text className="text-[10px] font-mono font-black text-teal-700 dark:text-teal-400 tracking-wider uppercase ml-1.5">
              {t("reproductor_spectrum", "Espectro Real")} • PCM FFT
            </Text>
          </View>
          <Text className="text-[10px] font-mono text-zinc-500 font-bold">
            {isPlaying
              ? t("reproductor_analyzing", "EN VIVO")
              : t("reproductor_paused", "PAUSADO")}
          </Text>
        </View>

        <View className="h-40 w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
          {NativeVisualizerView ? (
            <NativeVisualizerView
              mode="spectrum"
              isPlaying={isPlaying}
              progress={progressFraction}
              isDark={isDark}
              style={{ width: "100%", height: "100%" }}
            />
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View className="w-full px-4 py-3 items-center">
      <View className="flex-row items-center justify-between w-full mb-2.5 px-1">
        <View className="flex-row items-center">
          <Activity color={accentHex} size={14} />
          <Text className="text-[10px] font-mono font-black text-teal-700 dark:text-teal-400 tracking-wider uppercase ml-1.5">
            {t("reproductor_waveform", "Onda Real")} • Oboe PCM
          </Text>
        </View>
        <Text className="text-[10px] font-mono text-zinc-500 font-bold">
          {isPlaying
            ? t("reproductor_analyzing", "EN VIVO")
            : t("reproductor_paused", "PAUSADO")}
        </Text>
      </View>

      <TouchableOpacity
        activeOpacity={0.95}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          if (w > 0) setContainerWidth(w);
        }}
        onPress={(e) => {
          if (durationMs <= 0) return;
          const touchX = e.nativeEvent.locationX;
          const targetFraction = Math.max(
            0,
            Math.min(1, touchX / Math.max(1, containerWidth)),
          );
          onSeek(targetFraction * durationMs);
        }}
        className="h-36 w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden"
      >
        {NativeVisualizerView ? (
          <NativeVisualizerView
            mode="waveform"
            isPlaying={isPlaying}
            progress={progressFraction}
            isDark={isDark}
            style={{ width: "100%", height: "100%" }}
          />
        ) : null}
      </TouchableOpacity>
    </View>
  );
};
