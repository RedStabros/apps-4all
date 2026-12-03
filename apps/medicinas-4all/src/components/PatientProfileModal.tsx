import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import * as ImagePicker from "expo-image-picker";
import { X, Check, Camera, Trash2, Plus, User } from "lucide-react-native";
import { PatientProfile } from "../store/useMedStore";

interface PatientProfileModalProps {
  visible: boolean;
  patients: PatientProfile[];
  activePatientId: string;
  accentColor: string;
  onClose: () => void;
  onSelect: (id: string) => void;
  onSave: (p: Omit<PatientProfile, "id"> & { id?: string }) => void;
  onDelete: (id: string) => void;
}

export function PatientProfileModal({
  visible,
  patients,
  activePatientId,
  accentColor,
  onClose,
  onSelect,
  onSave,
  onDelete,
}: PatientProfileModalProps) {
  const { t } = useTranslation();
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [photoDataUri, setPhotoDataUri] = useState<string | undefined>(undefined);
  const [birthDate, setBirthDate] = useState("");
  const [bloodType, setBloodType] = useState("");
  const [insurance, setInsurance] = useState("");
  const [allergies, setAllergies] = useState("");
  const [conditions, setConditions] = useState("");
  const [doctor, setDoctor] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    if (!visible) setFormOpen(false);
  }, [visible]);

  const openEditor = (p?: PatientProfile) => {
    if (p) {
      setEditingId(p.id);
      setName(p.name);
      setRelation(p.relation);
      setPhotoDataUri(p.photoDataUri);
      setBirthDate(p.birthDate);
      setBloodType(p.bloodType);
      setInsurance(p.insurance);
      setAllergies(p.allergies);
      setConditions(p.conditions);
      setDoctor(p.doctor);
      setEmergencyContact(p.emergencyContact);
    } else {
      setEditingId(undefined);
      setName("");
      setRelation("");
      setPhotoDataUri(undefined);
      setBirthDate("");
      setBloodType("");
      setInsurance("");
      setAllergies("");
      setConditions("");
      setDoctor("");
      setEmergencyContact("");
    }
    setFormOpen(true);
  };

  const handlePickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
      base64: true,
    });
    if (!res.canceled && res.assets[0]?.base64) {
      const mime = res.assets[0].mimeType || "image/jpeg";
      setPhotoDataUri(`data:${mime};base64,${res.assets[0].base64}`);
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert(t("med_app_name"), t("med_patient_name_req"));
      return;
    }
    onSave({
      id: editingId,
      name: name.trim(),
      relation: relation.trim(),
      photoDataUri,
      birthDate: birthDate.trim(),
      bloodType: bloodType.trim(),
      insurance: insurance.trim(),
      allergies: allergies.trim(),
      conditions: conditions.trim(),
      doctor: doctor.trim(),
      emergencyContact: emergencyContact.trim(),
    });
    setFormOpen(false);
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
          <TouchableOpacity
            onPress={formOpen ? () => setFormOpen(false) : onClose}
            className="p-1.5"
          >
            <X size={20} color="#71717a" />
          </TouchableOpacity>
          <Text className="text-base font-black text-zinc-900 dark:text-white">
            {formOpen ? t("med_patient_sheet_title") : t("med_patients_title")}
          </Text>
          {formOpen ? (
            <TouchableOpacity
              onPress={handleSave}
              className="px-3.5 py-1.5 rounded-xl bg-teal-700 dark:bg-teal-500 flex-row items-center"
            >
              <Check size={15} color="#ffffff" />
              <Text className="text-xs font-bold text-white ms-1">
                {t("med_save")}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => openEditor()}
              className="px-3 py-1.5 rounded-xl bg-teal-700 dark:bg-teal-500 flex-row items-center"
            >
              <Plus size={15} color="#ffffff" />
              <Text className="text-xs font-bold text-white ms-1">
                {t("med_add_short")}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          {!formOpen ? (
            <ScrollView
              className="flex-1 px-4 pt-4"
              contentContainerStyle={{ paddingBottom: 56 }}
            >
              <View className="gap-2.5">
                {patients.map((p) => {
                  const active = p.id === activePatientId;
                  return (
                    <View
                      key={p.id}
                      className={`bg-white dark:bg-zinc-900 rounded-2xl p-3.5 border flex-row items-center justify-between ${
                        active
                          ? "border-teal-600 dark:border-teal-400"
                          : "border-zinc-200 dark:border-zinc-800"
                      }`}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          onSelect(p.id);
                          onClose();
                        }}
                        className="flex-row items-center flex-1 me-2"
                      >
                        {p.photoDataUri ? (
                          <Image
                            source={{ uri: p.photoDataUri }}
                            className="w-11 h-11 rounded-full me-3"
                          />
                        ) : (
                          <View className="w-11 h-11 rounded-full bg-teal-50 dark:bg-teal-950/60 items-center justify-center me-3">
                            <User size={19} color={accentColor} />
                          </View>
                        )}
                        <View className="flex-1">
                          <Text className="text-sm font-black text-zinc-900 dark:text-white text-start">
                            {p.name}
                          </Text>
                          <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-start">
                            {[p.relation, p.bloodType, p.insurance]
                              .filter(Boolean)
                              .join(" · ") || t("med_tap_to_select")}
                          </Text>
                        </View>
                      </TouchableOpacity>

                      <View className="flex-row items-center gap-1.5">
                        <TouchableOpacity
                          onPress={() => openEditor(p)}
                          className="px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                        >
                          <Text className="text-xs font-bold text-teal-700 dark:text-teal-400">
                            {t("med_edit_sheet")}
                          </Text>
                        </TouchableOpacity>
                        {patients.length > 1 && (
                          <TouchableOpacity
                            onPress={() => onDelete(p.id)}
                            className="p-1.5"
                          >
                            <Trash2 size={15} color="#ef4444" />
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          ) : (
            <ScrollView
              className="flex-1 px-4 pt-4"
              contentContainerStyle={{ paddingBottom: 60 }}
              keyboardShouldPersistTaps="handled"
            >
              <View className="items-center mb-4">
                <TouchableOpacity
                  onPress={handlePickPhoto}
                  className="w-20 h-20 rounded-full bg-zinc-200 dark:bg-zinc-800 items-center justify-center overflow-hidden border border-zinc-300 dark:border-zinc-700"
                >
                  {photoDataUri ? (
                    <Image
                      source={{ uri: photoDataUri }}
                      className="w-full h-full"
                    />
                  ) : (
                    <Camera size={24} color={accentColor} />
                  )}
                </TouchableOpacity>
                <Text className="text-[11px] text-zinc-500 mt-1.5">
                  {t("med_optional_fields_hint")}
                </Text>
              </View>

              <View className="gap-2.5">
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder={t("med_patient_name_ph")}
                  placeholderTextColor="#a1a1aa"
                  className="bg-white dark:bg-zinc-900 rounded-xl px-3.5 py-3 text-sm font-bold text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                />
                <View className="flex-row gap-2">
                  <TextInput
                    value={relation}
                    onChangeText={setRelation}
                    placeholder={t("med_relation_ph")}
                    placeholderTextColor="#a1a1aa"
                    className="flex-1 bg-white dark:bg-zinc-900 rounded-xl px-3 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                  />
                  <TextInput
                    value={bloodType}
                    onChangeText={setBloodType}
                    placeholder={t("med_blood_type_ph")}
                    placeholderTextColor="#a1a1aa"
                    className="w-28 bg-white dark:bg-zinc-900 rounded-xl px-3 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                  />
                </View>
                <View className="flex-row gap-2">
                  <TextInput
                    value={insurance}
                    onChangeText={setInsurance}
                    placeholder={t("med_insurance_ph")}
                    placeholderTextColor="#a1a1aa"
                    className="flex-1 bg-white dark:bg-zinc-900 rounded-xl px-3 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                  />
                  <TextInput
                    value={birthDate}
                    onChangeText={setBirthDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#a1a1aa"
                    className="w-32 bg-white dark:bg-zinc-900 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                  />
                </View>
                <TextInput
                  value={allergies}
                  onChangeText={setAllergies}
                  placeholder={t("med_allergies_ph")}
                  placeholderTextColor="#a1a1aa"
                  className="bg-white dark:bg-zinc-900 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                />
                <TextInput
                  value={conditions}
                  onChangeText={setConditions}
                  placeholder={t("med_conditions_ph")}
                  placeholderTextColor="#a1a1aa"
                  className="bg-white dark:bg-zinc-900 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                />
                <TextInput
                  value={doctor}
                  onChangeText={setDoctor}
                  placeholder={t("med_doctor_ph")}
                  placeholderTextColor="#a1a1aa"
                  className="bg-white dark:bg-zinc-900 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                />
                <TextInput
                  value={emergencyContact}
                  onChangeText={setEmergencyContact}
                  placeholder={t("med_emergency_ph")}
                  placeholderTextColor="#a1a1aa"
                  className="bg-white dark:bg-zinc-900 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 text-start"
                />
              </View>
            </ScrollView>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

