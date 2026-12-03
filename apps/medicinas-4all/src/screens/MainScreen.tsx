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
  AppState,
  NativeModules,
  Platform,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import { SettingsModal4All } from "@apps4all/ui-components";
import * as LocalAuthentication from "expo-local-authentication";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import * as DocumentPicker from "expo-document-picker";
import {
  Pill,
  Settings,
  Plus,
  Users,
  Check,
  Clock,
  Eye,
  Lock,
  FileDown,
  Shield,
  Download,
  Upload,
  Edit3,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react-native";
import {
  useMedStore,
  Medication,
} from "../store/useMedStore";
import {
  todayDateKey,
  getTimeBand,
  nextTriggerTimestamp,
  stableAlarmId,
  formatElapsedSince,
  TimeBand,
} from "../utils/medScheduler";
import { encryptMedBackup, decryptMedBackup } from "../utils/medCrypto";
import { generateEmergencyCardHtml } from "../utils/emergencyPdfGenerator";
import { formatMedTime } from "../utils/timeFormat";
import { PatientProfileModal } from "../components/PatientProfileModal";
import { MedEditorModal } from "../components/MedEditorModal";
import { AppointmentsTab } from "../components/AppointmentsTab";
import { MedicalDocsTab } from "../components/MedicalDocsTab";
import {
  buildMedWidgetPayload,
  syncMedWidget,
  consumeMedWidgetPendingTaken,
  consumeMedWidgetInitialTab,
} from "../utils/widgetSync";

type ActiveTab = "today" | "meds" | "appts" | "docs";

export default function MainScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const accentColor = colorScheme === "dark" ? "#2DD4BF" : "#0F766E";

  const {
    patients,
    activePatientId,
    medications,
    doseLogs,
    appointments,
    medicalDocs,
    settings,
    hydrated,
    hydrate,
    selectPatient,
    upsertPatient,
    deletePatient,
    upsertMedication,
    deleteMedication,
    logDose,
    upsertAppointment,
    deleteAppointment,
    addMedicalDocs,
    assignDocToPatient,
    deleteMedicalDoc,
    updateSettings,
    getSerializableBackup,
    restoreFromBackup,
  } = useMedStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>("today");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [patientsModalOpen, setPatientsModalOpen] = useState(false);
  const [medEditorOpen, setMedEditorOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);
  const [locked, setLocked] = useState(false);
  const [cryptoModal, setCryptoModal] = useState<"export" | "import" | null>(
    null
  );
  const [passphrase, setPassphrase] = useState("");
  const [pendingImport, setPendingImport] = useState("");
  const [exportingPdf, setExportingPdf] = useState(false);

  const today = todayDateKey();

  useEffect(() => {
    hydrate(t("med_default_patient"));
  }, [hydrate, t]);

  useEffect(() => {
    if (!hydrated || Platform.OS !== "android") return;
    NativeModules.MedNative4All?.setFlagSecure?.(settings.flagSecure);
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
        promptMessage: t("med_unlock_prompt"),
      });
      if (res.success) setLocked(false);
    } catch {
      // Keep locked
    }
  };

  // Receive PDF / image medical documents shared from WhatsApp / EPS / Files
  useEffect(() => {
    if (!hydrated || Platform.OS !== "android") return;
    const checkShared = async () => {
      try {
        const mod = NativeModules.MedNative4All;
        if (!mod?.getSharedMedicalFiles) return;
        const incoming: {
          uri: string;
          name: string;
          mimeType: string;
          size: number;
        }[] = await mod.getSharedMedicalFiles();
        if (!Array.isArray(incoming) || incoming.length === 0) return;

        // If 1 patient -> assign directly; if >1 -> send to Unassigned ("Sin asignar")
        const targetPatientId =
          patients.length === 1 ? patients[0].id : null;
        const docs = incoming.map((f) => ({
          id: `mdoc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          patientId: targetPatientId,
          name: f.name || "Documento.pdf",
          category: "prescription" as const,
          localUri: f.uri,
          mimeType: f.mimeType || "application/pdf",
          sizeBytes: f.size || 0,
          addedAt: Date.now(),
        }));
        addMedicalDocs(docs);
        setActiveTab("docs");
        Alert.alert(
          t("med_app_name"),
          targetPatientId
            ? t("med_shared_assigned", { count: docs.length })
            : t("med_shared_unassigned", { count: docs.length })
        );
      } catch {
        // Non-fatal
      }
    };
    checkShared();
    const syncWidgetInteractions = async () => {
      await consumeMedWidgetPendingTaken(logDose);
      const initialTab = await consumeMedWidgetInitialTab();
      if (initialTab) setActiveTab(initialTab);
    };
    syncWidgetInteractions();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") {
        checkShared();
        syncWidgetInteractions();
      }
    });
    return () => sub.remove();
  }, [hydrated, patients, addMedicalDocs, logDose, t]);

  // Keep native Android Home Screen Widget synced with today's doses & this week's appointments
  useEffect(() => {
    if (!hydrated || Platform.OS !== "android") return;
    const payload = buildMedWidgetPayload({
      patients,
      medications,
      doseLogs,
      appointments,
      settings,
      today,
      t,
    });
    syncMedWidget(payload);
  }, [hydrated, patients, medications, doseLogs, appointments, settings, today, t]);

  // Schedule native Android alarms for active medications & appointments
  useEffect(() => {
    if (!hydrated || Platform.OS !== "android") return;
    const mod = NativeModules.MedNative4All;
    if (!mod?.scheduleAlarm) return;
    const patientMap = new Map(patients.map((p) => [p.id, p.name]));

    for (const m of medications) {
      if (!m.active || m.scheduleType === "prn") continue;
      const pName = patientMap.get(m.patientId) || "";
      for (const hhmm of m.times) {
        const triggerMs = nextTriggerTimestamp(hhmm);
        const alarmId = stableAlarmId(`med_${m.id}_${hhmm}`);
        mod.scheduleAlarm(
          alarmId,
          triggerMs,
          `${pName ? `${pName}: ` : ""}${m.name}`,
          `${m.dosage} · ${t(`med_food_${m.foodInstruction}`)}`
        );
      }
    }

    for (const a of appointments) {
      const [y, mo, d] = a.date.split("-").map(Number);
      const [h, mi] = (a.time || "09:00").split(":").map(Number);
      if (!y || !mo || !d) continue;
      const dt = new Date(y, mo - 1, d, h || 9, mi || 0, 0, 0);
      const alertMs = dt.getTime() - (a.alertHoursBefore || 2) * 3600 * 1000;
      if (alertMs > Date.now()) {
        const pName = patientMap.get(a.patientId) || "";
        mod.scheduleAlarm(
          stableAlarmId(`appt_${a.id}`),
          alertMs,
          `${pName ? `${pName}: ` : ""}${a.title}`,
          `${a.date} ${a.time}${a.location ? ` · ${a.location}` : ""}`
        );
      }
    }
  }, [hydrated, medications, appointments, patients, t]);

  const activePatient = useMemo(
    () => patients.find((p) => p.id === activePatientId) || patients[0],
    [patients, activePatientId]
  );

  const patientMeds = useMemo(
    () => medications.filter((m) => m.patientId === activePatient?.id),
    [medications, activePatient]
  );

  const patientAppts = useMemo(
    () => appointments.filter((a) => a.patientId === activePatient?.id),
    [appointments, activePatient]
  );

  const todayDoses = useMemo(() => {
    const items: {
      key: string;
      med: Medication;
      time: string;
      band: TimeBand;
      status?: "taken" | "skipped" | "snoozed";
    }[] = [];
    for (const med of patientMeds) {
      if (!med.active || med.scheduleType === "prn") continue;
      for (const time of med.times) {
        const latestLog = doseLogs.find(
          (l) =>
            l.medId === med.id &&
            l.dateKey === today &&
            l.scheduledTime === time
        );
        items.push({
          key: `${med.id}_${time}`,
          med,
          time,
          band: getTimeBand(time),
          status: latestLog?.status,
        });
      }
    }
    return items.sort((a, b) => a.time.localeCompare(b.time));
  }, [patientMeds, doseLogs, today]);

  const prnMeds = useMemo(
    () => patientMeds.filter((m) => m.active && m.scheduleType === "prn"),
    [patientMeds]
  );

  const handleSnooze15 = (med: Medication, time: string) => {
    if (!activePatient) return;
    logDose(med.id, activePatient.id, today, time, "snoozed");
    if (Platform.OS === "android") {
      NativeModules.MedNative4All?.scheduleAlarm?.(
        stableAlarmId(`snooze_${med.id}_${Date.now()}`),
        Date.now() + 15 * 60 * 1000,
        `${activePatient.name}: ${med.name}`,
        `${med.dosage} (+15 min)`
      );
    }
    Alert.alert(t("med_app_name"), t("med_snoozed_15_msg"));
  };

  const handleExportEmergencyPdf = async () => {
    if (!activePatient) return;
    setExportingPdf(true);
    try {
      const html = generateEmergencyCardHtml(
        activePatient,
        patientMeds,
        patientAppts,
        {
          title: t("med_pdf_title"),
          generated: t("med_pdf_generated"),
          bloodType: t("med_blood_type_label"),
          insurance: t("med_insurance_label"),
          birthDate: t("med_birth_date_label"),
          doctor: t("med_doctor_label"),
          emergencyContact: t("med_emergency_label"),
          allergies: t("med_allergies_label"),
          conditions: t("med_conditions_label"),
          medsHeading: t("med_tab_meds"),
          colMed: t("med_col_med"),
          colDose: t("med_col_dose"),
          colSchedule: t("med_col_schedule"),
          colFood: t("med_col_food"),
          apptsHeading: t("med_tab_appts"),
          prnLabel: t("med_sched_prn"),
          disclaimer: t("med_medical_disclaimer"),
          foodLabel: (f) => t(`med_food_${f}`),
        },
        i18n.language,
        Boolean(settings.use24Hour)
      );
      const { uri } = await Print.printToFileAsync({ html });
      const safe = activePatient.name
        .replace(/[^a-zA-Z0-9_\-\s]/g, "")
        .trim()
        .replace(/\s+/g, "_");
      const target = `${FileSystem.cacheDirectory}Ficha_Medica_${safe || "Paciente"}.pdf`;
      await FileSystem.copyAsync({ from: uri, to: target });
      await Sharing.shareAsync(target, {
        mimeType: "application/pdf",
        dialogTitle: t("med_export_emergency_pdf"),
        UTI: "com.adobe.pdf",
      });
    } catch {
      Alert.alert(t("med_app_name"), t("med_export_error"));
    } finally {
      setExportingPdf(false);
    }
  };

  const handleConfirmCrypto = async () => {
    if (passphrase.trim().length < 4) {
      Alert.alert(t("med_app_name"), t("med_passphrase_short"));
      return;
    }
    try {
      if (cryptoModal === "export") {
        const enc = await encryptMedBackup(
          getSerializableBackup(),
          passphrase.trim()
        );
        const path = `${FileSystem.cacheDirectory}medicinas-4all-encrypted.json`;
        await FileSystem.writeAsStringAsync(path, enc, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        setCryptoModal(null);
        setPassphrase("");
        await Sharing.shareAsync(path, {
          mimeType: "application/json",
          dialogTitle: t("med_export_encrypted"),
        });
      } else if (cryptoModal === "import") {
        const plain = await decryptMedBackup(pendingImport, passphrase.trim());
        const ok = restoreFromBackup(plain);
        setCryptoModal(null);
        setPassphrase("");
        setPendingImport("");
        Alert.alert(
          t("med_app_name"),
          ok ? t("med_restore_ok") : t("med_restore_error")
        );
      }
    } catch {
      Alert.alert(t("med_app_name"), t("med_decrypt_error"));
    }
  };

  const handlePickImportEncrypted = async () => {
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["application/json", "text/plain"],
        copyToCacheDirectory: true,
      });
      if (picked.canceled || !picked.assets[0]?.uri) return;
      const content = await FileSystem.readAsStringAsync(picked.assets[0].uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      setPendingImport(content);
      setSettingsOpen(false);
      setCryptoModal("import");
    } catch {
      Alert.alert(t("med_app_name"), t("med_restore_error"));
    }
  };

  if (!hydrated || !activePatient) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-zinc-50 dark:bg-zinc-950 items-center justify-center"
      >
        <Pill size={32} color={accentColor} />
      </SafeAreaView>
    );
  }

  if (locked) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-zinc-50 dark:bg-zinc-950 items-center justify-center px-6"
      >
        <Lock size={34} color={accentColor} />
        <Text className="text-lg font-black text-zinc-900 dark:text-white mt-3 mb-4">
          {t("med_app_name")}
        </Text>
        <TouchableOpacity
          onPress={authenticateUser}
          className="px-6 py-3 rounded-xl bg-teal-700 dark:bg-teal-500"
        >
          <Text className="text-sm font-bold text-white">
            {t("med_unlock_btn")}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const senior = settings.seniorMode;
  const unassignedDocs = medicalDocs.filter((d) => d.patientId === null).length;

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1 bg-zinc-50 dark:bg-zinc-950"
    >
      {/* Header */}
      <View className="px-4 pt-2 pb-3 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <View className="flex-row items-center justify-between mb-3">
          <TouchableOpacity
            onPress={() => setPatientsModalOpen(true)}
            className="flex-row items-center flex-1 me-2"
          >
            <View className="w-9 h-9 rounded-xl bg-teal-700 dark:bg-teal-500 items-center justify-center me-3">
              <Pill size={19} color="#ffffff" />
            </View>
            <View className="flex-1">
              <Text className="text-base font-black text-zinc-900 dark:text-white text-start">
                {activePatient.name}
              </Text>
              <View className="flex-row items-center">
                <Users size={11} color={accentColor} />
                <Text className="text-xs font-semibold text-teal-700 dark:text-teal-400 ms-1 text-start">
                  {t("med_switch_patient")} ({patients.length})
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          <View className="flex-row items-center gap-1.5">
            {/* 1-Tap Senior Mode Toggle */}
            <TouchableOpacity
              onPress={() => updateSettings({ seniorMode: !senior })}
              className={`px-2.5 py-2 rounded-xl border flex-row items-center ${
                senior
                  ? "bg-teal-700 border-teal-700"
                  : "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
              }`}
            >
              <Eye size={14} color={senior ? "#ffffff" : "#71717a"} />
              <Text
                className={`text-[11px] font-black ms-1 ${
                  senior ? "text-white" : "text-zinc-700 dark:text-zinc-300"
                }`}
              >
                A+
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={exportingPdf}
              onPress={handleExportEmergencyPdf}
              className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
            >
              <FileDown size={17} color={accentColor} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setSettingsOpen(true)}
              className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
            >
              <Settings size={18} color="#71717a" />
            </TouchableOpacity>
          </View>
        </View>

        {/* 4 Tabs */}
        <View className="flex-row bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
          {(
            [
              { id: "today", label: t("med_tab_today") },
              { id: "meds", label: t("med_tab_meds") },
              { id: "appts", label: t("med_tab_appts") },
              {
                id: "docs",
                label:
                  unassignedDocs > 0
                    ? `${t("med_tab_docs")} (${unassignedDocs})`
                    : t("med_tab_docs"),
              },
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
                  numberOfLines={1}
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

      {/* TAB 1: TODAY (Normal + Senior Mode) */}
      {activeTab === "today" && (
        <ScrollView
          className="flex-1 px-4 pt-4"
          contentContainerStyle={{ paddingBottom: 56 }}
        >
          {todayDoses.length === 0 && prnMeds.length === 0 ? (
            <View className="bg-white dark:bg-zinc-900 rounded-2xl p-8 border border-zinc-200 dark:border-zinc-800 items-center mt-4">
              <Pill size={36} color="#a1a1aa" />
              <Text className="text-base font-bold text-zinc-800 dark:text-zinc-200 mt-3 text-center">
                {t("med_today_empty_title")}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setEditingMed(null);
                  setMedEditorOpen(true);
                }}
                className="mt-4 px-5 py-3 rounded-xl bg-teal-700 dark:bg-teal-500 flex-row items-center"
              >
                <Plus size={16} color="#ffffff" />
                <Text className="text-sm font-bold text-white ms-1.5">
                  {t("med_new_med")}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="gap-3">
              {todayDoses.map((item) => {
                const taken = item.status === "taken";
                const lowStock =
                  item.med.stockCount > 0 &&
                  item.med.stockCount <= item.med.lowStockThreshold;
                return (
                  <View
                    key={item.key}
                    className={`bg-white dark:bg-zinc-900 rounded-2xl p-4 border ${
                      taken
                        ? "border-emerald-300 dark:border-emerald-800 opacity-75"
                        : "border-zinc-200 dark:border-zinc-800"
                    }`}
                  >
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-row items-center flex-1 me-2">
                        <View
                          style={{ backgroundColor: item.med.pillColor }}
                          className="w-5 h-5 rounded-full border border-zinc-300 dark:border-zinc-600 me-2.5"
                        />
                        <Text
                          className={`${
                            senior ? "text-xl" : "text-base"
                          } font-black text-zinc-900 dark:text-white flex-1 text-start`}
                        >
                          {item.med.name}
                        </Text>
                      </View>
                      <Text
                        className={`${
                          senior ? "text-xl" : "text-sm"
                        } font-black text-teal-700 dark:text-teal-400`}
                      >
                        {formatMedTime(item.time, Boolean(settings.use24Hour))}
                      </Text>
                    </View>

                    <Text
                      className={`${
                        senior ? "text-base" : "text-xs"
                      } text-zinc-600 dark:text-zinc-300 mb-3 text-start`}
                    >
                      {item.med.dosage} · {t(`med_form_${item.med.pillForm}`)} ·{" "}
                      {t(`med_food_${item.med.foodInstruction}`)}
                    </Text>

                    {lowStock && (
                      <View className="flex-row items-center mb-3 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/50">
                        <AlertTriangle size={14} color="#d97706" />
                        <Text className="text-xs font-bold text-amber-700 dark:text-amber-300 ms-1.5">
                          {t("med_low_stock_warn", {
                            count: item.med.stockCount,
                          })}
                        </Text>
                      </View>
                    )}

                    {/* Giant 2 buttons in Senior Mode, clean row in normal */}
                    <View className="flex-row gap-2">
                      <TouchableOpacity
                        disabled={taken}
                        onPress={() =>
                          logDose(
                            item.med.id,
                            activePatient.id,
                            today,
                            item.time,
                            "taken"
                          )
                        }
                        className={`${
                          taken ? "flex-1" : "flex-[1.4]"
                        } px-2.5 ${
                          senior ? "py-4" : "py-2.5"
                        } rounded-xl flex-row items-center justify-center gap-1.5 ${
                          taken
                            ? "bg-emerald-600"
                            : "bg-teal-700 dark:bg-teal-500"
                        }`}
                      >
                        <Check size={senior ? 20 : 15} color="#ffffff" />
                        <Text
                          className={`${
                            senior ? "text-sm" : "text-xs"
                          } font-bold text-white text-center`}
                        >
                          {taken ? t("med_taken_done") : t("med_btn_taken")}
                        </Text>
                      </TouchableOpacity>

                      {!taken && (
                        <TouchableOpacity
                          onPress={() => handleSnooze15(item.med, item.time)}
                          className={`flex-1 px-2 ${
                            senior ? "py-4" : "py-2.5"
                          } rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex-row items-center justify-center gap-1.5`}
                        >
                          <Clock size={senior ? 18 : 14} color="#71717a" />
                          <Text
                            className={`${
                              senior ? "text-sm" : "text-xs"
                            } font-bold text-zinc-800 dark:text-zinc-200 text-center`}
                          >
                            {t("med_btn_snooze_15")}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                );
              })}

              {/* PRN ("As needed") quick log */}
              {prnMeds.length > 0 && (
                <View className="mt-2">
                  <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 px-1 text-start">
                    {t("med_sched_prn")}
                  </Text>
                  <View className="gap-2">
                    {prnMeds.map((m) => {
                      const lastPrn = doseLogs.find(
                        (l) => l.medId === m.id && l.status === "taken"
                      );
                      return (
                        <View
                          key={m.id}
                          className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 border border-zinc-200 dark:border-zinc-800 flex-row items-center justify-between"
                        >
                          <View className="flex-1 me-2">
                            <Text className="text-sm font-black text-zinc-900 dark:text-white text-start">
                              {m.name} ({m.dosage})
                            </Text>
                            <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-start">
                              {lastPrn
                                ? t("med_last_prn_ago", {
                                    elapsed: formatElapsedSince(lastPrn.loggedAt),
                                  })
                                : t("med_prn_never")}
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={() =>
                              logDose(
                                m.id,
                                activePatient.id,
                                today,
                                "PRN",
                                "taken"
                              )
                            }
                            className="px-3.5 py-2 rounded-xl bg-teal-700 dark:bg-teal-500"
                          >
                            <Text className="text-xs font-bold text-white">
                              {t("med_log_prn")}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      );
                    })}
                  </View>
                </View>
              )}
            </View>
          )}

          <Text className="text-[11px] text-zinc-500 text-center mt-6 px-2 leading-4">
            {t("med_medical_disclaimer")}
          </Text>
        </ScrollView>
      )}

      {/* TAB 2: MEDICATIONS LIST */}
      {activeTab === "meds" && (
        <ScrollView
          className="flex-1 px-4 pt-4"
          contentContainerStyle={{ paddingBottom: 56 }}
        >
          <TouchableOpacity
            onPress={() => {
              setEditingMed(null);
              setMedEditorOpen(true);
            }}
            className="flex-row items-center justify-center py-3.5 rounded-2xl bg-teal-700 dark:bg-teal-500 mb-4"
          >
            <Plus size={18} color="#ffffff" />
            <Text className="text-sm font-bold text-white ms-2">
              {t("med_new_med")}
            </Text>
          </TouchableOpacity>

          <View className="gap-2.5">
            {patientMeds.map((m) => (
              <View
                key={m.id}
                className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 flex-row items-center justify-between"
              >
                <View className="flex-1 me-2">
                  <Text className="text-sm font-black text-zinc-900 dark:text-white text-start">
                    {m.name} · {m.dosage}
                  </Text>
                  <Text className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 text-start">
                    {m.scheduleType === "prn"
                      ? t("med_sched_prn")
                      : m.times.map((tm) => formatMedTime(tm, Boolean(settings.use24Hour))).join(" · ")}{" "}
                    · {t("med_stock_left", { count: m.stockCount })}
                  </Text>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <TouchableOpacity
                    onPress={() => {
                      setEditingMed(m);
                      setMedEditorOpen(true);
                    }}
                    className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Edit3 size={15} color={accentColor} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={t("med_delete_confirm_title")}
                    onPress={() =>
                      Alert.alert(
                        t("med_delete_confirm_title"),
                        t("med_delete_confirm_msg", { name: m.name }),
                        [
                          { text: t("med_cancel"), style: "cancel" },
                          {
                            text: t("med_delete_btn"),
                            style: "destructive",
                            onPress: () => deleteMedication(m.id),
                          },
                        ]
                      )
                    }
                    className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Trash2 size={15} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {/* TAB 3: APPOINTMENTS & EXAMS */}
      {activeTab === "appts" && (
        <AppointmentsTab
          patientId={activePatient.id}
          appointments={patientAppts}
          seniorMode={senior}
          use24Hour={Boolean(settings.use24Hour)}
          accentColor={accentColor}
          onAdd={upsertAppointment}
          onDelete={deleteAppointment}
        />
      )}

      {/* TAB 4: MEDICAL DOCUMENTS VAULT */}
      {activeTab === "docs" && (
        <MedicalDocsTab
          patients={patients}
          activePatientId={activePatient.id}
          docs={medicalDocs}
          accentColor={accentColor}
          onAddDocs={addMedicalDocs}
          onAssign={assignDocToPatient}
          onDelete={deleteMedicalDoc}
        />
      )}

      <PatientProfileModal
        visible={patientsModalOpen}
        patients={patients}
        activePatientId={activePatient.id}
        accentColor={accentColor}
        onClose={() => setPatientsModalOpen(false)}
        onSelect={selectPatient}
        onSave={upsertPatient}
        onDelete={(id) => deletePatient(id, t("med_default_patient"))}
      />

      <MedEditorModal
        visible={medEditorOpen}
        editing={editingMed}
        patientId={activePatient.id}
        accentColor={accentColor}
        onClose={() => setMedEditorOpen(false)}
        onSave={upsertMedication}
      />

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
                    ? t("med_export_encrypted")
                    : t("med_import_encrypted")}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setCryptoModal(null)}
                className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
              >
                <X size={16} color="#71717a" />
              </TouchableOpacity>
            </View>
            <TextInput
              value={passphrase}
              onChangeText={setPassphrase}
              secureTextEntry
              placeholder={t("med_passphrase_ph")}
              placeholderTextColor="#a1a1aa"
              className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3.5 py-3 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 mb-4 text-start"
            />
            <TouchableOpacity
              onPress={handleConfirmCrypto}
              className="py-3.5 rounded-xl bg-teal-700 dark:bg-teal-500 items-center"
            >
              <Text className="text-sm font-bold text-white">
                {t("med_confirm")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <SettingsModal4All
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        appName={t("med_app_name")}
        appSlug="medicinas-4all"
        appVersion="1.0.0"
        accentColor={accentColor}
        i18nInstance={i18n}
        appSpecificSection={
          <View className="gap-2.5">
            <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <Text className="text-sm font-semibold text-zinc-900 dark:text-white flex-1 me-2 text-start">
                {t("med_setting_senior")}
              </Text>
              <Switch
                value={settings.seniorMode}
                onValueChange={(v) => updateSettings({ seniorMode: v })}
                trackColor={{ false: "#d4d4d8", true: accentColor }}
              />
            </View>
            <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <Text className="text-sm font-semibold text-zinc-900 dark:text-white flex-1 me-2 text-start">
                {t("med_setting_24h")}
              </Text>
              <Switch
                value={Boolean(settings.use24Hour)}
                onValueChange={(v) => updateSettings({ use24Hour: v })}
                trackColor={{ false: "#d4d4d8", true: accentColor }}
              />
            </View>
            <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <Text className="text-sm font-semibold text-zinc-900 dark:text-white flex-1 me-2 text-start">
                {t("med_setting_biometric")}
              </Text>
              <Switch
                value={settings.biometricLock}
                onValueChange={(v) => updateSettings({ biometricLock: v })}
                trackColor={{ false: "#d4d4d8", true: accentColor }}
              />
            </View>
            <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <Text className="text-sm font-semibold text-zinc-900 dark:text-white flex-1 me-2 text-start">
                {t("med_setting_flag_secure")}
              </Text>
              <Switch
                value={settings.flagSecure}
                onValueChange={(v) => updateSettings({ flagSecure: v })}
                trackColor={{ false: "#d4d4d8", true: accentColor }}
              />
            </View>
            <View className="px-4 py-3 bg-amber-50/70 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-900">
              <Text className="text-xs font-bold text-amber-800 dark:text-amber-300 text-start">
                {t("med_doze_tip_title")}
              </Text>
              <Text className="text-[11px] text-amber-700 dark:text-amber-400 mt-1 text-start leading-4">
                {t("med_doze_tip_desc")}
              </Text>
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
                {t("med_export_encrypted")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handlePickImportEncrypted}
              className="flex-row items-center px-4 py-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800"
            >
              <Upload size={16} color={accentColor} />
              <Text className="text-sm font-semibold text-zinc-900 dark:text-white ms-3">
                {t("med_import_encrypted")}
              </Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

