import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  X,
  Lock,
  Bell,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
} from "lucide-react-native";
import { todayKey, toDateKey } from "../utils/cycleMath";

interface OnboardingModalProps {
  visible: boolean;
  accentColor: string;
  accentSoft: string;
  periodFill: string;
  onComplete: (params: {
    startDate: string | null;
    periodLength: number;
    cycleLength: number;
    enableReminder: boolean;
  }) => void;
  onSkipAll: () => void;
}

export function OnboardingModal({
  visible,
  accentColor,
  accentSoft,
  periodFill,
  onComplete,
  onSkipAll,
}: OnboardingModalProps) {
  const { t } = useTranslation();
  const today = todayKey();
  const now = new Date();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [periodLength, setPeriodLength] = useState(5);
  const [cycleLength, setCycleLength] = useState(28);
  const [selectedStartDate, setSelectedStartDate] = useState<string | null>(today);
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const calendarCells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startWeekday = (first.getDay() + 6) % 7; // Mon=0..Sun=6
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

  const monthLabel = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;

  const finish = (enableReminder: boolean) => {
    onComplete({
      startDate: selectedStartDate,
      periodLength,
      cycleLength,
      enableReminder,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onSkipAll}
    >
      <View className="flex-1 justify-end bg-black/55">
        <View className="bg-white dark:bg-zinc-900 rounded-t-3xl px-5 pt-4 pb-14 max-h-[90%]">
          {/* Top bar */}
          <View className="flex-row items-center justify-between mb-4">
            {step > 1 ? (
              <TouchableOpacity
                onPress={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
              >
                <ArrowLeft size={18} color="#71717a" />
              </TouchableOpacity>
            ) : (
              <View className="w-9 h-9" />
            )}

            <Text className="text-xs font-black text-zinc-500 dark:text-zinc-400">
              {step}/4
            </Text>

            <TouchableOpacity
              onPress={onSkipAll}
              className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
            >
              <X size={18} color="#71717a" />
            </TouchableOpacity>
          </View>

          {/* Progress bar */}
          <View className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 mb-5 overflow-hidden">
            <View
              className="h-full rounded-full"
              style={{
                width: `${(step / 4) * 100}%`,
                backgroundColor: accentColor,
              }}
            />
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* STEP 1: Period length */}
            {step === 1 && (
              <View className="items-center">
                <Text className="text-xl font-black text-zinc-900 dark:text-white text-center mb-2">
                  {t("ciclo_ob_step1_title")}
                </Text>
                <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-center mb-6 px-3">
                  {t("ciclo_ob_step1_desc")}
                </Text>

                <View
                  className="w-full rounded-2xl p-5 mb-5 flex-row items-center justify-between"
                  style={{ backgroundColor: accentSoft }}
                >
                  <TouchableOpacity
                    onPress={() => setPeriodLength((v) => Math.max(2, v - 1))}
                    className="w-11 h-11 rounded-full bg-white dark:bg-zinc-900 items-center justify-center border border-zinc-200 dark:border-zinc-700"
                  >
                    <Minus size={18} color={accentColor} />
                  </TouchableOpacity>

                  <View className="items-center">
                    <Text className="text-4xl font-black text-zinc-900 dark:text-white">
                      {periodLength}
                    </Text>
                    <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {t("ciclo_days_unit")}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => setPeriodLength((v) => Math.min(10, v + 1))}
                    className="w-11 h-11 rounded-full bg-white dark:bg-zinc-900 items-center justify-center border border-zinc-200 dark:border-zinc-700"
                  >
                    <Plus size={18} color={accentColor} />
                  </TouchableOpacity>
                </View>

                <View className="flex-row items-center justify-center mb-5 px-3">
                  <Lock size={14} color={accentColor} />
                  <Text className="text-[11px] text-zinc-500 dark:text-zinc-400 ms-1.5 text-center">
                    {t("ciclo_ob_privacy_note")}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => setStep(2)}
                  className="w-full py-3.5 rounded-2xl items-center"
                  style={{ backgroundColor: accentColor }}
                >
                  <Text className="text-sm font-black text-white">
                    {t("ciclo_ob_next")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setPeriodLength(5);
                    setStep(2);
                  }}
                  className="mt-3 py-2"
                >
                  <Text className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    {t("ciclo_ob_not_sure")}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* STEP 2: Cycle length */}
            {step === 2 && (
              <View className="items-center">
                <Text className="text-xl font-black text-zinc-900 dark:text-white text-center mb-2">
                  {t("ciclo_ob_step2_title")}
                </Text>
                <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-center mb-6 px-3">
                  {t("ciclo_ob_step2_desc")}
                </Text>

                <View
                  className="w-full rounded-2xl p-5 mb-6 flex-row items-center justify-between"
                  style={{ backgroundColor: accentSoft }}
                >
                  <TouchableOpacity
                    onPress={() => setCycleLength((v) => Math.max(21, v - 1))}
                    className="w-11 h-11 rounded-full bg-white dark:bg-zinc-900 items-center justify-center border border-zinc-200 dark:border-zinc-700"
                  >
                    <Minus size={18} color={accentColor} />
                  </TouchableOpacity>

                  <View className="items-center">
                    <Text className="text-4xl font-black text-zinc-900 dark:text-white">
                      {cycleLength}
                    </Text>
                    <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {t("ciclo_days_unit")}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => setCycleLength((v) => Math.min(45, v + 1))}
                    className="w-11 h-11 rounded-full bg-white dark:bg-zinc-900 items-center justify-center border border-zinc-200 dark:border-zinc-700"
                  >
                    <Plus size={18} color={accentColor} />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() => setStep(3)}
                  className="w-full py-3.5 rounded-2xl items-center"
                  style={{ backgroundColor: accentColor }}
                >
                  <Text className="text-sm font-black text-white">
                    {t("ciclo_ob_next")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setCycleLength(28);
                    setStep(3);
                  }}
                  className="mt-3 py-2"
                >
                  <Text className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    {t("ciclo_ob_not_sure")}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* STEP 3: Last period start date */}
            {step === 3 && (
              <View className="items-center">
                <Text className="text-xl font-black text-zinc-900 dark:text-white text-center mb-1.5">
                  {t("ciclo_ob_step3_title")}
                </Text>
                <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-center mb-4 px-2">
                  {t("ciclo_ob_step3_desc")}
                </Text>

                <View className="w-full bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl p-3 border border-zinc-200 dark:border-zinc-700 mb-4">
                  <View className="flex-row items-center justify-between mb-2">
                    <TouchableOpacity
                      onPress={() => shiftMonth(-1)}
                      className="w-8 h-8 rounded-lg bg-white dark:bg-zinc-800 items-center justify-center"
                    >
                      <ChevronLeft size={16} color="#71717a" />
                    </TouchableOpacity>
                    <Text className="text-xs font-black text-zinc-900 dark:text-white">
                      {monthLabel}
                    </Text>
                    <TouchableOpacity
                      onPress={() => shiftMonth(1)}
                      className="w-8 h-8 rounded-lg bg-white dark:bg-zinc-800 items-center justify-center"
                    >
                      <ChevronRight size={16} color="#71717a" />
                    </TouchableOpacity>
                  </View>

                  <View className="flex-row flex-wrap">
                    {calendarCells.map((key, idx) => {
                      if (!key) {
                        return (
                          <View
                            key={`ob_empty_${idx}`}
                            style={{ width: "14.28%" }}
                            className="h-9"
                          />
                        );
                      }
                      const isFuture = key > today;
                      const isPicked = key === selectedStartDate;
                      const dayNum = Number(key.slice(8, 10));
                      return (
                        <TouchableOpacity
                          key={key}
                          disabled={isFuture}
                          onPress={() => setSelectedStartDate(key)}
                          style={{ width: "14.28%", opacity: isFuture ? 0.3 : 1 }}
                          className="h-9 items-center justify-center"
                        >
                          <View
                            className="w-8 h-8 rounded-full items-center justify-center"
                            style={
                              isPicked
                                ? { backgroundColor: periodFill }
                                : undefined
                            }
                          >
                            <Text
                              className={`text-xs font-bold ${
                                isPicked
                                  ? "text-white"
                                  : "text-zinc-900 dark:text-zinc-100"
                              }`}
                            >
                              {dayNum}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => setStep(4)}
                  className="w-full py-3.5 rounded-2xl items-center"
                  style={{ backgroundColor: accentColor }}
                >
                  <Text className="text-sm font-black text-white">
                    {t("ciclo_ob_next")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setSelectedStartDate(null);
                    setStep(4);
                  }}
                  className="mt-3 py-2"
                >
                  <Text className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    {t("ciclo_ob_not_sure")}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* STEP 4: Local Discreet Reminder */}
            {step === 4 && (
              <View className="items-center">
                <View
                  className="w-16 h-16 rounded-2xl items-center justify-center mb-4"
                  style={{ backgroundColor: accentSoft }}
                >
                  <Bell size={30} color={accentColor} />
                </View>

                <Text className="text-xl font-black text-zinc-900 dark:text-white text-center mb-2">
                  {t("ciclo_ob_step4_title")}
                </Text>
                <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-center mb-5 px-3">
                  {t("ciclo_ob_step4_desc")}
                </Text>

                {/* Discreet notification preview card */}
                <View className="w-full bg-zinc-50 dark:bg-zinc-800 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-700 mb-6">
                  <Text className="text-[11px] font-bold text-zinc-400 mb-1 text-start">
                    {t("ciclo_app_name")} · {t("ciclo_ob_now")}
                  </Text>
                  <Text className="text-xs font-bold text-zinc-900 dark:text-white text-start">
                    {t("ciclo_rem_default_text")}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => finish(true)}
                  className="w-full py-3.5 rounded-2xl items-center"
                  style={{ backgroundColor: accentColor }}
                >
                  <Text className="text-sm font-black text-white">
                    {t("ciclo_ob_enable_rem")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => finish(false)}
                  className="mt-3 py-2"
                >
                  <Text className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    {t("ciclo_ob_skip_rem")}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

