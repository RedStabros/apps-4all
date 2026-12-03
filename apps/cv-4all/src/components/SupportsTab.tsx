import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import {
  FolderPlus,
  FileText,
  Share2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Layers,
  Shield,
} from "lucide-react-native";
import {
  CvProfile,
  CvSupportDoc,
  CvSavedPacket,
  SupportDocCategory,
} from "../store/useCvStore";
import {
  generateCvHtml,
  CvPdfLabels,
} from "../utils/cvPdfGenerator";
import { mergeCvAndSupportsPdf } from "../utils/cvPdfMerger";

interface SupportsTabProps {
  profile: CvProfile;
  accentColor: string;
  pdfLabels: CvPdfLabels;
  onUpdate: (updater: (p: CvProfile) => CvProfile) => void;
  onMoveDoc: (docId: string, dir: -1 | 1) => void;
}

const CATEGORIES: SupportDocCategory[] = [
  "diploma",
  "work",
  "certification",
  "recommendation",
  "other",
];

function formatSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function SupportsTab({
  profile,
  accentColor,
  pdfLabels,
  onUpdate,
  onMoveDoc,
}: SupportsTabProps) {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] =
    useState<SupportDocCategory>("certification");
  const [merging, setMerging] = useState(false);

  const docs = profile.supportDocs || [];
  const packets = profile.savedPackets || [];
  const includedCount = docs.filter((d) => d.includeInMerge).length;

  const handleAddSupport = async () => {
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/jpeg", "image/png"],
        copyToCacheDirectory: true,
        multiple: true,
      });
      if (picked.canceled || !picked.assets || picked.assets.length === 0) return;

      const vaultDir = `${FileSystem.documentDirectory}cv-supports/`;
      const dirInfo = await FileSystem.getInfoAsync(vaultDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(vaultDir, { intermediates: true });
      }

      const added: CvSupportDoc[] = [];
      for (const asset of picked.assets) {
        const safeName = (asset.name || "support.pdf").replace(
          /[^a-zA-Z0-9._-]/g,
          "_"
        );
        const id = `sup_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const destUri = `${vaultDir}${id}_${safeName}`;
        await FileSystem.copyAsync({ from: asset.uri, to: destUri });
        added.push({
          id,
          name: asset.name || safeName,
          category: selectedCategory,
          localUri: destUri,
          mimeType: asset.mimeType || "application/pdf",
          sizeBytes: asset.size || 0,
          addedAt: Date.now(),
          includeInMerge: true,
        });
      }

      onUpdate((p) => ({
        ...p,
        supportDocs: [...(p.supportDocs || []), ...added],
      }));
    } catch {
      Alert.alert(t("cv_app_name"), t("cv_sup_add_error"));
    }
  };

  const handleDeleteSupport = async (doc: CvSupportDoc) => {
    try {
      await FileSystem.deleteAsync(doc.localUri, { idempotent: true });
    } catch {
      // Ignore missing file
    }
    onUpdate((p) => ({
      ...p,
      supportDocs: (p.supportDocs || []).filter((d) => d.id !== doc.id),
    }));
  };

  const handleShareSingle = async (doc: CvSupportDoc) => {
    try {
      await Sharing.shareAsync(doc.localUri, {
        mimeType: doc.mimeType || "application/pdf",
        dialogTitle: doc.name,
      });
    } catch {
      Alert.alert(t("cv_app_name"), t("cv_export_error"));
    }
  };

  const handleMergePacket = async () => {
    if (!profile.personal.fullName.trim()) {
      Alert.alert(t("cv_app_name"), t("cv_name_required"));
      return;
    }
    setMerging(true);
    try {
      const html = generateCvHtml(profile, pdfLabels, i18n.language);
      const { uri: cvUri } = await Print.printToFileAsync({ html });
      const safeName = (profile.personal.fullName || "CV_Packet")
        .replace(/[^a-zA-Z0-9_\-\s]/g, "")
        .trim()
        .replace(/\s+/g, "_");
      const res = await mergeCvAndSupportsPdf(
        cvUri,
        docs,
        `${safeName}_Completo`
      );
      const packet: CvSavedPacket = {
        id: `pkt_${Date.now()}`,
        name: `${safeName}_Completo.pdf`,
        localUri: res.uri,
        sizeBytes: res.sizeBytes,
        createdAt: Date.now(),
        supportsCount: res.mergedCount,
      };
      onUpdate((p) => ({
        ...p,
        savedPackets: [packet, ...(p.savedPackets || [])],
      }));
      await Sharing.shareAsync(res.uri, {
        mimeType: "application/pdf",
        dialogTitle: t("cv_sup_merge_btn"),
        UTI: "com.adobe.pdf",
      });
    } catch {
      Alert.alert(t("cv_app_name"), t("cv_export_error"));
    } finally {
      setMerging(false);
    }
  };

  const handleDeletePacket = async (pkt: CvSavedPacket) => {
    try {
      await FileSystem.deleteAsync(pkt.localUri, { idempotent: true });
    } catch {
      // Ignore missing file
    }
    onUpdate((p) => ({
      ...p,
      savedPackets: (p.savedPackets || []).filter((x) => x.id !== pkt.id),
    }));
  };

  const handleSharePacket = async (pkt: CvSavedPacket) => {
    try {
      await Sharing.shareAsync(pkt.localUri, {
        mimeType: "application/pdf",
        dialogTitle: pkt.name,
        UTI: "com.adobe.pdf",
      });
    } catch {
      Alert.alert(t("cv_app_name"), t("cv_export_error"));
    }
  };

  return (
    <ScrollView
      className="flex-1 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: 48 }}
    >
      {/* Info + Add card */}
      <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3">
        <View className="flex-row items-center mb-1.5">
          <Shield size={16} color={accentColor} />
          <Text className="text-sm font-bold text-zinc-900 dark:text-white ms-2 text-start">
            {t("cv_sup_title")}
          </Text>
        </View>
        <Text className="text-xs text-zinc-500 dark:text-zinc-400 mb-3 text-start">
          {t("cv_sup_desc")}
        </Text>

        {/* Category selector */}
        <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
          {t("cv_sup_category_label")}
        </Text>
        <View className="flex-row flex-wrap gap-1.5 mb-3">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            const handleDeletePacket = async (pkt: CvSavedPacket) => {
    try {
      await FileSystem.deleteAsync(pkt.localUri, { idempotent: true });
    } catch {
      // Ignore missing file
    }
    onUpdate((p) => ({
      ...p,
      savedPackets: (p.savedPackets || []).filter((x) => x.id !== pkt.id),
    }));
  };

  const handleSharePacket = async (pkt: CvSavedPacket) => {
    try {
      await Sharing.shareAsync(pkt.localUri, {
        mimeType: "application/pdf",
        dialogTitle: pkt.name,
        UTI: "com.adobe.pdf",
      });
    } catch {
      Alert.alert(t("cv_app_name"), t("cv_export_error"));
    }
  };

  return (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1.5 rounded-lg border ${
                  active
                    ? "bg-blue-600 dark:bg-blue-500 border-blue-600 dark:border-blue-500"
                    : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    active ? "text-white" : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {t(`cv_sup_cat_${cat}`)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          onPress={handleAddSupport}
          className="flex-row items-center justify-center py-3 rounded-xl border border-dashed border-blue-500 bg-blue-50/60 dark:bg-blue-950/30"
        >
          <FolderPlus size={17} color={accentColor} />
          <Text className="text-xs font-bold text-blue-600 dark:text-blue-400 ms-2">
            {t("cv_sup_add_btn")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Merge CTA */}
      <TouchableOpacity
        disabled={merging || docs.length === 0}
        onPress={handleMergePacket}
        className="flex-row items-center justify-center py-3.5 rounded-2xl bg-blue-600 dark:bg-blue-500 mb-4"
        style={{ opacity: merging || docs.length === 0 ? 0.5 : 1 }}
      >
        <Layers size={18} color="#ffffff" />
        <Text className="text-sm font-bold text-white ms-2">
          {merging
            ? t("cv_generating_pdf")
            : `${t("cv_sup_merge_btn")} (${includedCount})`}
        </Text>
      </TouchableOpacity>

      {/* Stored supports list */}
      {docs.length === 0 ? (
        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 items-center">
          <FileText size={28} color="#a1a1aa" />
          <Text className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 text-center">
            {t("cv_sup_empty")}
          </Text>
        </View>
      ) : (
        <View className="gap-2.5">
          {docs.map((doc, idx) => (
            <View
              key={doc.id}
              className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 border border-zinc-200 dark:border-zinc-800"
            >
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center flex-1 me-2">
                  <View className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 items-center justify-center me-2.5">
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
                      {t(`cv_sup_cat_${doc.category}`)}
                      {doc.sizeBytes ? ` · ${formatSize(doc.sizeBytes)}` : ""}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center gap-1">
                  <TouchableOpacity
                    disabled={idx === 0}
                    onPress={() => onMoveDoc(doc.id, -1)}
                    className="p-1.5"
                    style={{ opacity: idx === 0 ? 0.3 : 1 }}
                  >
                    <ArrowUp size={15} color="#71717a" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    disabled={idx === docs.length - 1}
                    onPress={() => onMoveDoc(doc.id, 1)}
                    className="p-1.5"
                    style={{ opacity: idx === docs.length - 1 ? 0.3 : 1 }}
                  >
                    <ArrowDown size={15} color="#71717a" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleShareSingle(doc)}
                    className="p-1.5"
                  >
                    <Share2 size={15} color={accentColor} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteSupport(doc)}
                    className="p-1.5"
                  >
                    <Trash2 size={15} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>

              <View className="flex-row items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <Text className="text-[11px] text-zinc-600 dark:text-zinc-400">
                  {t("cv_sup_include_in_merge")}
                </Text>
                <Switch
                  value={doc.includeInMerge}
                  onValueChange={(v) =>
                    onUpdate((p) => ({
                      ...p,
                      supportDocs: (p.supportDocs || []).map((d) =>
                        d.id === doc.id ? { ...d, includeInMerge: v } : d
                      ),
                    }))
                  }
                  trackColor={{ false: "#d4d4d8", true: accentColor }}
                />
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Saved Merged Packets (reusable offline copies) */}
      {packets.length > 0 && (
        <View className="mt-5">
          <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 px-1 text-start">
            {t("cv_sup_saved_packets")} ({packets.length})
          </Text>
          <View className="gap-2">
            {packets.map((pkt) => (
              <View
                key={pkt.id}
                className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 border border-zinc-200 dark:border-zinc-800 flex-row items-center justify-between"
              >
                <View className="flex-row items-center flex-1 me-2">
                  <View className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 items-center justify-center me-2.5">
                    <Layers size={15} color="#10b981" />
                  </View>
                  <View className="flex-1">
                    <Text
                      numberOfLines={1}
                      className="text-xs font-bold text-zinc-900 dark:text-white text-start"
                    >
                      {pkt.name}
                    </Text>
                    <Text className="text-[11px] text-zinc-500 dark:text-zinc-400 text-start">
                      {t("cv_sup_packet_meta", {
                        count: pkt.supportsCount,
                        size: formatSize(pkt.sizeBytes),
                      })}
                    </Text>
                  </View>
                </View>
                <View className="flex-row items-center gap-1">
                  <TouchableOpacity
                    onPress={() => handleSharePacket(pkt)}
                    className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Share2 size={15} color={accentColor} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeletePacket(pkt)}
                    className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Trash2 size={15} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}
