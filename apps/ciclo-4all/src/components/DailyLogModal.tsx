import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import {
  X,
  Check,
  Play,
  Square,
  GlassWater,
  Scale,
  Thermometer,
  Heart,
  ShieldCheck,
  Pencil,
  Minus,
  Plus,
} from "lucide-react-native";
import {
  BREAST_EXAM_OPTIONS,
  DayLog,
  FlowLevel,
  MUCUS_OPTIONS,
  SYMPTOM_CATALOG,
  SymptomGroup,
  addDays,
  isRealPeriodFlow,
  parseDateKey,
  todayKey,
} from "../utils/cycleMath";
import type { CycleVisibleModules } from "../store/useCycleStore";
import type { ResolvedCycleTheme } from "../utils/themeTokens";
import {
  FlowDropIcon,
  MucusIcon,
  SymptomIconBadge,
  TestStripIcon,
} from "./CycleIcons";

interface DailyLogModalProps {
  visible: boolean;
  initialDate: string;
  dayLogs: Record<string, DayLog>;
  hiddenSymptomGroups: SymptomGroup[];
  visibleModules: CycleVisibleModules;
  waterGoalMl: number;
  theme: ResolvedCycleTheme;
  onSetFlow: (date: string, flow: FlowLevel) => void;
  onStartPeriodBlock: (startDate: string) => void;
  onEndPeriodOnDate: (endDate: string) => void;
  onPatchDayLog: (date: string, patch: Partial<Omit<DayLog, "date">>) => void;
  onToggleSymptom: (date: string, sym: string) => void;
  onToggleBreastExam: (date: string, opt: string) => void;
  onOpenAudit: () => void;
  onClose: () => void;
}

const FLOW_OPTIONS: FlowLevel[] = [
  "spotting",
  "light",
  "medium",
  "heavy",
  "very_heavy",
];

