import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Check, Droplets, ChevronUp, ChevronDown } from "lucide-react-native";
import {
  DayLog,
  ProjectedDayInfo,
  isRealPeriodFlow,
  toDateKey,
  todayKey,
  diffDays,
} from "../utils/cycleMath";
import type { ResolvedCycleTheme } from "../utils/themeTokens";

interface PeriodAuditModalProps {
  visible: boolean;
  dayLogs: Record<string, DayLog>;
  cycleDayMap: Record<string, ProjectedDayInfo>;
  weekStartsOnMonday: boolean;
  theme: ResolvedCycleTheme;
  onSave: (datesToAdd: string[], datesToRemove: string[]) => void;
  onClose: () => void;
}

export function PeriodAuditModal({
  visible,
  dayLogs,
  cycleDayMap,
  weekStartsOnMonday,
  theme,
  onSave,
  onClose,
}: PeriodAuditModalProps) {
  const { t } = useTranslation();
  const accentColor = theme.accent;
  const periodFill = theme.periodFill;
  const periodSoft = theme.periodSoft;
  const today = todayKey();
  const now = new Date();

  const [pastMonths, setPastMonths] = useState(3);
  const [futureMonths, setFutureMonths] = useState(2);

  const initialPeriodSet = useMemo(() => {
    const s = new Set<string>();
    for (const log of Object.values(dayLogs)) {
      if (isRealPeriodFlow(log.flow)) s.add(log.date);
    }
    return s;
  }, [dayLogs]);

  const [selectedSet, setSelectedSet] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (visible) {
      setSelectedSet(new Set(initialPeriodSet));
      setPastMonths(3);
      setFutureMonths(2);
    }
  }, [visible, initialPeriodSet]);

  // Compute day-of-period sequence number (1, 2, 3...) for each selected date
  const periodDayNumbers = useMemo(() => {
    const sorted = [...selectedSet].sort();
    const map: Record<string, number> = {};
    let counter = 0;
    let prev: string | null = null;
    for (const d of sorted) {
      if (prev && diffDays(prev, d) <= 2) {
        counter += diffDays(prev, d);
      } else {
        counter = 1;
      }
      map[d] = counter;
      prev = d;
    }
    return map;
  }, [selectedSet]);

  // Dynamic range: expandable both into the past and into the future
  const monthsToShow = useMemo(() => {
    const list: { year: number; month: number; label: string; cells: (string | null)[] }[] = [];
    for (let offset = -pastMonths; offset <= futureMonths; offset++) {
      const ref = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      const y = ref.getFullYear();
      const m = ref.getMonth();
      const rawStart = ref.getDay(); // 0=Sun..6=Sat
      const startWeekday = weekStartsOnMonday ? (rawStart + 6) % 7 : rawStart;
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      const cells: (string | null)[] = [];
      for (let i = 0; i < startWeekday; i++) cells.push(null);
      for (let d = 1; d <= daysInMonth; d++) {
        cells.push(toDateKey(new Date(y, m, d)));
      }
      while (cells.length % 7 !== 0) cells.push(null);
      list.push({
        year: y,
        month: m,
        label: `${y}-${String(m + 1).padStart(2, "0")}`,
        cells,
      });
    }
    return list;
  }, [weekStartsOnMonday, pastMonths, futureMonths, now.getFullYear(), now.getMonth()]);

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

  const toggleDate = (date: string) => {
    setSelectedSet((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  };

  const handleSave = () => {
    const toAdd: string[] = [];
    const toRemove: string[] = [];
    for (const d of selectedSet) {
      if (!initialPeriodSet.has(d)) toAdd.push(d);
    }
    for (const d of initialPeriodSet) {
      if (!selectedSet.has(d)) toRemove.push(d);
    }
    onSave(toAdd, toRemove);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1"
        style={{ backgroundColor: theme.pageBg }}
      >
        {/* Header */}
        <View
          className="px-4 pt-3 pb-3 border-b"
          style={{
            backgroundColor: theme.surfaceBg,
            borderBottomColor: theme.border,
          }}
        >
          <View className="flex-row items-center justify-between mb-2">
            <TouchableOpacity
              onPress={onClose}
              className="w-9 h-9 rounded-xl items-center justify-center"
              style={{ backgroundColor: theme.subtleBg }}
            >
              <ArrowLeft size={18} color={theme.textMuted} />
            </TouchableOpacity>
            <View className="flex-row items-center">
              <Droplets size={16} color={periodFill} />
              <Text
                className="text-sm font-black ms-2"
                style={{ color: theme.textPrimary }}
              >
                {t("ciclo_audit_title")}
              </Text>
            </View>
            <View className="w-9 h-9" />
          </View>

          <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-center mb-2">
            {t("ciclo_audit_hint")}
          </Text>

          {/* Weekday row */}
          <View className="flex-row">
            {weekdayLabels.map((lbl, i) => (
              <View key={`wd_${i}`} style={{ width: "14.28%" }} className="items-center py-1">
                <Text className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
                  {lbl}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Scrollable multi-month grid */}
        <ScrollView
          className="flex-1 px-3 pt-3"
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          {/* Load earlier months button */}
          <TouchableOpacity
            onPress={() => setPastMonths((p) => p + 3)}
            className="flex-row items-center justify-center py-2.5 mb-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
          >
            <ChevronUp size={15} color={accentColor} />
            <Text
              className="text-xs font-bold ms-1.5"
              style={{ color: accentColor }}
            >
              {t("ciclo_audit_load_past")}
            </Text>
          </TouchableOpacity>

          {monthsToShow.map((m) => (
            <View
              key={m.label}
              className="rounded-2xl p-3 mb-3 border"
              style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
            >
              <Text
                className="text-xs font-black text-center mb-3"
                style={{ color: theme.textPrimary }}
              >
                {m.label}
              </Text>

              <View className="flex-row flex-wrap">
                {m.cells.map((key, idx) => {
                  if (!key) {
                    return (
                      <View
                        key={`aud_e_${m.label}_${idx}`}
                        style={{ width: "14.28%" }}
                        className="h-14"
                      />
                    );
                  }
                  const checked = selectedSet.has(key);
                  const isPredicted = !checked && Boolean(cycleDayMap[key]?.isPredictedPeriod);
                  const isToday = key === today;
                  const dayNum = Number(key.slice(8, 10));
                  const seqNum = periodDayNumbers[key];

                  return (
                    <TouchableOpacity
                      key={key}
                      onPress={() => toggleDate(key)}
                      style={{ width: "14.28%" }}
                      className="h-14 items-center justify-center"
                    >
                      <Text
                        className={`text-[11px] font-bold mb-1 ${
                          checked
                            ? "text-rose-600 dark:text-rose-400"
                            : isToday
                              ? "text-zinc-900 dark:text-white"
                              : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        {dayNum}
                      </Text>

                      <View className="relative">
                        <View
                          className="w-7 h-7 rounded-full items-center justify-center border-2"
                          style={
                            checked
                              ? {
                                  backgroundColor: periodFill,
                                  borderColor: periodFill,
                                }
                              : isPredicted
                                ? {
                                    backgroundColor: periodSoft,
                                    borderColor: periodFill,
                                    borderStyle: "dashed",
                                  }
                                : {
                                    borderColor: isToday ? accentColor : "#d4d4d8",
                                    backgroundColor: "transparent",
                                  }
                          }
                        >
                          {checked && <Check size={14} color="#ffffff" strokeWidth={3} />}
                        </View>
                        {checked && seqNum ? (
                          <View className="absolute -top-1.5 -right-1.5 min-w-[14px] h-[14px] rounded-full bg-white dark:bg-zinc-900 border border-rose-300 dark:border-rose-700 items-center justify-center px-0.5">
                            <Text className="text-[8px] font-black text-rose-600 dark:text-rose-400">
                              {seqNum}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}

          {/* Load future months button */}
          <TouchableOpacity
            onPress={() => setFutureMonths((f) => f + 3)}
            className="flex-row items-center justify-center py-2.5 mt-1 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
          >
            <ChevronDown size={15} color={accentColor} />
            <Text
              className="text-xs font-bold ms-1.5"
              style={{ color: accentColor }}
            >
              {t("ciclo_audit_load_future")}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Sticky Save Bar */}
        <View
          className="px-4 pt-3 pb-4 border-t"
          style={{
            backgroundColor: theme.surfaceBg,
            borderTopColor: theme.border,
          }}
        >
          <TouchableOpacity
            onPress={handleSave}
            className="py-3.5 rounded-2xl items-center"
            style={{ backgroundColor: periodFill }}
          >
            <Text className="text-sm font-black text-white">
              {t("ciclo_audit_save")}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

