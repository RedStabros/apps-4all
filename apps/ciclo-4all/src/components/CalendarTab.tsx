import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight, Droplets } from "lucide-react-native";
import {
  CycleStats,
  DayLog,
  FlowLevel,
  SYMPTOM_CATALOG,
  SymptomGroup,
  toDateKey,
  todayKey,
  isRealPeriodFlow,
  addDays,
} from "../utils/cycleMath";

interface CalendarTabProps {
  dayLogs: Record<string, DayLog>;
  stats: CycleStats;
  showFertileWindow: boolean;
  hiddenSymptomGroups: SymptomGroup[];
  accentColor: string;
  onSetFlow: (date: string, flow: FlowLevel) => void;
  onToggleSymptom: (date: string, sym: string) => void;
  onSetNote: (date: string, note: string) => void;
}

const FLOW_OPTIONS: FlowLevel[] = [
  "none",
  "spotting",
  "light",
  "medium",
  "heavy",
  "very_heavy",
];

export function CalendarTab({
  dayLogs,
  stats,
  showFertileWindow,
  hiddenSymptomGroups,
  accentColor,
  onSetFlow,
  onToggleSymptom,
  onSetNote,
}: CalendarTabProps) {
  const { t } = useTranslation();
  const today = todayKey();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0..11
  const [selectedDate, setSelectedDate] = useState(today);

  const predictedDates = useMemo(() => {
    const set = new Set<string>();
    if (!stats.nextPeriodMinDate) return set;
    const end = stats.nextPeriodMaxDate || stats.nextPeriodMinDate;
    let cur = stats.nextPeriodMinDate;
    // Mark predicted window + average period length
    const limit = addDays(end, Math.max(0, stats.avgPeriodLength - 1));
    let guard = 0;
    while (cur <= limit && guard < 20) {
      set.add(cur);
      cur = addDays(cur, 1);
      guard++;
    }
    return set;
  }, [stats]);

  const fertileDates = useMemo(() => {
    const set = new Set<string>();
    if (!showFertileWindow || !stats.fertileStartDate || !stats.fertileEndDate) {
      return set;
    }
    let cur = stats.fertileStartDate;
    let guard = 0;
    while (cur <= stats.fertileEndDate && guard < 10) {
      set.add(cur);
      cur = addDays(cur, 1);
      guard++;
    }
    return set;
  }, [showFertileWindow, stats]);

  const calendarCells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startWeekday = first.getDay(); // 0 Sun..6 Sat
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(toDateKey(new Date(viewYear, viewMonth, d)));
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const selectedLog: DayLog = dayLogs[selectedDate] || {
    date: selectedDate,
    flow: "none",
    symptoms: [],
    note: "",
  };

  const monthLabel = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
  const visibleGroups = (
    Object.keys(SYMPTOM_CATALOG) as SymptomGroup[]
  ).filter((g) => !hiddenSymptomGroups.includes(g));

  return (
    <ScrollView
      className="flex-1 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: 56 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Month card */}
      <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <TouchableOpacity
            onPress={() => shiftMonth(-1)}
            className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
          >
            <ChevronLeft size={18} color="#71717a" />
          </TouchableOpacity>
          <Text className="text-sm font-black text-zinc-900 dark:text-white">
            {monthLabel}
          </Text>
          <TouchableOpacity
            onPress={() => shiftMonth(1)}
            className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
          >
            <ChevronRight size={18} color="#71717a" />
          </TouchableOpacity>
        </View>

        <View className="flex-row flex-wrap">
          {calendarCells.map((key, idx) => {
            if (!key) {
              return <View key={`empty_${idx}`} style={{ width: "14.28%" }} className="h-11" />;
            }
            const log = dayLogs[key];
            const isPeriod = isRealPeriodFlow(log?.flow);
            const isSpotting = log?.flow === "spotting";
            const isPredicted = !isPeriod && predictedDates.has(key);
            const isFertile = !isPeriod && fertileDates.has(key);
            const isSelected = key === selectedDate;
            const isToday = key === today;
            const dayNum = Number(key.slice(8, 10));

            return (
              <TouchableOpacity
                key={key}
                onPress={() => setSelectedDate(key)}
                style={{ width: "14.28%" }}
                className="h-11 items-center justify-center"
              >
                <View
                  className={`w-9 h-9 rounded-full items-center justify-center ${
                    isPeriod
                      ? "bg-teal-600 dark:bg-teal-500"
                      : isPredicted
                        ? "bg-teal-50 dark:bg-teal-950/60 border border-dashed border-teal-500"
                        : isSelected
                          ? "bg-zinc-200 dark:bg-zinc-700"
                          : ""
                  }`}
                  style={
                    isSelected
                      ? { borderWidth: 2, borderColor: accentColor }
                      : isToday
                        ? { borderWidth: 1, borderColor: "#71717a" }
                        : undefined
                  }
                >
                  <Text
                    className={`text-xs font-bold ${
                      isPeriod
                        ? "text-white"
                        : "text-zinc-900 dark:text-zinc-100"
                    }`}
                  >
                    {dayNum}
                  </Text>
                </View>
                <View className="flex-row gap-0.5 h-1.5 mt-0.5">
                  {isSpotting && (
                    <View className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  )}
                  {isFertile && (
                    <View className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  )}
                  {(log?.symptoms?.length || 0) > 0 && (
                    <View className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Legend */}
        <View className="flex-row flex-wrap gap-3 mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
          <View className="flex-row items-center">
            <View className="w-2.5 h-2.5 rounded-full bg-teal-600 me-1.5" />
            <Text className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {t("ciclo_legend_period")}
            </Text>
          </View>
          <View className="flex-row items-center">
            <View className="w-2.5 h-2.5 rounded-full bg-teal-400 me-1.5" />
            <Text className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {t("ciclo_flow_spotting")}
            </Text>
          </View>
          <View className="flex-row items-center">
            <View className="w-2.5 h-2.5 rounded-full border border-dashed border-teal-500 me-1.5" />
            <Text className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {t("ciclo_legend_estimated")}
            </Text>
          </View>
          {showFertileWindow && (
            <View className="flex-row items-center">
              <View className="w-2.5 h-2.5 rounded-full bg-amber-400 me-1.5" />
              <Text className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {t("ciclo_legend_fertile")}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Retroactive day editor */}
      <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 gap-3">
        <View className="flex-row items-center">
          <Droplets size={16} color={accentColor} />
          <Text className="text-sm font-black text-zinc-900 dark:text-white ms-2 text-start">
            {t("ciclo_edit_day")}: {selectedDate}
          </Text>
        </View>

        <View className="flex-row flex-wrap gap-1.5">
          {FLOW_OPTIONS.map((f) => {
            const active = selectedLog.flow === f;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => onSetFlow(selectedDate, f)}
                className={`px-3 py-1.5 rounded-xl border ${
                  active
                    ? "bg-teal-700 dark:bg-teal-500 border-teal-700 dark:border-teal-500"
                    : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    active ? "text-white" : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {t(`ciclo_flow_${f}`)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {visibleGroups.map((group) => (
          <View key={group}>
            <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5 text-start">
              {t(`ciclo_grp_${group}`)}
            </Text>
            <View className="flex-row flex-wrap gap-1.5">
              {SYMPTOM_CATALOG[group].map((sym) => {
                const active = selectedLog.symptoms.includes(sym);
                return (
                  <TouchableOpacity
                    key={sym}
                    onPress={() => onToggleSymptom(selectedDate, sym)}
                    className={`px-2.5 py-1.5 rounded-full border ${
                      active
                        ? "bg-teal-50 dark:bg-teal-950/60 border-teal-600 dark:border-teal-400"
                        : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        active
                          ? "text-teal-800 dark:text-teal-300"
                          : "text-zinc-600 dark:text-zinc-300"
                      }`}
                    >
                      {t(`ciclo_sym_${sym}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}

        <TextInput
          value={selectedLog.note}
          onChangeText={(v) => onSetNote(selectedDate, v)}
          placeholder={t("ciclo_note_placeholder")}
          placeholderTextColor="#a1a1aa"
          className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
        />
      </View>
    </ScrollView>
  );
}

