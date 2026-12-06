import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Modal,
  Alert,
  NativeModules,
  Platform,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import { SettingsModal4All } from "@apps4all/ui-components";
import * as LocalAuthentication from "expo-local-authentication";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as DocumentPicker from "expo-document-picker";
import {
  Moon,
  Settings,
  HelpCircle,
  Lock,
  Droplets,
  Shield,
  Download,
  Upload,
  Trash2,
  X,
  Minus,
  Plus,
  Pencil,
  Calendar,
  GlassWater,
  Heart,
} from "lucide-react-native";
import { useCycleStore, CycleVisibleModules } from "../store/useCycleStore";
import {
  computeCycleStats,
  computePregnancyProgress,
  buildCycleDayMap,
  getFertilityChance,
  FlowLevel,
  SYMPTOM_CATALOG,
  SymptomGroup,
  todayKey,
  addDays,
  parseDateKey,
} from "../utils/cycleMath";
import { encryptCycleBackup, decryptCycleBackup } from "../utils/cycleCrypto";
import { CalendarTab } from "../components/CalendarTab";
import { HistoryMedicalTab } from "../components/HistoryMedicalTab";
import { QuickHelpModal } from "../components/QuickHelpModal";
import { OnboardingModal } from "../components/OnboardingModal";
import { PeriodAuditModal } from "../components/PeriodAuditModal";
import { DailyLogModal } from "../components/DailyLogModal";
import {
  CycleProgressRing,
  FlowDropIcon,
  FullMoonIcon,
} from "../components/CycleIcons";
import { buildCycleWidgetPayload, syncCycleWidget } from "../utils/widgetSync";
import { CYCLE_THEMES, getCycleTheme } from "../utils/themeTokens";

type ActiveTab = "today" | "calendar" | "history";

const FLOW_OPTIONS: FlowLevel[] = [
  "none",
  "spotting",
  "light",
  "medium",
  "heavy",
  "very_heavy",
];

