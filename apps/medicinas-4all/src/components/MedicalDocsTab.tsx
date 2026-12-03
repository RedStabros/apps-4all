import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useTranslation } from "react-i18next";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import {
  FolderPlus,
  FileText,
  Share2,
  Trash2,
  Shield,
  UserCheck,
} from "lucide-react-native";
import {
  MedicalDoc,
  MedDocCategory,
  PatientProfile,
} from "../store/useMedStore";

interface MedicalDocsTabProps {
  patients: PatientProfile[];
  activePatientId: string;
  docs: MedicalDoc[];
  accentColor: string;
  onAddDocs: (docs: MedicalDoc[]) => void;
  onAssign: (docId: string, patientId: string | null) => void;
  onDelete: (docId: string) => void;
}

const DOC_CATS: MedDocCategory[] = [
  "prescription",
  "lab",
  "order",
  "history",
  "other",
];

function formatSize(bytes: number): string {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MedicalDocsTab({
  patients,
  activePatientId,
  docs,
  accentColor,
  onAddDocs,
  onAssign,
  onDelete,
}: MedicalDocsTabProps) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<"active" | "unassigned" | "all">("active");
  const [category, setCategory] = useState<MedDocCategory>("prescription");

  const unassignedCount = docs.filter((d) => d.patientId === null).length;

  const visibleDocs = docs.filter((d) => {
    if (filter === "unassigned") return d.patientId === null;
    if (filter === "active") return d.patientId === activePatientId;
    return true;
  });

  const handleAddDocument = async () => {
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/jpeg", "image/png"],
        copyToCacheDirectory: true,
        multiple: true,
      });
      if (picked.canceled || !picked.assets?.length) return;

      const dir = `${FileSystem.documentDirectory}med-docs/`;
      const info = await FileSystem.getInfoAsync(dir);
      if (!info.exists) {
        await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      }

      const added: MedicalDoc[] = [];
      for (const a of picked.assets) {
        const safe = (a.name || "doc.pdf").replace(/[^a-zA-Z0-9._-]/g, "_");
        const id = `mdoc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const dest = `${dir}${id}_${safe}`;
        await FileSystem.copyAsync({ from: a.uri, to: dest });
        added.push({
          id,
          patientId: filter === "unassigned" ? null : activePatientId,
          name: a.name || safe,
          category,
          localUri: dest,
          mimeType: a.mimeType || "application/pdf",
          sizeBytes: a.size || 0,
          addedAt: Date.now(),
        });
      }
      onAddDocs(added);
    } catch {
      Alert.alert(t("med_app_name"), t("med_doc_add_error"));
    }
  };

  const handleShareDoc = async (doc: MedicalDoc) => {
    try {
      await Sharing.shareAsync(doc.localUri, {
        mimeType: doc.mimeType || "application/pdf",
        dialogTitle: doc.name,
      });
    } catch {
      Alert.alert(t("med_app_name"), t("med_export_error"));
    }
  };

  return (
    <ScrollView
      className="flex-1 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: 56 }}
    >
      {/* Vault header & uploader */}
      <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3">
        <View className="flex-row items-center mb-1.5">
          <Shield size={16} color={accentColor} />
          <Text className="text-sm font-black text-zinc-900 dark:text-white ms-2 text-start">
            {t("med_docs_title")}
          </Text>
        </View>
        <Text className="text-xs text-zinc-500 dark:text-zinc-400 mb-3 text-start">
          {t("med_docs_desc")}
        </Text>

        <View className="flex-row flex-wrap gap-1.5 mb-3">
          {DOC_CATS.map((cat) => {
            const active = category === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                className={`px-2.5 py-1.5 rounded-lg border ${
                  active
                    ? "bg-teal-700 border-teal-700"
                    : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    active ? "text-white" : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {t(`med_doc_cat_${cat}`)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          onPress={handleAddDocument}
          className="flex-row items-center justify-center py-3 rounded-xl border border-dashed border-teal-600 bg-teal-50/50 dark:bg-teal-950/30"
        >
          <FolderPlus size={16} color={accentColor} />
          <Text className="text-xs font-bold text-teal-800 dark:text-teal-300 ms-2">
            {t("med_docs_add_btn")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filter bar (Active Patient / Unassigned / All) */}
      <View className="flex-row bg-zinc-200/70 dark:bg-zinc-800 p-1 rounded-xl mb-3">
        {(
          [
            { id: "active", label: t("med_docs_filter_patient") },
            {
              id: "unassigned",
              label: `${t("med_docs_filter_unassigned")} (${unassignedCount})`,
            },
            { id: "all", label: t("med_docs_filter_all") },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setFilter(tab.id)}
              className={`flex-1 py-2 rounded-lg items-center ${
                active ? "bg-white dark:bg-zinc-900 shadow-sm" : ""
              }`}
            >
              <Text
                numberOfLines={1}
                className={`text-xs font-bold ${
                  active
                    ? "text-teal-700 dark:text-teal-400"
                    : "text-zinc-600 dark:text-zinc-400"
                }`}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Document List with 1-tap patient assignment */}
      {visibleDocs.length === 0 ? (
        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 items-center">
          <FileText size={28} color="#a1a1aa" />
          <Text className="text-xs text-zinc-500 mt-2 text-center">
            {t("med_docs_empty")}
          </Text>
        </View>
      ) : (
        <View className="gap-2.5">
          {visibleDocs.map((doc) => (
            <View
              key={doc.id}
              className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 border border-zinc-200 dark:border-zinc-800"
            >
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center flex-1 me-2">
                  <View className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 items-center justify-center me-2.5">
                    <FileText size={16} color={accentColor} />
                  </View>
                  <View className="flex-1">
                    <Text
                      numberOfLines={1}
                      className="text-xs font-bold text-zinc-900 dark:text-white text-start"
                    >
                      {doc.name}
                    </Text>
                    <Text className="text-[11px] text-zinc-500 dark:text-zinc-400 text-start">
                      {t(`med_doc_cat_${doc.category}`)}
                      {doc.sizeBytes ? ` · ${formatSize(doc.sizeBytes)}` : ""}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center gap-1">
                  <TouchableOpacity
                    onPress={() => handleShareDoc(doc)}
                    className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Share2 size={15} color={accentColor} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => onDelete(doc.id)}
                    className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Trash2 size={15} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* 1-tap patient assignment row */}
              <View className="flex-row flex-wrap items-center gap-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <UserCheck size={13} color="#71717a" />
                {patients.map((p) => {
                  const assigned = doc.patientId === p.id;
                  return (
                    <TouchableOpacity
                      key={p.id}
                      onPress={() => onAssign(doc.id, p.id)}
                      className={`px-2.5 py-1 rounded-full border ${
                        assigned
                          ? "bg-teal-700 border-teal-700"
                          : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                      }`}
                    >
                      <Text
                        className={`text-[11px] font-bold ${
                          assigned
                            ? "text-white"
                            : "text-zinc-600 dark:text-zinc-300"
                        }`}
                      >
                        {p.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

