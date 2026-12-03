import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { useTranslation } from "react-i18next";
import { Calendar, Plus, Trash2, Stethoscope, FlaskConical } from "lucide-react-native";
import { MedicalAppointment } from "../store/useMedStore";
import { formatMedTime } from "../utils/timeFormat";

interface AppointmentsTabProps {
  patientId: string;
  appointments: MedicalAppointment[];
  seniorMode: boolean;
  use24Hour: boolean;
  accentColor: string;
  onAdd: (a: Omit<MedicalAppointment, "id">) => void;
  onDelete: (id: string) => void;
}

export function AppointmentsTab({
  patientId,
  appointments,
  seniorMode,
  use24Hour,
  accentColor,
  onAdd,
  onDelete,
}: AppointmentsTabProps) {
  const { t } = useTranslation();
  const [type, setType] = useState<"appointment" | "exam">("appointment");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("09:00");
  const [prepNotes, setPrepNotes] = useState("");
  const [alertHoursBefore, setAlertHoursBefore] = useState(24);

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert(t("med_app_name"), t("med_appt_title_req"));
      return;
    }
    onAdd({
      patientId,
      type,
      title: title.trim(),
      location: location.trim(),
      date: date.trim(),
      time: time.trim(),
      prepNotes: prepNotes.trim(),
      alertHoursBefore,
    });
    setTitle("");
    setLocation("");
    setPrepNotes("");
  };

  return (
    <ScrollView
      className="flex-1 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: 56 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Quick Add Appointment / Exam */}
      <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-4 gap-2.5">
        <View className="flex-row gap-2">
          {(["appointment", "exam"] as const).map((tp) => {
            const active = type === tp;
            return (
              <TouchableOpacity
                key={tp}
                onPress={() => setType(tp)}
                className={`flex-1 py-2 rounded-xl border flex-row items-center justify-center ${
                  active
                    ? "bg-teal-700 border-teal-700"
                    : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                }`}
              >
                {tp === "appointment" ? (
                  <Stethoscope size={14} color={active ? "#ffffff" : "#71717a"} />
                ) : (
                  <FlaskConical size={14} color={active ? "#ffffff" : "#71717a"} />
                )}
                <Text
                  className={`text-xs font-bold ms-1.5 ${
                    active ? "text-white" : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {t(`med_appt_type_${tp}`)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder={t("med_appt_title_ph")}
          placeholderTextColor="#a1a1aa"
          className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
        />
        <View className="flex-row gap-2">
          <TextInput
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#a1a1aa"
            className="flex-1 bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
          />
          <TextInput
            value={time}
            onChangeText={setTime}
            placeholder="09:00"
            placeholderTextColor="#a1a1aa"
            className="w-24 bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
          />
        </View>
        <TextInput
          value={location}
          onChangeText={setLocation}
          placeholder={t("med_appt_location_ph")}
          placeholderTextColor="#a1a1aa"
          className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
        />
        <TextInput
          value={prepNotes}
          onChangeText={setPrepNotes}
          placeholder={t("med_appt_prep_ph")}
          placeholderTextColor="#a1a1aa"
          className="bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
        />

        <View className="flex-row items-center gap-1.5">
          {[24, 2, 1].map((h) => {
            const active = alertHoursBefore === h;
            return (
              <TouchableOpacity
                key={h}
                onPress={() => setAlertHoursBefore(h)}
                className={`flex-1 py-1.5 rounded-lg border items-center ${
                  active
                    ? "bg-teal-50 dark:bg-teal-950/60 border-teal-600"
                    : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                }`}
              >
                <Text
                  className={`text-[11px] font-bold ${
                    active
                      ? "text-teal-800 dark:text-teal-300"
                      : "text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  {t("med_alert_before_h", { hours: h })}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          onPress={handleSave}
          className="flex-row items-center justify-center py-3 rounded-xl bg-teal-700 dark:bg-teal-500 mt-1"
        >
          <Plus size={16} color="#ffffff" />
          <Text className="text-xs font-bold text-white ms-1.5">
            {t("med_appt_add_btn")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Upcoming list */}
      {appointments.length === 0 ? (
        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 items-center">
          <Calendar size={28} color="#a1a1aa" />
          <Text className="text-xs text-zinc-500 mt-2 text-center">
            {t("med_appt_empty")}
          </Text>
        </View>
      ) : (
        <View className="gap-2.5">
          {appointments.map((a) => (
            <View
              key={a.id}
              className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 flex-row items-start justify-between"
            >
              <View className="flex-1 me-2">
                <Text className="text-[11px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-400 text-start">
                  {t(`med_appt_type_${a.type}`)} · {a.date} {formatMedTime(a.time, use24Hour)}
                </Text>
                <Text
                  className={`${
                    seniorMode ? "text-lg" : "text-sm"
                  } font-black text-zinc-900 dark:text-white mt-0.5 text-start`}
                >
                  {a.title}
                </Text>
                {Boolean(a.location) && (
                  <Text className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5 text-start">
                    {a.location}
                  </Text>
                )}
                {Boolean(a.prepNotes) && (
                  <Text className="text-xs font-semibold text-amber-700 dark:text-amber-400 mt-1 text-start">
                    {a.prepNotes}
                  </Text>
                )}
              </View>
              <TouchableOpacity
                onPress={() => onDelete(a.id)}
                className="p-2"
              >
                <Trash2 size={16} color="#ef4444" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

