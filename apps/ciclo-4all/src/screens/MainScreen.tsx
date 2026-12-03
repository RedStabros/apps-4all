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
} from "lucide-react-native";
import { useCycleStore } from "../store/useCycleStore";
import {
  computeCycleStats,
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
import { buildCycleWidgetPayload, syncCycleWidget } from "../utils/widgetSync";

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
  const accentColor = colorScheme === "dark" ? "#2DD4BF" : "#0F766E";

  const {
    dayLogs,
    excludedCycleStarts,
    settings,
    hydrated,
    hydrate,
    togglePeriodToday,
    setDayFlow,
    toggleDaySymptom,
    setDayNote,
    toggleExcludeCycle,
    updateSettings,
    toggleHiddenSymptomGroup,
    getSerializableState,
    restoreFromBackup,
    wipeAllData,
  } = useCycleStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>("today");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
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
        today
      ),
    [dayLogs, excludedCycleStarts, settings, today]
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
    if (!settings.reminderEnabled || !stats.nextPeriodMinDate) {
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

  const visibleGroups = (
    Object.keys(SYMPTOM_CATALOG) as SymptomGroup[]
  ).filter((g) => !settings.hiddenSymptomGroups.includes(g));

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
        className="flex-1 bg-zinc-50 dark:bg-zinc-950 items-center justify-center"
      >
        <Moon size={32} color={accentColor} />
      </SafeAreaView>
    );
  }

  if (locked) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-zinc-50 dark:bg-zinc-950 items-center justify-center px-6"
      >
        <View className="w-16 h-16 rounded-2xl bg-teal-50 dark:bg-teal-950/60 items-center justify-center mb-4">
          <Lock size={30} color={accentColor} />
        </View>
        <Text className="text-lg font-black text-zinc-900 dark:text-white mb-2">
          {t("ciclo_app_name")}
        </Text>
        <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-center mb-6">
          {t("ciclo_locked_desc")}
        </Text>
        <TouchableOpacity
          onPress={authenticateUser}
          className="px-6 py-3 rounded-xl bg-teal-700 dark:bg-teal-500"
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
      className="flex-1 bg-zinc-50 dark:bg-zinc-950"
    >
      {/* Header */}
      <View className="px-4 pt-2 pb-3 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center flex-1 me-2">
            <View className="w-9 h-9 rounded-xl bg-teal-700 dark:bg-teal-500 items-center justify-center me-3">
              <Moon size={19} color="#ffffff" />
            </View>
            <View className="flex-1">
              <Text className="text-base font-black text-zinc-900 dark:text-white text-start">
                {t("ciclo_app_name")}
              </Text>
              <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-start">
                {t("ciclo_private_subtitle")}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => setHelpOpen(true)}
              className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
            >
              <HelpCircle size={18} color="#71717a" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSettingsOpen(true)}
              className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
            >
              <Settings size={18} color="#71717a" />
            </TouchableOpacity>
          </View>
        </View>

        {/* 3 Clean Tabs */}
        <View className="flex-row bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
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
                className={`flex-1 py-2 rounded-lg items-center ${
                  active ? "bg-white dark:bg-zinc-900 shadow-sm" : ""
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    active
                      ? "text-teal-700 dark:text-teal-400"
                      : "text-zinc-500 dark:text-zinc-400"
                  }`}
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
          {/* Cycle Status Card */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-zinc-200 dark:border-zinc-800 mb-4">
            <Text className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-1 text-start">
              {today}
            </Text>
            <Text className="text-2xl font-black text-zinc-900 dark:text-white text-start">
              {stats.currentCycleDay
                ? t("ciclo_day_number", { day: stats.currentCycleDay })
                : t("ciclo_no_data_yet")}
            </Text>
            {stats.nextPeriodMinDate && (
              <Text className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 text-start">
                {stats.nextPeriodMaxDate &&
                stats.nextPeriodMaxDate !== stats.nextPeriodMinDate
                  ? t("ciclo_next_range", {
                      min: stats.nextPeriodMinDate,
                      max: stats.nextPeriodMaxDate,
                    })
                  : t("ciclo_next_single", { date: stats.nextPeriodMinDate })}
              </Text>
            )}

            {/* 1-Tap Period Button */}
            <TouchableOpacity
              onPress={togglePeriodToday}
              className={`mt-4 py-3.5 rounded-xl flex-row items-center justify-center ${
                stats.isOnPeriodToday
                  ? "bg-zinc-200 dark:bg-zinc-800"
                  : "bg-teal-700 dark:bg-teal-500"
              }`}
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
          </View>

          {/* Flow Intensity + Spotting (separated) */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-4">
            <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2.5 text-start">
              {t("ciclo_flow_heading")}
            </Text>
            <View className="flex-row flex-wrap gap-1.5">
              {FLOW_OPTIONS.map((f) => {
                const active = todayLog.flow === f;
                return (
                  <TouchableOpacity
                    key={f}
                    onPress={() => setDayFlow(today, f)}
                    className={`px-3 py-2 rounded-xl border ${
                      active
                        ? "bg-teal-700 dark:bg-teal-500 border-teal-700 dark:border-teal-500"
                        : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active
                          ? "text-white"
                          : "text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {t(`ciclo_flow_${f}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Symptoms & Brief Note */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-4 gap-3.5">
            {visibleGroups.map((group) => (
              <View key={group}>
                <Text className="text-[11px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
                  {t(`ciclo_grp_${group}`)}
                </Text>
                <View className="flex-row flex-wrap gap-1.5">
                  {SYMPTOM_CATALOG[group].map((sym) => {
                    const active = todayLog.symptoms.includes(sym);
                    return (
                      <TouchableOpacity
                        key={sym}
                        onPress={() => toggleDaySymptom(today, sym)}
                        className={`px-3 py-1.5 rounded-full border ${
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
              value={todayLog.note}
              onChangeText={(v) => setDayNote(today, v)}
              placeholder={t("ciclo_note_placeholder")}
              placeholderTextColor="#a1a1aa"
              className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
            />
          </View>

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
          hiddenSymptomGroups={settings.hiddenSymptomGroups}
          accentColor={accentColor}
          onSetFlow={setDayFlow}
          onToggleSymptom={toggleDaySymptom}
          onSetNote={setDayNote}
        />
      )}

      {/* TAB 3: HISTORY & MEDICAL PDF */}
      {activeTab === "history" && (
        <HistoryMedicalTab
          stats={stats}
          dayLogs={dayLogs}
          accentColor={accentColor}
          onToggleExclude={toggleExcludeCycle}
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
              className="py-3.5 rounded-xl bg-teal-700 dark:bg-teal-500 items-center"
              style={{ opacity: busyCrypto ? 0.6 : 1 }}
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

      <SettingsModal4All
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        appName={t("ciclo_app_name")}
        appSlug="ciclo-4all"
        appVersion="1.0.0"
        accentColor={accentColor}
        i18nInstance={i18n}
        appSpecificSection={
          <View className="gap-2.5">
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
                          className={`flex-1 py-1.5 rounded-lg border items-center ${
                            active
                              ? "bg-teal-700 border-teal-700"
                              : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                          }`}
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
                      className={`px-3 py-1.5 rounded-full border ${
                        visible
                          ? "bg-teal-700 border-teal-700"
                          : "bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700"
                      }`}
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

