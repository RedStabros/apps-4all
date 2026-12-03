import React, { useRef, useState } from "react";
import { View, Text, TouchableOpacity, PanResponder } from "react-native";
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
  const [trackWidth, setTrackWidth] = useState(200);
  const trackLeftRef = useRef(0);
  const trackViewRef = useRef<View>(null);

  const propsRef = useRef({ min, max, step, trackWidth, onChange });
  propsRef.current = { min, max, step, trackWidth, onChange };

  const emitFromPageX = (pageX: number) => {
    const { min: lo, max: hi, step: st, trackWidth: tw, onChange: cb } = propsRef.current;
    if (tw <= 1) return;
    const relX = Math.max(0, Math.min(tw, pageX - trackLeftRef.current));
    const raw = lo + (relX / tw) * (hi - lo);
    const snapped = Math.round(raw / st) * st;
    const clamped = Math.max(lo, Math.min(hi, Number(snapped.toFixed(3))));
    cb(clamped);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (_, g) => {
        const px = g.x0;
        trackViewRef.current?.measureInWindow((x) => {
          trackLeftRef.current = x;
          emitFromPageX(px);
        });
      },
      onPanResponderMove: (_, g) => {
        emitFromPageX(g.moveX);
      },
    })
  ).current;

  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const displayVal = Math.round(value * 100);

  return (
    <View className="mb-3">
      <View className="flex-row items-center justify-between mb-1">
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
          className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
        >
          <Minus size={13} color="#71717a" />
        </TouchableOpacity>

        {/* Finger-draggable slider track with generous vertical touch hit area */}
        <View
          ref={trackViewRef}
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            if (w > 1) setTrackWidth(w);
          }}
          {...panResponder.panHandlers}
          className="flex-1 h-8 justify-center"
        >
          <View className="w-full h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
            <View
              style={{ width: `${pct}%`, backgroundColor: accentColor }}
              className="h-full rounded-full"
            />
          </View>
          {/* Draggable Thumb Knob */}
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: `${pct}%`,
              marginLeft: -9,
              width: 18,
              height: 18,
              borderRadius: 9,
              backgroundColor: accentColor,
              borderWidth: 2.5,
              borderColor: "#FFFFFF",
              elevation: 3,
            }}
          />
        </View>

        <TouchableOpacity
          onPress={() => onChange(Math.min(max, Number((value + step).toFixed(3))))}
          className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
        >
          <Plus size={13} color="#71717a" />
        </TouchableOpacity>
      </View>
    </View>
  );
};
