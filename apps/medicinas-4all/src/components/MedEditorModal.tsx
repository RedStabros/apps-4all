import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { X, Check, Zap } from "lucide-react-native";
import {
  Medication,
  MedScheduleType,
  FoodInstruction,
  PillForm,
  PILL_COLORS,
} from "../store/useMedStore";
import {
  generateIntervalTimes,
  estimateTreatmentDays,
} from "../utils/medScheduler";

interface MedEditorModalProps {
  visible: boolean;
  editing: Medication | null;
  patientId: string;
  accentColor: string;
  onClose: () => void;
  onSave: (m: Omit<Medication, "id" | "createdAt"> & { id?: string }) => void;
}

const FORMS: PillForm[] = ["tablet", "capsule", "drops", "syrup", "injection"];
const FOODS: FoodInstruction[] = [
  "any",
  "before_food",
  "with_food",
  "after_food",
];
const INTERVAL_PRESETS = [4, 6, 8, 12, 24];

export function MedEditorModal({
  visible,
  editing,
  patientId,
  accentColor,
  onClose,
  onSave,
}: MedEditorModalProps) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [pillForm, setPillForm] = useState<PillForm>("tablet");
  const [pillColor, setPillColor] = useState(PILL_COLORS[0]);
  const [foodInstruction, setFoodInstruction] =
    useState<FoodInstruction>("any");
  const [scheduleType, setScheduleType] =
    useState<MedScheduleType>("interval");
  const [intervalHours, setIntervalHours] = useState(8);
  const [fixedTimesText, setFixedTimesText] = useState("08:00, 20:00");
  const [stockCount, setStockCount] = useState("30");
  const [lowStockThreshold, setLowStockThreshold] = useState("5");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!visible) return;
    if (editing) {
      setName(editing.name);
      setDosage(editing.dosage);
      setPillForm(editing.pillForm);
      setPillColor(editing.pillColor);
      setFoodInstruction(editing.foodInstruction);
      setScheduleType(editing.scheduleType);
      setIntervalHours(editing.intervalHours || 8);
      setFixedTimesText(editing.times.join(", "));
      setStockCount(String(editing.stockCount));
      setLowStockThreshold(String(editing.lowStockThreshold));
      setNotes(editing.notes);
    } else {
      setName("");
      setDosage("");
      setPillForm("tablet");
      setPillColor(PILL_COLORS[0]);
      setFoodInstruction("any");
      setScheduleType("interval");
      setIntervalHours(8);
      setFixedTimesText("08:00, 20:00");
      setStockCount("30");
      setLowStockThreshold("5");
      setNotes("");
    }
  }, [visible, editing]);

  const now = new Date();
  const autoTimes = generateIntervalTimes(
    now.getHours(),
    now.getMinutes(),
    intervalHours
  );
  const stockNum = Math.max(0, parseInt(stockCount, 10) || 0);
  const estDays =
    scheduleType === "interval"
      ? estimateTreatmentDays(stockNum, autoTimes.length)
      : null;

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert(t("med_app_name"), t("med_name_required"));
      return;
    }
    let times: string[] = [];
    if (scheduleType === "interval") {
      times = autoTimes;
    } else if (scheduleType === "fixed") {
      times = fixedTimesText
        .split(",")
        .map((s) => s.trim())
        .filter((s) => /^\d{1,2}:\d{2}$/.test(s))
        .map((s) => {
          const [h, m] = s.split(":");
          return `${String(Number(h) % 24).padStart(2, "0")}:${m}`;
        });
      if (times.length === 0) times = ["08:00"];
    }

    onSave({
      id: editing?.id,
      patientId,
      name: name.trim(),
      dosage: dosage.trim() || "1",
      pillForm,
      pillColor,
      foodInstruction,
      scheduleType,
      intervalHours,
      times,
      stockCount: stockNum,
      lowStockThreshold: Math.max(1, parseInt(lowStockThreshold, 10) || 5),
      active: true,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-zinc-50 dark:bg-zinc-950"
      >
        <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
          <TouchableOpacity onPress={onClose} className="p-1.5">
            <X size={20} color="#71717a" />
          </TouchableOpacity>
          <Text className="text-base font-black text-zinc-900 dark:text-white">
            {editing ? t("med_edit_med") : t("med_new_med")}
          </Text>
          <TouchableOpacity
            onPress={handleSave}
            className="px-3.5 py-1.5 rounded-xl bg-teal-700 dark:bg-teal-500 flex-row items-center"
          >
            <Check size={15} color="#ffffff" />
            <Text className="text-xs font-bold text-white ms-1">
              {t("med_save")}
            </Text>
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            className="flex-1 px-4 pt-4"
            contentContainerStyle={{ paddingBottom: 60 }}
            keyboardShouldPersistTaps="handled"
          >
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t("med_name_ph")}
              placeholderTextColor="#a1a1aa"
              className="bg-white dark:bg-zinc-900 rounded-xl px-3.5 py-3 text-base font-bold text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 mb-2.5 text-start"
            />
            <TextInput
              value={dosage}
              onChangeText={setDosage}
              placeholder={t("med_dosage_ph")}
              placeholderTextColor="#a1a1aa"
              className="bg-white dark:bg-zinc-900 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 mb-4 text-start"
            />

            {/* Schedule Mode */}
            <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
              {t("med_schedule_mode")}
            </Text>
            <View className="flex-row gap-2 mb-3">
              {(["interval", "fixed", "prn"] as MedScheduleType[]).map((st) => {
                const active = scheduleType === st;
                return (
                  <TouchableOpacity
                    key={st}
                    onPress={() => setScheduleType(st)}
                    className={`flex-1 py-2.5 rounded-xl border items-center ${
                      active
                        ? "bg-teal-700 border-teal-700"
                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active ? "text-white" : "text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {t(`med_sched_${st}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Auto-Interval "Comienza Ya" */}
            {scheduleType === "interval" && (
              <View className="bg-teal-50/70 dark:bg-teal-950/30 rounded-2xl p-3.5 border border-teal-200 dark:border-teal-800 mb-4">
                <View className="flex-row items-center mb-2">
                  <Zap size={14} color={accentColor} />
                  <Text className="text-xs font-black text-teal-800 dark:text-teal-300 ms-1.5 text-start">
                    {t("med_start_now_title")}
                  </Text>
                </View>
                <View className="flex-row gap-1.5 mb-2.5">
                  {INTERVAL_PRESETS.map((hrs) => {
                    const active = intervalHours === hrs;
                    return (
                      <TouchableOpacity
                        key={hrs}
                        onPress={() => setIntervalHours(hrs)}
                        className={`flex-1 py-2 rounded-lg border items-center ${
                          active
                            ? "bg-teal-700 border-teal-700"
                            : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700"
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            active
                              ? "text-white"
                              : "text-zinc-800 dark:text-zinc-200"
                          }`}
                        >
                          {hrs}h
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <Text className="text-xs text-teal-900 dark:text-teal-200 text-start">
                  {t("med_auto_times_preview")}: {autoTimes.join(" · ")}
                  {estDays ? ` (~${estDays} ${t("med_days_unit")})` : ""}
                </Text>
              </View>
            )}

            {scheduleType === "fixed" && (
              <TextInput
                value={fixedTimesText}
                onChangeText={setFixedTimesText}
                placeholder="08:00, 14:00, 20:00"
                placeholderTextColor="#a1a1aa"
                className="bg-white dark:bg-zinc-900 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 mb-4 text-start"
              />
            )}

            {/* Stock */}
            <View className="flex-row gap-2 mb-4">
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-zinc-500 mb-1 text-start">
                  {t("med_stock_total")}
                </Text>
                <TextInput
                  value={stockCount}
                  onChangeText={setStockCount}
                  keyboardType="numeric"
                  className="bg-white dark:bg-zinc-900 rounded-xl px-3 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                />
              </View>
              <View className="flex-1">
                <Text className="text-[11px] font-bold text-zinc-500 mb-1 text-start">
                  {t("med_stock_alert_at")}
                </Text>
                <TextInput
                  value={lowStockThreshold}
                  onChangeText={setLowStockThreshold}
                  keyboardType="numeric"
                  className="bg-white dark:bg-zinc-900 rounded-xl px-3 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                />
              </View>
            </View>

            {/* Food Instruction */}
            <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
              {t("med_food_heading")}
            </Text>
            <View className="flex-row flex-wrap gap-1.5 mb-4">
              {FOODS.map((f) => {
                const active = foodInstruction === f;
                return (
                  <TouchableOpacity
                    key={f}
                    onPress={() => setFoodInstruction(f)}
                    className={`px-3 py-1.5 rounded-xl border ${
                      active
                        ? "bg-teal-700 border-teal-700"
                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active ? "text-white" : "text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {t(`med_food_${f}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Visual Pill Form & Color (helpful for seniors) */}
            <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
              {t("med_pill_visual")}
            </Text>
            <View className="flex-row flex-wrap gap-1.5 mb-3">
              {FORMS.map((fm) => {
                const active = pillForm === fm;
                return (
                  <TouchableOpacity
                    key={fm}
                    onPress={() => setPillForm(fm)}
                    className={`px-3 py-1.5 rounded-xl border ${
                      active
                        ? "bg-teal-50 dark:bg-teal-950/60 border-teal-600"
                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active
                          ? "text-teal-800 dark:text-teal-300"
                          : "text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      {t(`med_form_${fm}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View className="flex-row gap-2.5 mb-4">
              {PILL_COLORS.map((hex) => {
                const active = pillColor === hex;
                return (
                  <TouchableOpacity
                    key={hex}
                    onPress={() => setPillColor(hex)}
                    style={{ backgroundColor: hex }}
                    className="w-8 h-8 rounded-full border border-zinc-300 dark:border-zinc-600 items-center justify-center"
                  >
                    {active && (
                      <Check
                        size={14}
                        color={hex === "#FFFFFF" ? "#0F766E" : "#ffffff"}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder={t("med_notes_ph")}
              placeholderTextColor="#a1a1aa"
              className="bg-white dark:bg-zinc-900 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

