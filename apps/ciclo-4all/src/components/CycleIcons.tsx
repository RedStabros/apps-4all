import React from "react";
import { View } from "react-native";
import Svg, { Path, Circle, Rect, Line } from "react-native-svg";
import {
  Activity,
  AlertCircle,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  BedDouble,
  CloudRain,
  Flame,
  Frown,
  Heart,
  HeartHandshake,
  Meh,
  Moon,
  ShieldCheck,
  Smile,
  Sparkles,
  Sun,
  Waves,
  Zap,
} from "lucide-react-native";
import type {
  CervicalMucusType,
  FlowLevel,
  SymptomGroup,
} from "../utils/cycleMath";

/**
 * Progressive bleeding intensity icon (0..4 drops) using crisp inline SVG.
 */
export function FlowDropIcon({
  flow,
  color = "#F43F5E",
  size = 18,
}: {
  flow: FlowLevel;
  color?: string;
  size?: number;
}) {
  if (flow === "none") {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="8" stroke={color} strokeWidth="2" opacity={0.45} />
        <Line x1="8" y1="16" x2="16" y2="8" stroke={color} strokeWidth="2" strokeLinecap="round" opacity={0.45} />
      </Svg>
    );
  }
  if (flow === "spotting") {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="9" cy="10" r="2.2" fill={color} opacity={0.85} />
        <Circle cx="15.5" cy="14" r="1.8" fill={color} opacity={0.65} />
        <Circle cx="11" cy="16.5" r="1.3" fill={color} opacity={0.5} />
      </Svg>
    );
  }
  if (flow === "light") {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M12 4C12 4 6.5 11 6.5 15a5.5 5.5 0 0 0 11 0C17.5 11 12 4 12 4Z" fill={color} opacity={0.75} />
      </Svg>
    );
  }
  if (flow === "medium") {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M9.5 4.5C9.5 4.5 5 10.2 5 13.5a4.5 4.5 0 0 0 9 0C14 10.2 9.5 4.5 9.5 4.5Z" fill={color} />
        <Path d="M16.5 11C16.5 11 13.5 14.8 13.5 17a3 3 0 0 0 6 0C19.5 14.8 16.5 11 16.5 11Z" fill={color} opacity={0.8} />
      </Svg>
    );
  }
  if (flow === "heavy") {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M8.5 3.5C8.5 3.5 4.5 8.5 4.5 11.3a4 4 0 0 0 8 0C12.5 8.5 8.5 3.5 8.5 3.5Z" fill={color} />
        <Path d="M16.5 5.5C16.5 5.5 13.5 9.3 13.5 11.5a3 3 0 0 0 6 0C19.5 9.3 16.5 5.5 16.5 5.5Z" fill={color} opacity={0.85} />
        <Path d="M13 13.5C13 13.5 10 17.2 10 19.2a3 3 0 0 0 6 0C16 17.2 13 13.5 13 13.5Z" fill={color} opacity={0.9} />
      </Svg>
    );
  }
  // very_heavy
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M7.5 3C7.5 3 4 7.3 4 9.7a3.5 3.5 0 0 0 7 0C11 7.3 7.5 3 7.5 3Z" fill={color} />
      <Path d="M16.5 3C16.5 3 13 7.3 13 9.7a3.5 3.5 0 0 0 7 0C20 7.3 16.5 3 16.5 3Z" fill={color} />
      <Path d="M8 13C8 13 5 16.7 5 18.7a3 3 0 0 0 6 0C11 16.7 8 13 8 13Z" fill={color} opacity={0.9} />
      <Path d="M16 13C16 13 13 16.7 13 18.7a3 3 0 0 0 6 0C19 16.7 16 13 16 13Z" fill={color} opacity={0.9} />
    </Svg>
  );
}

/**
 * Test strip icon (negative = 1 line, faint = 1 solid + 1 light, positive = 2 solid lines)
 */
export function TestStripIcon({
  result,
  color = "#EC4899",
  size = 20,
}: {
  result: "negative" | "faint" | "positive";
  color?: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="3"
        y="8"
        width="18"
        height="8"
        rx="2.5"
        stroke={color}
        strokeWidth="1.8"
      />
      {/* Control line */}
      <Line x1="15.5" y1="9.5" x2="15.5" y2="14.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
      {/* Test line */}
      {result === "positive" && (
        <Line x1="10.5" y1="9.5" x2="10.5" y2="14.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
      )}
      {result === "faint" && (
        <Line
          x1="10.5"
          y1="9.5"
          x2="10.5"
          y2="14.5"
          stroke={color}
          strokeWidth="1.6"
          strokeDasharray="1.5 1.5"
          opacity={0.6}
          strokeLinecap="round"
        />
      )}
    </Svg>
  );
}

/**
 * Cervical mucus visual icon (5 distinct clean vector graphics)
 */
