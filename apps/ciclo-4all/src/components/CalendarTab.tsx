import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  useColorScheme,
} from "react-native";
import { useTranslation } from "react-i18next";
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  Moon,
  Heart,
  Pencil,
  Plus,
} from "lucide-react-native";
import { FlowDropIcon, FullMoonIcon, SymptomIconBadge } from "./CycleIcons";
import type { ResolvedCycleTheme } from "../utils/themeTokens";
import {
  CycleStats,
  DayLog,
  FlowLevel,
  SYMPTOM_CATALOG,
  SymptomGroup,
  toDateKey,
  todayKey,
  isRealPeriodFlow,
  buildCycleDayMap,
} from "../utils/cycleMath";

interface CalendarTabProps {
  dayLogs: Record<string, DayLog>;
  stats: CycleStats;
  showFertileWindow: boolean;
  lutealPhaseLength: number;
  weekStartsOnMonday: boolean;
  pregnancyMode: boolean;
  pregnancyDueDate: string | null;
  hiddenSymptomGroups: SymptomGroup[];
  theme: ResolvedCycleTheme;
  onSetFlow: (date: string, flow: FlowLevel) => void;
  onToggleSymptom: (date: string, sym: string) => void;
  onSetNote: (date: string, note: string) => void;
  onOpenAudit: () => void;
  onOpenDailyLog: (date: string) => void;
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
  lutealPhaseLength,
  weekStartsOnMonday,
  pregnancyMode,
  pregnancyDueDate,
  hiddenSymptomGroups,
  theme,
  onSetFlow,
  onToggleSymptom,
  onSetNote,
  onOpenAudit,
  onOpenDailyLog,
}: CalendarTabProps) {
  const { t } = useTranslation();
  const isDark = theme.isDarkSurface;
  const accentColor = theme.accent;
  const accentSoft = theme.accentSoft;
  const periodFill = theme.periodFill;
  const periodSoft = theme.periodSoft;
  const periodText = theme.periodText;
  const today = todayKey();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0..11
  const [selectedDate, setSelectedDate] = useState(today);

  const cycleDayMap = useMemo(
    () => buildCycleDayMap(stats, lutealPhaseLength, 7),
    [stats, lutealPhaseLength]
  );

  const calendarCells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const rawStart = first.getDay(); // 0 Sun..6 Sat
    const startWeekday = weekStartsOnMonday ? (rawStart + 6) % 7 : rawStart;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(toDateKey(new Date(viewYear, viewMonth, d)));
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth, weekStartsOnMonday]);

  const weekdayLabels = weekStartsOnMonday
    ? [
      t("ciclo_wd_mon"),
      t("ciclo_wd_tue"),
      t("ciclo_wd_wed"),
      t("ciclo_wd_thu"),
      t("ciclo_wd_fri"),
      t("ciclo_wd_sat"),
      t("ciclo_wd_sun"),
    ]
    : [
      t("ciclo_wd_sun"),
      t("ciclo_wd_mon"),
      t("ciclo_wd_tue"),
      t("ciclo_wd_wed"),
      t("ciclo_wd_thu"),
      t("ciclo_wd_fri"),
      t("ciclo_wd_sat"),
    ];

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const jumpToToday = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDate(today);
  };

  const selectedLog: DayLog = dayLogs[selectedDate] || {
    date: selectedDate,
    flow: "none",
    symptoms: [],
    note: "",
  };
  const selectedProj = cycleDayMap[selectedDate];

  const monthLabel = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
  const visibleGroups = (
    Object.keys(SYMPTOM_CATALOG) as SymptomGroup[]
  ).filter((g) => !hiddenSymptomGroups.includes(g));

  const fertileBg = isDark ? "rgba(56, 189, 248, 0.16)" : "#E0F2FE";
  const ovulationBg = isDark ? "rgba(99, 102, 241, 0.25)" : "#E0E7FF";

  return (
    <ScrollView
      className="flex-1 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: 56 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Month card */}
      <View
        className="rounded-2xl p-3.5 border mb-4"
        style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
      >
        <View className="flex-row items-center justify-between mb-3">
          <TouchableOpacity
            onPress={() => shiftMonth(-1)}
            className="w-9 h-9 rounded-xl items-center justify-center"
            style={{ backgroundColor: theme.subtleBg }}
          >
            <ChevronLeft size={18} color={theme.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity onPress={jumpToToday} className="px-3 py-1 rounded-lg">
            <Text
              className="text-sm font-black"
              style={{ color: theme.textPrimary }}
            >
              {monthLabel}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => shiftMonth(1)}
            className="w-9 h-9 rounded-xl items-center justify-center"
            style={{ backgroundColor: theme.subtleBg }}
          >
            <ChevronRight size={18} color={theme.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Weekday headers */}
        <View className="flex-row mb-1.5">
          {weekdayLabels.map((lbl, i) => (
            <View key={`cal_wd_${i}`} style={{ width: "14.28%" }} className="items-center">
              <Text className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                {lbl}
              </Text>
            </View>
          ))}
        </View>

        {/* Calendar grid with dual numbers (month day + cycle day) */}
        <View className="flex-row flex-wrap">
          {calendarCells.map((key, idx) => {
            if (!key) {
              return (
                <View
                  key={`empty_${idx}`}
                  style={{ width: "14.28%" }}
                  className="h-12"
                />
              );
            }
            const log = dayLogs[key];
            const proj = pregnancyMode ? undefined : cycleDayMap[key];
            const isDueDate = pregnancyMode && key === pregnancyDueDate;
            const isPeriod = isRealPeriodFlow(log?.flow);
            const isSpotting = log?.flow === "spotting";
            const isPredicted = !pregnancyMode && !isPeriod && Boolean(proj?.isPredictedPeriod);
            const isFertile =
              !pregnancyMode && showFertileWindow && !isPeriod && !isPredicted && Boolean(proj?.isFertile);
            const isOvulation =
              !pregnancyMode && showFertileWindow && !isPeriod && Boolean(proj?.isOvulation);
            const isSelected = key === selectedDate;
            const isToday = key === today;
            const dayNum = Number(key.slice(8, 10));

            let cellBg: string | undefined;
            if (isDueDate) cellBg = accentSoft;
            else if (isPeriod) cellBg = periodFill;
            else if (isPredicted) cellBg = periodSoft;
            else if (isOvulation) cellBg = ovulationBg;
            else if (isFertile) cellBg = fertileBg;

            return (
              <TouchableOpacity
                key={key}
                onPress={() => setSelectedDate(key)}
                style={{ width: "14.28%" }}
                className="h-12 p-0.5"
              >
                <View
                  className="flex-1 rounded-xl px-1 py-0.5 justify-between"
                  style={{
                    backgroundColor: cellBg,
                    borderWidth: isSelected ? 2 : isToday ? 1.5 : 0.5,
                    borderColor: isSelected
                      ? accentColor
                      : isToday
                        ? "#71717a"
                        : isDark
                          ? "#27272a"
                          : "#f4f4f5",
                  }}
                >
                  {/* Top row: fertile/ovulation/due-date marker + cycle day number */}
                  <View className="flex-row items-center justify-between">
                    <View className="w-3 h-3 items-center justify-center">
                      {isDueDate ? (
                        <Heart size={10} color={periodFill} fill={periodFill} />
                      ) : isOvulation ? (
                        <FullMoonIcon size={12} color={isDark ? "#a5b4fc" : "#4F46E5"} />
                      ) : isFertile ? (
                        <Moon size={10} color={isDark ? "#38bdf8" : "#0284C7"} />
                      ) : isSpotting ? (
                        <View
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: periodFill }}
                        />
                      ) : null}
                    </View>
                    {proj?.cycleDay ? (
                      <Text
                        className="text-[9px] font-bold"
                        style={{
                          color: isPeriod
                            ? "rgba(255,255,255,0.85)"
                            : isPredicted
                              ? periodText
                              : isDark
                                ? "#71717a"
                                : "#a1a1aa",
                        }}
                      >
                        {proj.cycleDay}
                      </Text>
                    ) : null}
                  </View>

                  {/* Bottom row: month day number + symptom dot */}
                  <View className="flex-row items-end justify-between">
                    <Text
                      className="text-xs font-black"
                      style={{
                        color: isPeriod
                          ? "#ffffff"
                          : isPredicted
                            ? periodText
                            : isDark
                              ? "#f4f4f5"
                              : "#18181b",
                      }}
                    >
                      {dayNum}
                    </Text>
                    {(log?.symptoms?.length || 0) > 0 || (log?.note?.trim().length || 0) > 0 ? (
                      <View
                        className="w-1.5 h-1.5 rounded-full mb-0.5"
                        style={{
                          backgroundColor: isPeriod ? "#ffffff" : accentColor,
                        }}
                      />
                    ) : null}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Legend */}
        <View className="flex-row flex-wrap gap-3 mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
          <View className="flex-row items-center">
            <View
              className="w-2.5 h-2.5 rounded-full me-1.5"
              style={{ backgroundColor: periodFill }}
            />
            <Text className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {t("ciclo_legend_period")}
            </Text>
          </View>
          <View className="flex-row items-center">
            <View
              className="w-2.5 h-2.5 rounded-full me-1.5 border"
              style={{ backgroundColor: periodSoft, borderColor: periodText }}
            />
            <Text className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {t("ciclo_legend_estimated")}
            </Text>
          </View>
          {showFertileWindow && (
            <>
              <View className="flex-row items-center">
                <Moon size={11} color={isDark ? "#38bdf8" : "#0284C7"} />
                <Text className="text-[11px] text-zinc-500 dark:text-zinc-400 ms-1">
                  {t("ciclo_legend_fertile")}
                </Text>
              </View>
              <View className="flex-row items-center">
                <FullMoonIcon size={12} color={isDark ? "#a5b4fc" : "#4F46E5"} />
                <Text className="text-[11px] text-zinc-500 dark:text-zinc-400 ms-1">
                  {t("ciclo_legend_ovulation")}
                </Text>
              </View>
            </>
          )}
        </View>
      </View>

      {/* Selected Day Summary + Phase Explanation + Fast "Cambiar" Audit Button */}
      <View
        className="rounded-2xl p-4 border mb-4"
        style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-1 me-3">
            <Text
              className="text-sm font-black text-start"
              style={{ color: theme.textPrimary }}
            >
              {selectedDate}
            </Text>
            <Text
              className="text-xs mt-0.5 text-start"
              style={{ color: theme.textMuted }}
            >
              {selectedProj?.cycleDay
                ? selectedDate > today
                  ? t("ciclo_day_predicted", { day: selectedProj.cycleDay })
                  : t("ciclo_day_number", { day: selectedProj.cycleDay })
                : t("ciclo_no_data_yet")}
            </Text>
          </View>

          <TouchableOpacity
            onPress={onOpenAudit}
            className="flex-row items-center px-3.5 py-2 rounded-full"
            style={{ backgroundColor: accentSoft }}
          >
            <Droplets size={14} color={periodFill} />
            <Pencil size={12} color={accentColor} style={{ marginLeft: 3 }} />
            <Text
              className="text-xs font-black ms-1.5"
              style={{ color: accentColor }}
            >
              {t("ciclo_btn_change_period")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Explicit phase explanation pill so user always knows what the marker means */}
        {(() => {
          if (pregnancyMode && selectedDate === pregnancyDueDate) {
            return (
              <View
                className="mt-2.5 flex-row items-center px-3 py-1.5 rounded-xl border"
                style={{ backgroundColor: accentSoft, borderColor: accentColor }}
              >
                <Heart size={14} color={periodFill} fill={periodFill} />
                <Text
                  className="text-xs font-bold ms-2 flex-1 text-start"
                  style={{ color: accentColor }}
                >
                  {t("ciclo_preg_due_date", { date: selectedDate })}
                </Text>
              </View>
            );
          }
          const selPeriod = isRealPeriodFlow(selectedLog.flow);
          const selPred = !pregnancyMode && !selPeriod && Boolean(selectedProj?.isPredictedPeriod);
          const selOv =
            !pregnancyMode && showFertileWindow && !selPeriod && Boolean(selectedProj?.isOvulation);
          const selFert =
            !pregnancyMode && showFertileWindow && !selPeriod && !selPred && !selOv && Boolean(selectedProj?.isFertile);

          if (selOv) {
            return (
              <View className="mt-2.5 flex-row items-center px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800">
                <FullMoonIcon size={15} color={isDark ? "#a5b4fc" : "#4F46E5"} />
                <Text className="text-xs font-bold text-indigo-700 dark:text-indigo-300 ms-2 flex-1 text-start">
                  {t("ciclo_phase_ovulation_peak")}
                </Text>
              </View>
            );
          }
          if (selFert) {
            return (
              <View className="mt-2.5 flex-row items-center px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800">
                <Moon size={14} color={isDark ? "#38bdf8" : "#0284C7"} />
                <Text className="text-xs font-bold text-sky-700 dark:text-sky-300 ms-2 flex-1 text-start">
                  {t("ciclo_phase_fertile_window")}
                </Text>
              </View>
            );
          }
          if (selPeriod) {
            return (
              <View
                className="mt-2.5 flex-row items-center px-3 py-1.5 rounded-xl"
                style={{ backgroundColor: periodSoft }}
              >
                <Droplets size={14} color={periodFill} />
                <Text
                  className="text-xs font-bold ms-2 flex-1 text-start"
                  style={{ color: periodText }}
                >
                  {t("ciclo_phase_period_logged")}
                </Text>
              </View>
            );
          }
          if (selPred) {
            return (
              <View
                className="mt-2.5 flex-row items-center px-3 py-1.5 rounded-xl"
                style={{ backgroundColor: periodSoft }}
              >
                <Droplets size={14} color={periodText} />
                <Text
                  className="text-xs font-bold ms-2 flex-1 text-start"
                  style={{ color: periodText }}
                >
                  {t("ciclo_phase_period_predicted")}
                </Text>
              </View>
            );
          }
          return null;
        })()}
      </View>

      {/* Retroactive day editor */}
      <View
        className="rounded-2xl p-4 border gap-3"
        style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Droplets size={16} color={accentColor} />
            <Text
              className="text-sm font-black ms-2 text-start"
              style={{ color: theme.textPrimary }}
            >
              {t("ciclo_edit_day")}: {selectedDate}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => onOpenDailyLog(selectedDate)}
            className="flex-row items-center px-2.5 py-1 rounded-full"
            style={{ backgroundColor: accentSoft }}
          >
            <Plus size={13} color={accentColor} />
            <Text
              className="text-[11px] font-bold ms-1"
              style={{ color: accentColor }}
            >
              {t("ciclo_more_details")}
            </Text>
          </TouchableOpacity>
        </View>

        <View className="flex-row flex-wrap gap-1.5">
          {FLOW_OPTIONS.map((f) => {
            const active = selectedLog.flow === f;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => onSetFlow(selectedDate, f)}
                className="flex-row items-center px-3 py-1.5 rounded-xl border"
                style={
                  active
                    ? { backgroundColor: accentColor, borderColor: accentColor }
                    : {
                      backgroundColor: isDark ? "#27272a" : "#fafafa",
                      borderColor: isDark ? "#3f3f46" : "#e4e4e7",
                    }
                }
              >
                <FlowDropIcon
                  flow={f}
                  color={active ? "#ffffff" : periodFill}
                  size={14}
                />
                <Text
                  className={`text-xs font-bold ms-1.5 ${active ? "text-white" : "text-zinc-700 dark:text-zinc-300"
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
                    className="flex-row items-center ps-1.5 pe-2.5 py-1.5 rounded-full border"
                    style={
                      active
                        ? {
                          backgroundColor: accentSoft,
                          borderColor: accentColor,
                        }
                        : {
                          backgroundColor: isDark ? "#27272a" : "#fafafa",
                          borderColor: isDark ? "#3f3f46" : "#e4e4e7",
                        }
                    }
                  >
                    <SymptomIconBadge
                      symptomId={sym}
                      group={group}
                      isDark={isDark}
                      size={13}
                    />
                    <Text
                      className="text-xs font-semibold"
                      style={{
                        color: active
                          ? accentColor
                          : isDark
                            ? "#d4d4d8"
                            : "#52525b",
                      }}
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