export function DailyLogModal({
  visible,
  initialDate,
  dayLogs,
  hiddenSymptomGroups,
  visibleModules,
  waterGoalMl,
  theme,
  onSetFlow,
  onStartPeriodBlock,
  onEndPeriodOnDate,
  onPatchDayLog,
  onToggleSymptom,
  onToggleBreastExam,
  onOpenAudit,
  onClose,
}: DailyLogModalProps) {
  const { t } = useTranslation();
  const isDark = theme.isDarkSurface;
  const accentColor = theme.accent;
  const accentSoft = theme.accentSoft;
  const periodFill = theme.periodFill;
  const today = todayKey();

  const [activeDate, setActiveDate] = useState(initialDate || today);
  const [weightDraft, setWeightDraft] = useState("");
  const [tempDraft, setTempDraft] = useState("");

  useEffect(() => {
    if (visible) {
      setActiveDate(initialDate || today);
    }
  }, [visible, initialDate, today]);

  const activeLog: DayLog = dayLogs[activeDate] || {
    date: activeDate,
    flow: "none",
    symptoms: [],
    note: "",
  };

  useEffect(() => {
    setWeightDraft(
      activeLog.weight != null ? String(activeLog.weight) : ""
    );
    setTempDraft(
      activeLog.temperature != null ? String(activeLog.temperature) : ""
    );
  }, [activeDate, activeLog.weight, activeLog.temperature]);

  // Build 7-day strip centered around activeDate (-3..+3)
  const weekStrip = useMemo(() => {
    const wdKeys = [
      "ciclo_wd_sun",
      "ciclo_wd_mon",
      "ciclo_wd_tue",
      "ciclo_wd_wed",
      "ciclo_wd_thu",
      "ciclo_wd_fri",
      "ciclo_wd_sat",
    ];
    return [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
      const date = addDays(activeDate, offset);
      const dt = parseDateKey(date);
      return {
        date,
        dayNum: Number(date.slice(8, 10)),
        wdLabel: t(wdKeys[dt.getDay()]),
        isPeriod: isRealPeriodFlow(dayLogs[date]?.flow),
      };
    });
  }, [activeDate, dayLogs, t]);

  const visibleGroups = (
    Object.keys(SYMPTOM_CATALOG) as SymptomGroup[]
  ).filter((g) => !hiddenSymptomGroups.includes(g));

  const isPeriodDay = isRealPeriodFlow(activeLog.flow);
  const waterMl = activeLog.waterMl || 0;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1"
        style={{ backgroundColor: theme.pageBg }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          {/* Header + Weekly Strip */}
          <View
            className="px-4 pt-3 pb-3 border-b"
            style={{
              backgroundColor: theme.surfaceBg,
              borderBottomColor: theme.border,
            }}
          >
          <View className="flex-row items-center justify-between mb-3">
            <TouchableOpacity
              onPress={onClose}
              className="w-9 h-9 rounded-xl items-center justify-center"
              style={{ backgroundColor: theme.subtleBg }}
            >
              <X size={18} color={theme.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setActiveDate(today)}>
              <Text
                className="text-sm font-black"
                style={{ color: theme.textPrimary }}
              >
                {activeDate}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              className="w-9 h-9 rounded-xl items-center justify-center"
              style={{ backgroundColor: accentColor }}
            >
              <Check size={18} color="#ffffff" strokeWidth={3} />
            </TouchableOpacity>
          </View>

          {/* 7-day quick switcher strip */}
          <View className="flex-row justify-between">
            {weekStrip.map((item) => {
              const selected = item.date === activeDate;
              return (
                <TouchableOpacity
                  key={item.date}
                  onPress={() => setActiveDate(item.date)}
                  className="items-center flex-1"
                >
                  <Text className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 mb-1">
                    {item.wdLabel}
                  </Text>
                  <View
                    className="w-9 h-9 rounded-full items-center justify-center"
                    style={{
                      backgroundColor: item.isPeriod
                        ? periodFill
                        : selected
                          ? accentSoft
                          : "transparent",
                      borderWidth: selected ? 2 : 0,
                      borderColor: selected ? accentColor : "transparent",
                    }}
                  >
                    <Text
                      className="text-xs font-black"
                      style={{
                        color: item.isPeriod
                          ? "#ffffff"
                          : selected
                            ? accentColor
                            : isDark
                              ? "#e4e4e7"
                              : "#18181b",
                      }}
                    >
                      {item.dayNum}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <ScrollView
          className="flex-1 px-4 pt-4"
          contentContainerStyle={{ paddingBottom: 72 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Period Start / End Card */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {t("ciclo_legend_period")}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onOpenAudit();
                }}
                className="flex-row items-center px-2.5 py-1 rounded-full"
                style={{ backgroundColor: accentSoft }}
              >
                <Pencil size={12} color={accentColor} />
                <Text
                  className="text-[11px] font-bold ms-1"
                  style={{ color: accentColor }}
                >
                  {t("ciclo_btn_change_period")}
                </Text>
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-2.5">
              <TouchableOpacity
                onPress={() => onStartPeriodBlock(activeDate)}
                className="flex-1 py-2.5 rounded-xl flex-row items-center justify-center border"
                style={{
                  backgroundColor: isPeriodDay
                    ? periodFill
                    : isDark
                      ? "rgba(244,63,94,0.15)"
                      : "#FFF1F2",
                  borderColor: periodFill,
                }}
              >
                <Play
                  size={13}
                  color={isPeriodDay ? "#ffffff" : periodFill}
                  fill={isPeriodDay ? "#ffffff" : periodFill}
                />
                <Text
                  className="text-xs font-black ms-1.5"
                  style={{ color: isPeriodDay ? "#ffffff" : periodFill }}
                >
                  {t("ciclo_log_period_start")}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => onEndPeriodOnDate(activeDate)}
                className="flex-1 py-2.5 rounded-xl flex-row items-center justify-center border"
                style={{
                  backgroundColor: !isPeriodDay
                    ? accentSoft
                    : isDark
                      ? "#27272a"
                      : "#fafafa",
                  borderColor: !isPeriodDay
                    ? accentColor
                    : isDark
                      ? "#3f3f46"
                      : "#e4e4e7",
                }}
              >
                <Square
                  size={12}
                  color={!isPeriodDay ? accentColor : "#71717a"}
                  fill={!isPeriodDay ? accentColor : "#71717a"}
                />
                <Text
                  className="text-xs font-black ms-1.5"
                  style={{
                    color: !isPeriodDay
                      ? accentColor
                      : isDark
                        ? "#d4d4d8"
                        : "#52525b",
                  }}
                >
                  {t("ciclo_log_period_end")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bleeding Intensity Card with Progressive Drops */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3">
            <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2.5 text-start">
              {t("ciclo_flow_heading")}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {FLOW_OPTIONS.map((f) => {
                const active = activeLog.flow === f;
                return (
                  <TouchableOpacity
                    key={f}
                    onPress={() =>
                      onSetFlow(activeDate, active ? "none" : f)
                    }
                    className="flex-row items-center px-3 py-2 rounded-full border"
                    style={{
                      backgroundColor: active
                        ? periodFill
                        : isDark
                          ? "#27272a"
                          : "#FFF1F2",
                      borderColor: active
                        ? periodFill
                        : isDark
                          ? "#3f3f46"
                          : "#FECDD3",
                    }}
                  >
                    <FlowDropIcon
                      flow={f}
                      color={active ? "#ffffff" : periodFill}
                      size={16}
                    />
                    <Text
                      className="text-xs font-bold ms-1.5"
                      style={{
                        color: active
                          ? "#ffffff"
                          : isDark
                            ? "#f4f4f5"
                            : "#881337",
                      }}
                    >
                      {t(`ciclo_flow_${f}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Daily Note Card */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3">
            <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
              {t("ciclo_pdf_notes")}
            </Text>
            <TextInput
              value={activeLog.note}
              onChangeText={(v) => onPatchDayLog(activeDate, { note: v })}
              placeholder={t("ciclo_note_placeholder")}
              placeholderTextColor="#a1a1aa"
              multiline
              className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
            />
          </View>

          {/* Iconized Symptoms Card */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3 gap-3.5">
            {visibleGroups.map((group) => (
              <View key={group}>
                <Text className="text-[11px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
                  {t(`ciclo_grp_${group}`)}
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {SYMPTOM_CATALOG[group].map((sym) => {
                    const active = activeLog.symptoms.includes(sym);
                    return (
                      <TouchableOpacity
                        key={sym}
                        onPress={() => onToggleSymptom(activeDate, sym)}
                        className="flex-row items-center ps-1.5 pe-3 py-1.5 rounded-full border"
                        style={{
                          backgroundColor: active
                            ? accentSoft
                            : isDark
                              ? "#27272a"
                              : "#fafafa",
                          borderColor: active
                            ? accentColor
                            : isDark
                              ? "#3f3f46"
                              : "#e4e4e7",
                        }}
                      >
                        <SymptomIconBadge
                          symptomId={sym}
                          group={group}
                          isDark={isDark}
                        />
                        <Text
                          className="text-xs font-semibold"
                          style={{
                            color: active
                              ? accentColor
                              : isDark
                                ? "#e4e4e7"
                                : "#3f3f46",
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
          </View>

          {/* Cervical Mucus (optional) */}
          {visibleModules.mucus && (
            <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3">
              <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2.5 text-start">
                {t("ciclo_mod_mucus")}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {MUCUS_OPTIONS.map((m) => {
                  const active = activeLog.cervicalMucus === m;
                  return (
                    <TouchableOpacity
                      key={m}
                      onPress={() =>
                        onPatchDayLog(activeDate, {
                          cervicalMucus: active ? null : m,
                        })
                      }
                      className="flex-row items-center px-3 py-1.5 rounded-full border"
                      style={{
                        backgroundColor: active
                          ? accentSoft
                          : isDark
                            ? "#27272a"
                            : "#fafafa",
                        borderColor: active
                          ? accentColor
                          : isDark
                            ? "#3f3f46"
                            : "#e4e4e7",
                      }}
                    >
                      <MucusIcon type={m} size={17} />
                      <Text
                        className="text-xs font-semibold ms-1.5"
                        style={{
                          color: active
                            ? accentColor
                            : isDark
                              ? "#e4e4e7"
                              : "#3f3f46",
                        }}
                      >
                        {t(`ciclo_mucus_${m}`)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Water Intake (optional) */}
          {visibleModules.water && (
            <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3">
              <View className="flex-row items-center justify-between mb-2.5">
                <View className="flex-row items-center">
                  <GlassWater size={16} color="#0284C7" />
                  <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 ms-2">
                    {t("ciclo_mod_water")}
                  </Text>
                </View>
                <Text className="text-xs font-black text-sky-600 dark:text-sky-400">
                  {waterMl} / {waterGoalMl} ml
                </Text>
              </View>
              <View className="flex-row items-center gap-2.5">
                <TouchableOpacity
                  onPress={() =>
                    onPatchDayLog(activeDate, {
                      waterMl: Math.max(0, waterMl - 250),
                    })
                  }
                  className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
                >
                  <Minus size={16} color="#0284C7" />
                </TouchableOpacity>
                <View className="flex-1 h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <View
                    className="h-full rounded-full bg-sky-500"
                    style={{
                      width: `${Math.min(100, (waterMl / Math.max(250, waterGoalMl)) * 100)}%`,
                    }}
                  />
                </View>
                <TouchableOpacity
                  onPress={() =>
                    onPatchDayLog(activeDate, {
                      waterMl: Math.min(6000, waterMl + 250),
                    })
                  }
                  className="px-3 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/60 flex-row items-center justify-center"
                >
                  <Plus size={14} color="#0284C7" />
                  <Text className="text-xs font-black text-sky-700 dark:text-sky-300 ms-1">
                    250 ml
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Vitals: Weight & Basal Temperature (optional) */}
          {visibleModules.vitals && (
            <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3 flex-row gap-3">
              <View className="flex-1">
                <View className="flex-row items-center mb-1.5">
                  <Scale size={14} color={accentColor} />
                  <Text className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 ms-1.5">
                    {t("ciclo_vitals_weight")} (kg)
                  </Text>
                </View>
                <TextInput
                  value={weightDraft}
                  onChangeText={(txt) => {
                    setWeightDraft(txt);
                    const n = parseFloat(txt.replace(",", "."));
                    onPatchDayLog(activeDate, {
                      weight: Number.isFinite(n) && n > 0 ? n : null,
                    });
                  }}
                  keyboardType="decimal-pad"
                  placeholder="60.0"
                  placeholderTextColor="#a1a1aa"
                  className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700"
                />
              </View>

              <View className="flex-1">
                <View className="flex-row items-center mb-1.5">
                  <Thermometer size={14} color={periodFill} />
                  <Text className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 ms-1.5">
                    {t("ciclo_vitals_temp")} (°C)
                  </Text>
                </View>
                <TextInput
                  value={tempDraft}
                  onChangeText={(txt) => {
                    setTempDraft(txt);
                    const n = parseFloat(txt.replace(",", "."));
                    onPatchDayLog(activeDate, {
                      temperature: Number.isFinite(n) && n > 30 ? n : null,
                    });
                  }}
                  keyboardType="decimal-pad"
                  placeholder="36.5"
                  placeholderTextColor="#a1a1aa"
                  className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700"
                />
              </View>
            </View>
          )}

          {/* Ovulation & Pregnancy Tests (optional) */}
          {visibleModules.tests && (
            <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3 gap-3">
              <View>
                <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
                  {t("ciclo_test_ovulation")}
                </Text>
                <View className="flex-row gap-2">
                  {(["positive", "negative"] as const).map((res) => {
                    const active = activeLog.ovulationTest === res;
                    return (
                      <TouchableOpacity
                        key={res}
                        onPress={() =>
                          onPatchDayLog(activeDate, {
                            ovulationTest: active ? null : res,
                          })
                        }
                        className="flex-1 flex-row items-center justify-center py-2 rounded-xl border"
                        style={{
                          backgroundColor: active
                            ? accentSoft
                            : isDark
                              ? "#27272a"
                              : "#fafafa",
                          borderColor: active
                            ? accentColor
                            : isDark
                              ? "#3f3f46"
                              : "#e4e4e7",
                        }}
                      >
                        <TestStripIcon result={res} color={accentColor} size={18} />
                        <Text
                          className="text-xs font-bold ms-1.5"
                          style={{
                            color: active
                              ? accentColor
                              : isDark
                                ? "#e4e4e7"
                                : "#3f3f46",
                          }}
                        >
                          {t(`ciclo_test_${res}`)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View>
                <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
                  {t("ciclo_test_pregnancy")}
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {(["positive", "faint", "negative"] as const).map((res) => {
                    const active = activeLog.pregnancyTest === res;
                    return (
                      <TouchableOpacity
                        key={res}
                        onPress={() =>
                          onPatchDayLog(activeDate, {
                            pregnancyTest: active ? null : res,
                          })
                        }
                        className="flex-row items-center px-3 py-2 rounded-xl border"
                        style={{
                          backgroundColor: active
                            ? accentSoft
                            : isDark
                              ? "#27272a"
                              : "#fafafa",
                          borderColor: active
                            ? accentColor
                            : isDark
                              ? "#3f3f46"
                              : "#e4e4e7",
                        }}
                      >
                        <TestStripIcon result={res} color={periodFill} size={18} />
                        <Text
                          className="text-xs font-bold ms-1.5"
                          style={{
                            color: active
                              ? accentColor
                              : isDark
                                ? "#e4e4e7"
                                : "#3f3f46",
                          }}
                        >
                          {t(`ciclo_test_${res}`)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          )}

          {/* Intimacy (optional, off by default for privacy/age safety) */}
          {visibleModules.intimacy && (
            <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3">
              <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
                {t("ciclo_mod_intimacy")}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {(["protected", "unprotected", "none"] as const).map((opt) => {
                  const active = activeLog.sexualActivity === opt;
                  return (
                    <TouchableOpacity
                      key={opt}
                      onPress={() =>
                        onPatchDayLog(activeDate, {
                          sexualActivity: active ? null : opt,
                        })
                      }
                      className="flex-row items-center px-3 py-2 rounded-full border"
                      style={{
                        backgroundColor: active
                          ? accentSoft
                          : isDark
                            ? "#27272a"
                            : "#fafafa",
                        borderColor: active
                          ? accentColor
                          : isDark
                            ? "#3f3f46"
                            : "#e4e4e7",
                      }}
                    >
                      {opt === "protected" ? (
                        <ShieldCheck size={14} color={accentColor} />
                      ) : (
                        <Heart size={14} color={periodFill} />
                      )}
                      <Text
                        className="text-xs font-semibold ms-1.5"
                        style={{
                          color: active
                            ? accentColor
                            : isDark
                              ? "#e4e4e7"
                              : "#3f3f46",
                        }}
                      >
                        {t(`ciclo_intimacy_${opt}`)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Breast Self-Exam (optional, off by default) */}
          {visibleModules.breastExam && (
            <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3">
              <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
                {t("ciclo_mod_breast_exam")}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {BREAST_EXAM_OPTIONS.map((opt) => {
                  const active = (activeLog.breastExam || []).includes(opt);
                  return (
                    <TouchableOpacity
                      key={opt}
                      onPress={() => onToggleBreastExam(activeDate, opt)}
                      className="px-3 py-1.5 rounded-full border"
                      style={{
                        backgroundColor: active
                          ? accentSoft
                          : isDark
                            ? "#27272a"
                            : "#fafafa",
                        borderColor: active
                          ? accentColor
                          : isDark
                            ? "#3f3f46"
                            : "#e4e4e7",
                      }}
                    >
                      <Text
                        className="text-xs font-semibold"
                        style={{
                          color: active
                            ? accentColor
                            : isDark
                              ? "#e4e4e7"
                              : "#3f3f46",
                        }}
                      >
                        {t(`ciclo_breast_${opt}`)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