export function MucusIcon({
  type,
  size = 18,
}: {
  type: CervicalMucusType;
  size?: number;
}) {
  if (type === "dry") {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="8" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
        <Path d="M8 9l3 3-2 4M16 8l-3 4 2 4" stroke="#B45309" strokeWidth="1.5" strokeLinecap="round" />
      </Svg>
    );
  }
  if (type === "sticky") {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="9" cy="10" r="3.5" fill="#A7F3D0" stroke="#059669" strokeWidth="1.5" />
        <Circle cx="15" cy="14.5" r="3" fill="#A7F3D0" stroke="#059669" strokeWidth="1.5" />
        <Line x1="11.5" y1="12" x2="13" y2="13" stroke="#059669" strokeWidth="2" />
      </Svg>
    );
  }
  if (type === "creamy") {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12 4.5C12 4.5 6.5 11.2 6.5 14.8a5.5 5.5 0 0 0 11 0C17.5 11.2 12 4.5 12 4.5Z"
          fill="#FCE7F3"
          stroke="#EC4899"
          strokeWidth="1.6"
        />
        <Path d="M9.5 15.5c.8 1.2 2.2 1.8 3.5 1.5" stroke="#EC4899" strokeWidth="1.5" strokeLinecap="round" />
      </Svg>
    );
  }
  if (type === "watery") {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M4 9.5c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 4 0" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
        <Path d="M4 14.5c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 4 0" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
      </Svg>
    );
  }
  // egg_white
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 4c4.5 0 8 3 7.5 7.5-.4 4-3.5 8.5-7.5 8.5s-7.5-3.2-7.5-7.5C4.5 7.5 7.5 4 12 4Z"
        fill="#FEF9C3"
        stroke="#EAB308"
        strokeWidth="1.5"
      />
      <Circle cx="12" cy="12" r="3.2" fill="#F59E0B" />
    </Svg>
  );
}

/**
 * Luminous Full Moon with soft halo for estimated Ovulation peak day
 */
export function FullMoonIcon({
  color = "#4F46E5",
  size = 14,
}: {
  color?: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" fill={color} opacity={0.22} />
      <Circle cx="12" cy="12" r="6.5" fill={color} />
      <Circle cx="10" cy="10" r="1.6" fill="#ffffff" opacity={0.45} />
    </Svg>
  );
}

/**
 * Lightweight SVG progress ring for Today's "Cycle Day" card
 */
export function CycleProgressRing({
  day,
  totalDays,
  accentColor,
  periodFill,
  isDark,
  size = 62,
}: {
  day: number;
  totalDays: number;
  accentColor: string;
  periodFill: string;
  isDark: boolean;
  size?: number;
}) {
  const stroke = 5.5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const progress = Math.max(0.04, Math.min(1, day / Math.max(1, totalDays)));
  const dashOffset = c * (1 - progress);
  const trackColor = isDark ? "#27272a" : "#e4e4e7";
  const arcColor = day <= 5 ? periodFill : accentColor;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={trackColor}
        strokeWidth={stroke}
        fill="none"
      />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={arcColor}
        strokeWidth={stroke}
        fill="none"
        strokeDasharray={`${c} ${c}`}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
        rotation="-90"
        origin={`${size / 2}, ${size / 2}`}
      />
    </Svg>
  );
}

/**
 * Pastel circular icon badge for any symptom ID
 */
export function SymptomIconBadge({
  symptomId,
  group,
  isDark,
  size = 15,
}: {
  symptomId: string;
  group: SymptomGroup;
  isDark: boolean;
  size?: number;
}) {
  const palette: Record<SymptomGroup, { bg: string; fg: string }> = {
    pain: {
      bg: isDark ? "rgba(244,63,94,0.2)" : "#FFE4E6",
      fg: isDark ? "#FDA4AF" : "#E11D48",
    },
    mood: {
      bg: isDark ? "rgba(139,92,246,0.22)" : "#EDE9FE",
      fg: isDark ? "#C4B5FD" : "#7C3AED",
    },
    energy: {
      bg: isDark ? "rgba(16,185,129,0.2)" : "#D1FAE5",
      fg: isDark ? "#6EE7B7" : "#059669",
    },
    body: {
      bg: isDark ? "rgba(245,158,11,0.2)" : "#FEF3C7",
      fg: isDark ? "#FCD34D" : "#D97706",
    },
  };

  const { bg, fg } = palette[group];

  const renderIcon = () => {
    switch (symptomId) {
      case "cramps":
      case "ovulation_pain":
        return <Zap size={size} color={fg} />;
      case "headache":
      case "migraine":
        return <AlertCircle size={size} color={fg} />;
      case "backache":
      case "lower_back":
        return <Activity size={size} color={fg} />;
      case "tender_breasts":
        return <Heart size={size} color={fg} />;
      case "calm":
        return <Sun size={size} color={fg} />;
      case "happy":
        return <Smile size={size} color={fg} />;
      case "anxious":
      case "stressed":
        return <CloudRain size={size} color={fg} />;
      case "irritable":
        return <Flame size={size} color={fg} />;
      case "sensitive":
        return <HeartHandshake size={size} color={fg} />;
      case "mood_swings":
        return <Meh size={size} color={fg} />;
      case "high_energy":
        return <BatteryFull size={size} color={fg} />;
      case "medium_energy":
        return <BatteryMedium size={size} color={fg} />;
      case "low_energy":
      case "fatigue":
        return <BatteryLow size={size} color={fg} />;
      case "insomnia":
        return <Moon size={size} color={fg} />;
      case "good_sleep":
        return <BedDouble size={size} color={fg} />;
      case "bloating":
      case "constipation":
        return <Waves size={size} color={fg} />;
      case "acne":
        return <Sparkles size={size} color={fg} />;
      case "nausea":
        return <Frown size={size} color={fg} />;
      case "cravings":
        return <ShieldCheck size={size} color={fg} />;
      default:
        return <Sparkles size={size} color={fg} />;
    }
  };

  return (
    <View
      className="w-6 h-6 rounded-full items-center justify-center me-1.5"
      style={{ backgroundColor: bg }}
    >
      {renderIcon()}
    </View>
  );
}

