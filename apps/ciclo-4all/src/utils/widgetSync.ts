import { NativeModules, Platform } from "react-native";
import type { CycleStats } from "./cycleMath";
import type { CycleSettings } from "../store/useCycleStore";

export interface CycleWidgetPayload {
  header: string;
  dayLabel: string;
  subLabel: string;
}

/**
 * Builds a 100% discreet home-screen widget payload.
 * Never exposes explicit reproductive/menstrual words ("period", "fertile", "ovulation").
 */
export function buildCycleWidgetPayload(params: {
  stats: CycleStats;
  settings: CycleSettings;
  t: (key: string, opts?: Record<string, unknown>) => string;
}): CycleWidgetPayload {
  const { stats, settings, t } = params;
  const header = `☾ ${t("ciclo_widget_header")}`;

  if (settings.pregnancyMode) {
    return {
      header,
      dayLabel: "☾",
      subLabel: "•",
    };
  }

  if (stats.currentCycleDay == null) {
    return {
      header,
      dayLabel: "--",
      subLabel: t("ciclo_widget_empty_sub"),
    };
  }

  const dayLabel = `D${stats.currentCycleDay}`;

  // If biometric lock is active, keep countdown completely neutral
  if (settings.biometricLock) {
    return {
      header,
      dayLabel,
      subLabel: "•",
    };
  }

  let subLabel = "•";
  if (stats.isOnPeriodToday) {
    subLabel = `• ${stats.currentCycleDay}`;
  } else if (stats.daysUntilNextMin != null) {
    if (stats.daysUntilNextMin > 0) {
      subLabel = `-${stats.daysUntilNextMin}d`;
    } else if (stats.daysUntilNextMin === 0) {
      subLabel = "0d";
    } else {
      subLabel = `+${Math.abs(stats.daysUntilNextMin)}d`;
    }
  }

  return {
    header,
    dayLabel,
    subLabel,
  };
}

export function syncCycleWidget(payload: CycleWidgetPayload): void {
  if (Platform.OS !== "android") return;
  try {
    NativeModules.CicloWidget4All?.updateWidgetData?.(JSON.stringify(payload));
  } catch {
    // Non-fatal
  }
}