export default function MainScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const {
    dayLogs,
    excludedCycleStarts,
    settings,
    hydrated,
    hydrate,
    togglePeriodToday,
    startPeriodBlock,
    endPeriodOnDate,
    batchUpdatePeriodDates,
    seedInitialPeriod,
    setDayFlow,
    patchDayLog,
    toggleDaySymptom,
    toggleBreastExamOption,
    toggleVisibleModule,
    setDayNote,
    toggleExcludeCycle,
    updateSettings,
    toggleHiddenSymptomGroup,
    getSerializableState,
    restoreFromBackup,
    wipeAllData,
  } = useCycleStore();

  const theme = getCycleTheme(settings.themeId, isDark);
  const accentColor = theme.accent;
  const surfaceDark = theme.isDarkSurface;

  const [activeTab, setActiveTab] = useState<ActiveTab>("today");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [dailyLogDate, setDailyLogDate] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [cryptoModal, setCryptoModal] = useState<"export" | "import" | null>(
    null
  );
  const [passphrase, setPassphrase] = useState("");
  const [pendingImportContent, setPendingImportContent] = useState("");
  const [busyCrypto, setBusyCrypto] = useState(false);

  const today = todayKey();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!hydrated) return;
    if (Platform.OS === "android") {
      NativeModules.FlagSecure4All?.setSecure?.(settings.flagSecure);
    }
  }, [hydrated, settings.flagSecure]);

  useEffect(() => {
    if (!hydrated || !settings.biometricLock) return;
    setLocked(true);
    authenticateUser();
  }, [hydrated, settings.biometricLock]);

  const authenticateUser = async () => {
    try {
      const level = await LocalAuthentication.getEnrolledLevelAsync();
      if (level === LocalAuthentication.SecurityLevel.NONE) {
        setLocked(false);
        return;
      }
      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: t("ciclo_unlock_prompt"),
        fallbackLabel: t("ciclo_unlock_fallback"),
      });
      if (res.success) setLocked(false);
    } catch {
      // Keep locked until retried
    }
  };

  const stats = useMemo(
    () =>
      computeCycleStats(
        dayLogs,
        excludedCycleStarts,
        settings.defaultCycleLength,
        settings.defaultPeriodLength,
        today,
        settings.lutealPhaseLength,
        settings.autoAdjustPrediction
      ),
    [dayLogs, excludedCycleStarts, settings, today]
  );

  const cycleDayMap = useMemo(
    () => buildCycleDayMap(stats, settings.lutealPhaseLength, 9),
    [stats, settings.lutealPhaseLength]
  );

  const pregnancyProgress = useMemo(
    () =>
      settings.pregnancyMode
        ? computePregnancyProgress(
            settings.pregnancyStartDate || stats.activeCycle?.startDate || today,
            today
          )
        : null,
    [settings.pregnancyMode, settings.pregnancyStartDate, stats.activeCycle?.startDate, today]
  );

  // Keep discreet Android Home Screen Widget synced locally (zero explicit labels)
  useEffect(() => {
    if (!hydrated || Platform.OS !== "android") return;
    const payload = buildCycleWidgetPayload({ stats, settings, t });
    syncCycleWidget(payload);
  }, [hydrated, stats, settings, t]);

  useEffect(() => {
    if (!hydrated || Platform.OS !== "android") return;
    const mod = NativeModules.CycleReminder4All;
    if (!mod) return;
    if (settings.pregnancyMode || !settings.reminderEnabled || !stats.nextPeriodMinDate) {
      mod.cancelReminder?.();
      return;
    }
    const targetDay = addDays(
      stats.nextPeriodMinDate,
      -Math.max(1, settings.reminderDaysBefore || 2)
    );
    const dt = parseDateKey(targetDay);
    dt.setHours(9, 0, 0, 0);
    const body =
      settings.reminderText.trim() || t("ciclo_rem_default_text");
    mod.scheduleReminder?.(dt.getTime(), t("ciclo_rem_default_title"), body);
  }, [
    hydrated,
    settings.pregnancyMode,
    settings.reminderEnabled,
    settings.reminderDaysBefore,
    settings.reminderText,
    stats.nextPeriodMinDate,
    t,
  ]);

  const todayLog = dayLogs[today] || {
    date: today,
    flow: "none" as FlowLevel,
    symptoms: [],
    note: "",
  };

  const handleConfirmCrypto = async () => {
    if (passphrase.trim().length < 4) {
      Alert.alert(t("ciclo_app_name"), t("ciclo_passphrase_short"));
      return;
    }
    setBusyCrypto(true);
    try {
      if (cryptoModal === "export") {
        const enc = await encryptCycleBackup(
          getSerializableState(),
          passphrase.trim()
        );
        const path = `${FileSystem.cacheDirectory}ciclo-4all-encrypted-backup.json`;
        await FileSystem.writeAsStringAsync(path, enc, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        setCryptoModal(null);
        setPassphrase("");
        await Sharing.shareAsync(path, {
          mimeType: "application/json",
          dialogTitle: t("ciclo_export_encrypted"),
        });
      } else if (cryptoModal === "import") {
        const plain = await decryptCycleBackup(
          pendingImportContent,
          passphrase.trim()
        );
        const ok = restoreFromBackup(plain);
        setCryptoModal(null);
        setPassphrase("");
        setPendingImportContent("");
        Alert.alert(
          t("ciclo_app_name"),
          ok ? t("ciclo_restore_ok") : t("ciclo_restore_error")
        );
      }
    } catch {
      Alert.alert(t("ciclo_app_name"), t("ciclo_decrypt_error"));
    } finally {
      setBusyCrypto(false);
    }
  };

  const handleStartImportEncrypted = async () => {
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["application/json", "text/plain"],
        copyToCacheDirectory: true,
      });
      if (picked.canceled || !picked.assets[0]?.uri) return;
      const content = await FileSystem.readAsStringAsync(picked.assets[0].uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      setPendingImportContent(content);
      setSettingsOpen(false);
      setCryptoModal("import");
    } catch {
      Alert.alert(t("ciclo_app_name"), t("ciclo_restore_error"));
    }
  };

  const handleEmergencyWipe = () => {
    Alert.alert(t("ciclo_wipe_title"), t("ciclo_wipe_confirm"), [
      { text: t("ciclo_cancel"), style: "cancel" },
      {
        text: t("ciclo_wipe_btn"),
        style: "destructive",
        onPress: async () => {
          await wipeAllData();
          setSettingsOpen(false);
          Alert.alert(t("ciclo_app_name"), t("ciclo_wipe_done"));
        },
      },
    ]);
  };

  if (!hydrated) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: theme.pageBg }}
      >
        <StatusBar style={surfaceDark ? "light" : "dark"} />
        <Moon size={32} color={accentColor} />
      </SafeAreaView>
    );
  }

  if (locked) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 items-center justify-center px-6"
        style={{ backgroundColor: theme.pageBg }}
      >
        <StatusBar style={surfaceDark ? "light" : "dark"} />
        <View
          className="w-16 h-16 rounded-2xl items-center justify-center mb-4"
          style={{ backgroundColor: theme.accentSoft }}
        >
          <Lock size={30} color={accentColor} />
        </View>
        <Text
          className="text-lg font-black mb-2"
          style={{ color: theme.textPrimary }}
        >
          {t("ciclo_app_name")}
        </Text>
        <Text
          className="text-xs text-center mb-6"
          style={{ color: theme.textMuted }}
        >
          {t("ciclo_locked_desc")}
        </Text>
        <TouchableOpacity
          onPress={authenticateUser}
          className="px-6 py-3 rounded-xl"
          style={{ backgroundColor: accentColor }}
        >
          <Text className="text-sm font-bold text-white">
            {t("ciclo_unlock_btn")}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1"
      style={{ backgroundColor: theme.pageBg }}
    >
      <StatusBar style={surfaceDark ? "light" : "dark"} />
      {/* Header */}
      <View
        className="px-4 pt-2 pb-3 border-b"
        style={{
          backgroundColor: theme.surfaceBg,
          borderBottomColor: theme.border,
        }}
      >
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center flex-1 me-2">
            <View
              className="w-9 h-9 rounded-xl items-center justify-center me-3"
              style={{ backgroundColor: accentColor }}
            >
              <Moon size={19} color="#ffffff" />
            </View>
            <View className="flex-1">
              <Text
                className="text-base font-black text-start"
                style={{ color: theme.textPrimary }}
              >
                {t("ciclo_app_name")}
              </Text>
              <Text
                className="text-xs text-start"
                style={{ color: theme.textMuted }}
              >
                {t("ciclo_private_subtitle")}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => setHelpOpen(true)}
              className="w-9 h-9 rounded-xl items-center justify-center"
              style={{ backgroundColor: theme.subtleBg }}
            >
              <HelpCircle size={18} color={theme.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSettingsOpen(true)}
              className="w-9 h-9 rounded-xl items-center justify-center"
              style={{ backgroundColor: theme.subtleBg }}
            >
              <Settings size={18} color={theme.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* 3 Clean Tabs */}
        <View
          className="flex-row p-1 rounded-xl"
          style={{ backgroundColor: theme.subtleBg }}
        >
          {(
            [
              { id: "today", label: t("ciclo_tab_today") },
              { id: "calendar", label: t("ciclo_tab_calendar") },
              { id: "history", label: t("ciclo_tab_history") },
            ] as { id: ActiveTab; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                className="flex-1 py-2 rounded-lg items-center"
                style={
                  active ? { backgroundColor: theme.surfaceBg } : undefined
                }
              >
                <Text
                  className="text-xs font-bold"
                  style={{
                    color: active ? accentColor : theme.textMuted,
                  }}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* TAB 1: TODAY */}
      {activeTab === "today" && (
        <ScrollView
          className="flex-1 px-4 pt-4"
          contentContainerStyle={{ paddingBottom: 56 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Cycle Status Card OR Lightweight Pregnancy Mode Hero */}
          {settings.pregnancyMode && pregnancyProgress ? (
            <View
              className="rounded-2xl p-5 border mb-3.5"
              style={{
                backgroundColor: theme.surfaceBg,
                borderColor: theme.border,
              }}
            >
              <View className="flex-row items-center justify-between mb-1">
                <Text
                  className="text-xs font-bold uppercase tracking-wider text-start"
                  style={{ color: accentColor }}
                >
                  {t("ciclo_preg_mode")} · {t("ciclo_preg_trimester", { num: pregnancyProgress.trimester })}
                </Text>
                <Heart size={16} color={theme.periodFill} />
              </View>

              <Text
                className="text-2xl font-black text-start"
                style={{ color: theme.textPrimary }}
              >
                {t("ciclo_preg_week_days", {
                  weeks: pregnancyProgress.weeks,
                  days: pregnancyProgress.extraDays,
                })}
              </Text>

              <Text
                className="text-xs mt-1 text-start"
                style={{ color: theme.textMuted }}
              >
                {t("ciclo_preg_due_date", { date: pregnancyProgress.dueDate })} ·{" "}
                {t("ciclo_preg_days_left", { days: pregnancyProgress.daysRemaining })}
              </Text>

              {/* 40-week progress bar */}
              <View className="mt-4">
                <View
                  className="h-3 rounded-full overflow-hidden"
                  style={{ backgroundColor: theme.subtleBg }}
                >
                  <View
                    className="h-full rounded-full"
                    style={{
                      width: `${pregnancyProgress.progressPct}%`,
                      backgroundColor: accentColor,
                    }}
                  />
                </View>
                <Text
                  className="text-[11px] mt-2 text-start"
                  style={{ color: theme.textMuted }}
                >
                  {t("ciclo_preg_paused_hint")}
                </Text>
              </View>
            </View>
          ) : (
            <>
          {/* Cycle Status Card */}
          <View
            className="rounded-2xl p-5 border mb-3.5"
            style={{
              backgroundColor: theme.surfaceBg,
              borderColor: theme.border,
            }}
          >
            <Text
              className="text-xs font-bold uppercase tracking-wider mb-1 text-start"
              style={{ color: accentColor }}
            >
              {today}
            </Text>
            <Text
              className="text-2xl font-black text-start"
              style={{ color: theme.textPrimary }}
            >
              {stats.currentCycleDay
                ? t("ciclo_day_number", { day: stats.currentCycleDay })
                : t("ciclo_no_data_yet")}
            </Text>
            {stats.nextPeriodMinDate && (
              <Text
                className="text-xs mt-1 text-start"
                style={{ color: theme.textMuted }}
              >
                {stats.nextPeriodMaxDate &&
                stats.nextPeriodMaxDate !== stats.nextPeriodMinDate
                  ? t("ciclo_next_range", {
                      min: stats.nextPeriodMinDate,
                      max: stats.nextPeriodMaxDate,
                    })
                  : t("ciclo_next_single", { date: stats.nextPeriodMinDate })}
              </Text>
            )}

            {/* Visual Cycle Timeline Bar */}
            {stats.currentCycleDay && (() => {
              const totalLen = Math.max(18, stats.medianCycleLength || 28);
              const periodPct = Math.min(35, (stats.avgPeriodLength / totalLen) * 100);
              const ovDay = Math.max(8, totalLen - (settings.lutealPhaseLength || 14));
              const fertStartPct = Math.max(periodPct, ((ovDay - 5) / totalLen) * 100);
              const fertWidthPct = Math.min(100 - fertStartPct, (7 / totalLen) * 100);
              const ovPct = Math.min(95, (ovDay / totalLen) * 100);
              const todayPct = Math.max(
                3,
                Math.min(97, ((stats.currentCycleDay - 0.5) / totalLen) * 100)
              );
              const fertChance = settings.showFertileWindow
                ? getFertilityChance(stats, today)
                : null;

              return (
                <View className="mt-4">
                  {fertChance && (
                    <Text className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-2 text-start">
                      {t(`ciclo_fert_chance_${fertChance}`)}
                    </Text>
                  )}
                  <View className="h-3 rounded-full bg-zinc-100 dark:bg-zinc-800 relative overflow-hidden">
                    <View
                      className="h-full rounded-full absolute left-0 top-0"
                      style={{
                        width: `${periodPct}%`,
                        backgroundColor: theme.periodFill,
                      }}
                    />
                    {settings.showFertileWindow && (
                      <>
                        <View
                          className="h-full rounded-full absolute top-0 bg-sky-400/80 dark:bg-sky-500/70"
                          style={{
                            left: `${fertStartPct}%`,
                            width: `${fertWidthPct}%`,
                          }}
                        />
                        <View
                          className="w-2.5 h-2.5 rounded-full bg-indigo-600 dark:bg-indigo-300 border border-white absolute top-[1px]"
                          style={{ left: `${ovPct}%`, marginLeft: -5 }}
                        />
                      </>
                    )}
                  </View>
                  <View className="h-6 relative mt-1">
                    <View
                      className="absolute px-2 py-0.5 rounded-full border bg-white dark:bg-zinc-900"
                      style={{
                        left: `${todayPct}%`,
                        transform: [{ translateX: -22 }],
                        borderColor: accentColor,
                      }}
                    >
                      <Text
                        className="text-[10px] font-black"
                        style={{ color: accentColor }}
                      >
                        {t("ciclo_tab_today")}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })()}

            {/* 1-Tap Period Button + Quick Audit Button */}
            <View className="flex-row gap-2 mt-3">
              <TouchableOpacity
                onPress={togglePeriodToday}
                className="flex-1 py-3.5 rounded-xl flex-row items-center justify-center"
                style={{
                  backgroundColor: stats.isOnPeriodToday
                    ? isDark
                      ? "#27272a"
                      : "#e4e4e7"
                    : accentColor,
                }}
              >
                <Droplets
                  size={18}
                  color={stats.isOnPeriodToday ? accentColor : "#ffffff"}
                />
                <Text
                  className={`text-sm font-black ms-2 ${
                    stats.isOnPeriodToday
                      ? "text-zinc-900 dark:text-white"
                      : "text-white"
                  }`}
                >
                  {stats.isOnPeriodToday
                    ? t("ciclo_btn_end_today")
                    : t("ciclo_btn_start_today")}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setAuditOpen(true)}
                className="px-4 py-3.5 rounded-xl flex-row items-center justify-center"
                style={{ backgroundColor: theme.accentSoft }}
              >
                <Pencil size={15} color={accentColor} />
                <Text
                  className="text-xs font-black ms-1.5"
                  style={{ color: accentColor }}
                >
                  {t("ciclo_btn_change_period")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Horizontal Summary Cards (Cycle Ring, Next Fertile, Ovulation, Next Period) */}
          {stats.currentCycleDay && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-3.5"
              contentContainerStyle={{ gap: 10 }}
            >
              <View
                className="w-32 rounded-2xl p-3.5 border items-center"
                style={{
                  backgroundColor: theme.surfaceBg,
                  borderColor: theme.border,
                }}
              >
                <Text
                  className="text-[11px] font-bold mb-2"
                  style={{ color: theme.textMuted }}
                >
                  {t("ciclo_card_cycle_day")}
                </Text>
                <View className="items-center justify-center">
                  <CycleProgressRing
                    day={stats.currentCycleDay}
                    totalDays={stats.medianCycleLength}
                    accentColor={accentColor}
                    periodFill={theme.periodFill}
                    isDark={surfaceDark}
                    size={58}
                  />
                  <Text
                    className="text-lg font-black absolute"
                    style={{ color: theme.textPrimary }}
                  >
                    {stats.currentCycleDay}
                  </Text>
                </View>
              </View>

              {settings.showFertileWindow && stats.fertileStartDate && (
                <View className="w-32 bg-sky-50/80 dark:bg-sky-950/30 rounded-2xl p-3.5 border border-sky-200/80 dark:border-sky-900/60 justify-between">
                  <View>
                    <Text className="text-xs font-black text-zinc-900 dark:text-white">
                      {stats.fertileStartDate.slice(5)}
                    </Text>
                    <Text className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {t("ciclo_card_next_fertile")}
                    </Text>
                  </View>
                  <View className="self-end mt-2 w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-900/50 items-center justify-center">
                    <Moon size={15} color="#0284C7" />
                  </View>
                </View>
              )}

              {settings.showFertileWindow && stats.ovulationDate && (
                <View className="w-32 bg-indigo-50/80 dark:bg-indigo-950/30 rounded-2xl p-3.5 border border-indigo-200/80 dark:border-indigo-900/60 justify-between">
                  <View>
                    <Text className="text-xs font-black text-zinc-900 dark:text-white">
                      {stats.ovulationDate.slice(5)}
                    </Text>
                    <Text className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {t("ciclo_legend_ovulation")}
                    </Text>
                  </View>
                  <View className="self-end mt-2 w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 items-center justify-center">
                    <FullMoonIcon size={18} color="#4F46E5" />
                  </View>
                </View>
              )}

              {stats.nextPeriodMinDate && (
                <View className="w-32 bg-rose-50/70 dark:bg-rose-950/30 rounded-2xl p-3.5 border border-rose-200/80 dark:border-rose-900/60 justify-between">
                  <View>
                    <Text className="text-xs font-black text-zinc-900 dark:text-white">
                      {stats.nextPeriodMinDate.slice(5)}
                    </Text>
                    <Text className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {t("ciclo_card_next_period")}
                    </Text>
                  </View>
                  <View className="self-end mt-2 w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-900/50 items-center justify-center">
                    <Calendar size={15} color={theme.periodFill} />
                  </View>
                </View>
              )}
            </ScrollView>
          )}
            </>
          )}

          {/* Unified Today's Log Summary Card (eliminates redundant symptom list on Today) */}
          <TouchableOpacity
            onPress={() => setDailyLogDate(today)}
            className="rounded-2xl p-4 border mb-4"
            style={{
              backgroundColor: theme.surfaceBg,
              borderColor: theme.border,
            }}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-1 me-3">
                <Text
                  className="text-sm font-black text-start"
                  style={{ color: theme.textPrimary }}
                >
                  {t("ciclo_how_feel_today")}
                </Text>
                <Text
                  className="text-xs mt-0.5 text-start"
                  style={{ color: theme.textMuted }}
                >
                  {t("ciclo_open_daily_log_hint")}
                </Text>
              </View>
              <View
                className="w-10 h-10 rounded-full items-center justify-center"
                style={{ backgroundColor: accentColor }}
              >
                <Plus size={20} color="#ffffff" strokeWidth={3} />
              </View>
            </View>

            {(todayLog.flow !== "none" ||
              todayLog.symptoms.length > 0 ||
              (todayLog.waterMl || 0) > 0 ||
              Boolean(todayLog.cervicalMucus) ||
              todayLog.note.trim().length > 0) && (
              <View className="flex-row flex-wrap gap-1.5 mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                {todayLog.flow !== "none" && (
                  <View
                    className="flex-row items-center px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: theme.periodSoft }}
                  >
                    <FlowDropIcon
                      flow={todayLog.flow}
                      color={theme.periodFill}
                      size={13}
                    />
                    <Text
                      className="text-[11px] font-bold ms-1"
                      style={{ color: theme.periodText }}
                    >
                      {t(`ciclo_flow_${todayLog.flow}`)}
                    </Text>
                  </View>
                )}
                {todayLog.symptoms.slice(0, 5).map((sym) => (
                  <View
                    key={sym}
                    className="px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: theme.accentSoft }}
                  >
                    <Text
                      className="text-[11px] font-semibold"
                      style={{ color: accentColor }}
                    >
                      {t(`ciclo_sym_${sym}`)}
                    </Text>
                  </View>
                ))}
                {todayLog.symptoms.length > 5 && (
                  <View className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <Text className="text-[11px] font-bold text-zinc-500">
                      +{todayLog.symptoms.length - 5}
                    </Text>
                  </View>
                )}
                {(todayLog.waterMl || 0) > 0 && (
                  <View className="flex-row items-center px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/50">
                    <GlassWater size={12} color="#0284C7" />
                    <Text className="text-[11px] font-bold text-sky-700 dark:text-sky-300 ms-1">
                      {todayLog.waterMl} ml
                    </Text>
                  </View>
                )}
              </View>
            )}
          </TouchableOpacity>

          {/* Subtle Medical Disclaimer */}
          <Text className="text-[11px] text-zinc-500 dark:text-zinc-500 text-center px-2 leading-4">
            {t("ciclo_medical_disclaimer")}
          </Text>
        </ScrollView>
      )}

      {/* TAB 2: CALENDAR */}
      {activeTab === "calendar" && (
        <CalendarTab
          dayLogs={dayLogs}
          stats={stats}
          showFertileWindow={settings.showFertileWindow}
          lutealPhaseLength={settings.lutealPhaseLength}
          weekStartsOnMonday={settings.weekStartsOnMonday}
          pregnancyMode={settings.pregnancyMode}
          pregnancyDueDate={pregnancyProgress?.dueDate || null}
          hiddenSymptomGroups={settings.hiddenSymptomGroups}
          theme={theme}
          onSetFlow={setDayFlow}
          onToggleSymptom={toggleDaySymptom}
          onSetNote={setDayNote}
          onOpenAudit={() => setAuditOpen(true)}
          onOpenDailyLog={(d) => setDailyLogDate(d)}
        />
      )}

      {/* TAB 3: HISTORY & MEDICAL PDF */}
      {activeTab === "history" && (
        <HistoryMedicalTab
          stats={stats}
          dayLogs={dayLogs}
          lutealPhaseLength={settings.lutealPhaseLength}
          theme={theme}
          onToggleExclude={toggleExcludeCycle}
          onOpenAudit={() => setAuditOpen(true)}
        />
      )}

      {/* Encrypted Backup Passphrase Modal */}
      <Modal
        visible={Boolean(cryptoModal)}
        transparent
        animationType="slide"
        onRequestClose={() => setCryptoModal(null)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white dark:bg-zinc-900 rounded-t-3xl p-5 pb-14">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Shield size={18} color={accentColor} />
                <Text className="text-base font-black text-zinc-900 dark:text-white ms-2">
                  {cryptoModal === "export"
                    ? t("ciclo_export_encrypted")
                    : t("ciclo_import_encrypted")}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setCryptoModal(null)}
                className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
              >
                <X size={16} color="#71717a" />
              </TouchableOpacity>
            </View>
            <Text className="text-xs text-zinc-500 dark:text-zinc-400 mb-3 text-start">
              {t("ciclo_crypto_desc")}
            </Text>
            <TextInput
              value={passphrase}
              onChangeText={setPassphrase}
              secureTextEntry
              placeholder={t("ciclo_passphrase_placeholder")}
              placeholderTextColor="#a1a1aa"
              className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3.5 py-3 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 mb-4 text-start"
            />
            <TouchableOpacity
              disabled={busyCrypto}
              onPress={handleConfirmCrypto}
              className="py-3.5 rounded-xl items-center"
              style={{
                backgroundColor: accentColor,
                opacity: busyCrypto ? 0.6 : 1,
              }}
            >
              <Text className="text-sm font-bold text-white">
                {busyCrypto ? t("ciclo_processing") : t("ciclo_confirm")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <QuickHelpModal
        visible={helpOpen}
        accentColor={accentColor}
        onClose={() => setHelpOpen(false)}
      />

      <OnboardingModal
        visible={hydrated && !locked && !settings.onboardingCompleted}
        accentColor={accentColor}
        accentSoft={theme.accentSoft}
        periodFill={theme.periodFill}
        onComplete={(params) => seedInitialPeriod(params)}
        onSkipAll={() => updateSettings({ onboardingCompleted: true })}
      />

      <PeriodAuditModal
        visible={auditOpen}
        dayLogs={dayLogs}
        cycleDayMap={cycleDayMap}
        weekStartsOnMonday={settings.weekStartsOnMonday}
        theme={theme}
        onSave={(toAdd, toRemove) => batchUpdatePeriodDates(toAdd, toRemove)}
        onClose={() => setAuditOpen(false)}
      />

      <DailyLogModal
        visible={Boolean(dailyLogDate)}
        initialDate={dailyLogDate || today}
        dayLogs={dayLogs}
        hiddenSymptomGroups={settings.hiddenSymptomGroups}
        visibleModules={settings.visibleModules}
        waterGoalMl={settings.waterGoalMl}
        theme={theme}
        onSetFlow={setDayFlow}
        onStartPeriodBlock={startPeriodBlock}
        onEndPeriodOnDate={endPeriodOnDate}
        onPatchDayLog={patchDayLog}
        onToggleSymptom={toggleDaySymptom}
        onToggleBreastExam={toggleBreastExamOption}
        onOpenAudit={() => setAuditOpen(true)}
        onClose={() => setDailyLogDate(null)}
      />

      <SettingsModal4All
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        appName={t("ciclo_app_name")}
        appSlug="ciclo-4all"
        appVersion="1.1.0"
        accentColor={accentColor}
        i18nInstance={i18n}
        appSpecificSection={
          <View className="gap-2.5">
            {/* 7 Color Themes */}
            <View className="px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2.5 text-start">
                {t("ciclo_setting_theme")}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {CYCLE_THEMES.map((th) => {
                  const selected = settings.themeId === th.id;
                  return (
                    <TouchableOpacity
                      key={th.id}
                      onPress={() => updateSettings({ themeId: th.id })}
                      className="flex-row items-center px-2.5 py-1.5 rounded-full border"
                      style={{
                        backgroundColor: selected
                          ? theme.accentSoft
                          : isDark
                            ? "#27272a"
                            : "#fafafa",
                        borderColor: selected
                          ? th.swatch
                          : isDark
                            ? "#3f3f46"
                            : "#e4e4e7",
                      }}
                    >
                      <View
                        className="w-3.5 h-3.5 rounded-full me-1.5"
                        style={{ backgroundColor: th.swatch }}
                      />
                      <Text
                        className="text-xs font-bold"
                        style={{
                          color: selected
                            ? accentColor
                            : isDark
                              ? "#d4d4d8"
                              : "#3f3f46",
                        }}
                      >
                        {t(th.labelKey)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Lightweight Pregnancy Mode */}
            <View className="px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 gap-2.5">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-semibold text-zinc-900 dark:text-white flex-1 me-2 text-start">
                  {t("ciclo_preg_mode")}
                </Text>
                <Switch
                  value={settings.pregnancyMode}
                  onValueChange={(v) =>
                    updateSettings({
                      pregnancyMode: v,
                      pregnancyStartDate: v
                        ? settings.pregnancyStartDate ||
                          stats.activeCycle?.startDate ||
                          today
                        : settings.pregnancyStartDate,
                    })
                  }
                  trackColor={{ false: "#d4d4d8", true: accentColor }}
                />
              </View>
              {settings.pregnancyMode && pregnancyProgress && (
                <View className="flex-row items-center justify-between pt-1">
                  <Text className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex-1 me-2 text-start">
                    {t("ciclo_preg_due_date", { date: pregnancyProgress.dueDate })}
                  </Text>
                  <View className="flex-row items-center gap-1.5">
                    <TouchableOpacity
                      onPress={() =>
                        updateSettings({
                          pregnancyStartDate: addDays(
                            pregnancyProgress.lmpDate,
                            -7
                          ),
                        })
                      }
                      className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                    >
                      <Text className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                        -1s
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        updateSettings({
                          pregnancyStartDate: addDays(
                            pregnancyProgress.lmpDate,
                            7
                          ),
                        })
                      }
                      className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                    >
                      <Text className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                        +1s
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* Prediction Parameters (Period, Cycle, Luteal Phase, Auto-adjust) */}
            <View className="px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 gap-2.5">
              <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400 text-start">
                {t("ciclo_setting_prediction")}
              </Text>

              {(
                [
                  {
                    label: t("ciclo_setting_period_len"),
                    value: settings.defaultPeriodLength,
                    min: 2,
                    max: 10,
                    onChange: (v: number) =>
                      updateSettings({ defaultPeriodLength: v }),
                  },
                  {
                    label: t("ciclo_setting_cycle_len"),
                    value: settings.defaultCycleLength,
                    min: 21,
                    max: 45,
                    onChange: (v: number) =>
                      updateSettings({ defaultCycleLength: v }),
                  },
                  {
                    label: t("ciclo_setting_luteal_len"),
                    value: settings.lutealPhaseLength,
                    min: 10,
                    max: 18,
                    onChange: (v: number) =>
                      updateSettings({ lutealPhaseLength: v }),
                  },
                ] as const
              ).map((row) => (
                <View
                  key={row.label}
                  className="flex-row items-center justify-between"
                >
                  <Text className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex-1 me-2 text-start">
                    {row.label}
                  </Text>
                  <View className="flex-row items-center gap-2">
                    <TouchableOpacity
                      onPress={() =>
                        row.onChange(Math.max(row.min, row.value - 1))
                      }
                      className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
                    >
                      <Minus size={14} color={accentColor} />
                    </TouchableOpacity>
                    <Text className="text-xs font-black text-zinc-900 dark:text-white w-12 text-center">
                      {row.value} {t("ciclo_days_short")}
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        row.onChange(Math.min(row.max, row.value + 1))
                      }
                      className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
                    >
                      <Plus size={14} color={accentColor} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              <View className="flex-row items-center justify-between pt-1">
                <Text className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex-1 me-2 text-start">
                  {t("ciclo_setting_auto_adjust")}
                </Text>
                <Switch
                  value={settings.autoAdjustPrediction}
                  onValueChange={(v) =>
                    updateSettings({ autoAdjustPrediction: v })
                  }
                  trackColor={{ false: "#d4d4d8", true: accentColor }}
                />
              </View>

              <View className="flex-row items-center justify-between">
                <Text className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex-1 me-2 text-start">
                  {t("ciclo_setting_week_monday")}
                </Text>
                <Switch
                  value={settings.weekStartsOnMonday}
                  onValueChange={(v) =>
                    updateSettings({ weekStartsOnMonday: v })
                  }
                  trackColor={{ false: "#d4d4d8", true: accentColor }}
                />
              </View>
            </View>

            <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <Text className="text-sm font-semibold text-zinc-900 dark:text-white flex-1 me-2 text-start">
                {t("ciclo_setting_fertile")}
              </Text>
              <Switch
                value={settings.showFertileWindow}
                onValueChange={(v) => updateSettings({ showFertileWindow: v })}
                trackColor={{ false: "#d4d4d8", true: accentColor }}
              />
            </View>
            <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <Text className="text-sm font-semibold text-zinc-900 dark:text-white flex-1 me-2 text-start">
                {t("ciclo_setting_biometric")}
              </Text>
              <Switch
                value={settings.biometricLock}
                onValueChange={(v) => updateSettings({ biometricLock: v })}
                trackColor={{ false: "#d4d4d8", true: accentColor }}
              />
            </View>
            <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <Text className="text-sm font-semibold text-zinc-900 dark:text-white flex-1 me-2 text-start">
                {t("ciclo_setting_flag_secure")}
              </Text>
              <Switch
                value={settings.flagSecure}
                onValueChange={(v) => updateSettings({ flagSecure: v })}
                trackColor={{ false: "#d4d4d8", true: accentColor }}
              />
            </View>

            {/* Optional Discreet Local Reminder */}
            <View className="px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 gap-2.5">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-semibold text-zinc-900 dark:text-white flex-1 me-2 text-start">
                  {t("ciclo_rem_enable")}
                </Text>
                <Switch
                  value={settings.reminderEnabled}
                  onValueChange={(v) => updateSettings({ reminderEnabled: v })}
                  trackColor={{ false: "#d4d4d8", true: accentColor }}
                />
              </View>
              {settings.reminderEnabled && (
                <>
                  <View className="flex-row items-center gap-2">
                    {[1, 2, 3].map((d) => {
                      const active = settings.reminderDaysBefore === d;
                      return (
                        <TouchableOpacity
                          key={d}
                          onPress={() =>
                            updateSettings({ reminderDaysBefore: d })
                          }
                          className="flex-1 py-1.5 rounded-lg border items-center"
                          style={
                            active
                              ? { backgroundColor: accentColor, borderColor: accentColor }
                              : {
                                  backgroundColor: isDark ? "#27272a" : "#fafafa",
                                  borderColor: isDark ? "#3f3f46" : "#e4e4e7",
                                }
                          }
                        >
                          <Text
                            className={`text-xs font-bold ${
                              active
                                ? "text-white"
                                : "text-zinc-700 dark:text-zinc-300"
                            }`}
                          >
                            {t("ciclo_rem_days_before", { days: d })}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <TextInput
                    value={settings.reminderText}
                    onChangeText={(v) => updateSettings({ reminderText: v })}
                    placeholder={t("ciclo_rem_default_text")}
                    placeholderTextColor="#a1a1aa"
                    className="bg-zinc-50 dark:bg-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                  />
                </>
              )}
            </View>

            {/* Optional Tracking Modules (Show / Hide) */}
            <View className="px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2 text-start">
                {t("ciclo_setting_modules")}
              </Text>
              <View className="flex-row flex-wrap gap-1.5">
                {(
                  [
                    { key: "mucus", label: "ciclo_mod_mucus" },
                    { key: "water", label: "ciclo_mod_water" },
                    { key: "vitals", label: "ciclo_mod_vitals" },
                    { key: "tests", label: "ciclo_mod_tests" },
                    { key: "intimacy", label: "ciclo_mod_intimacy" },
                    { key: "breastExam", label: "ciclo_mod_breast_exam" },
                  ] as { key: keyof CycleVisibleModules; label: string }[]
                ).map((m) => {
                  const visible = settings.visibleModules[m.key];
                  return (
                    <TouchableOpacity
                      key={m.key}
                      onPress={() => toggleVisibleModule(m.key)}
                      className="px-3 py-1.5 rounded-full border"
                      style={
                        visible
                          ? { backgroundColor: accentColor, borderColor: accentColor }
                          : {
                              backgroundColor: isDark ? "#27272a" : "#f4f4f5",
                              borderColor: isDark ? "#3f3f46" : "#d4d4d8",
                            }
                      }
                    >
                      <Text
                        className={`text-xs font-bold ${
                          visible
                            ? "text-white"
                            : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        {t(m.label)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Hideable symptom categories */}
            <View className="px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2 text-start">
                {t("ciclo_setting_visible_groups")}
              </Text>
              <View className="flex-row flex-wrap gap-1.5">
                {(Object.keys(SYMPTOM_CATALOG) as SymptomGroup[]).map((g) => {
                  const visible = !settings.hiddenSymptomGroups.includes(g);
                  return (
                    <TouchableOpacity
                      key={g}
                      onPress={() => toggleHiddenSymptomGroup(g)}
                      className="px-3 py-1.5 rounded-full border"
                      style={
                        visible
                          ? { backgroundColor: accentColor, borderColor: accentColor }
                          : {
                              backgroundColor: isDark ? "#27272a" : "#f4f4f5",
                              borderColor: isDark ? "#3f3f46" : "#d4d4d8",
                            }
                      }
                    >
                      <Text
                        className={`text-xs font-bold ${
                          visible
                            ? "text-white"
                            : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        {t(`ciclo_grp_${g}`)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <TouchableOpacity
              onPress={() => {
                setSettingsOpen(false);
                setCryptoModal("export");
              }}
              className="flex-row items-center px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800"
            >
              <Download size={16} color={accentColor} />
              <Text className="text-sm font-semibold text-zinc-900 dark:text-white ms-3">
                {t("ciclo_export_encrypted")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleStartImportEncrypted}
              className="flex-row items-center px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800"
            >
              <Upload size={16} color={accentColor} />
              <Text className="text-sm font-semibold text-zinc-900 dark:text-white ms-3">
                {t("ciclo_import_encrypted")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleEmergencyWipe}
              className="flex-row items-center px-4 py-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-900"
            >
              <Trash2 size={16} color="#ef4444" />
              <Text className="text-sm font-bold text-rose-600 dark:text-rose-400 ms-3">
                {t("ciclo_wipe_btn")}
              </Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

