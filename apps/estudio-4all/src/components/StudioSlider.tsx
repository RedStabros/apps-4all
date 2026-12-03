import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Minus, Plus } from "lucide-react-native";

interface StudioSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  accentColor: string;
  onChange: (val: number) => void;
}

export const StudioSlider: React.FC<StudioSliderProps> = ({
  label,
  value,
  min,
  max,
  step = 0.05,
  accentColor,
  onChange,
}) => {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const displayVal = Math.round(value * 100);

  return (
    <View className="mb-3">
      <View className="flex-row items-center justify-between mb-1.5">
        <Text className="text-xs font-bold text-zinc-700 dark:text-zinc-300 text-start">
          {label}
        </Text>
        <Text className="text-xs font-mono font-bold text-teal-700 dark:text-teal-400">
          {displayVal > 0 && min < 0 ? `+${displayVal}` : `${displayVal}`}
        </Text>
      </View>
      <View className="flex-row items-center gap-2">
        <TouchableOpacity
          onPress={() => onChange(Math.max(min, Number((value - step).toFixed(3))))}
          className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
        >
          <Minus size={14} color="#71717a" />
        </TouchableOpacity>
        <View className="flex-1 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
          <View
            style={{ width: `${pct}%`, backgroundColor: accentColor }}
            className="h-full rounded-full"
          />
        </View>
        <TouchableOpacity
          onPress={() => onChange(Math.min(max, Number((value + step).toFixed(3))))}
          className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
        >
          <Plus size={14} color="#71717a" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
