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
import i18n from "@apps4all/i18n";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import { Download, Sparkles, Mail } from "lucide-react-native";
import {
  CvProfile,
  CoverLetterStyle,
} from "../store/useCvStore";
import {
  generateCoverLetterHtml,
  CvPdfLabels,
} from "../utils/cvPdfGenerator";

interface CoverLetterTabProps {
  profile: CvProfile;
  accentColor: string;
  pdfLabels: CvPdfLabels;
  onUpdate: (updater: (p: CvProfile) => CvProfile) => void;
}

export function CoverLetterTab({
  profile,
  accentColor,
  pdfLabels,
  onUpdate,
}: CoverLetterTabProps) {
  const { t } = useTranslation();
  const [exporting, setExporting] = useState(false);
  const cl = profile.coverLetter;

  const updateCl = (patch: Partial<typeof cl>) => {
    onUpdate((p) => ({
      ...p,
      coverLetter: { ...p.coverLetter, ...patch },
    }));
  };

  const applyPreset = (style: CoverLetterStyle) => {
    const keyStyle = style === "career-change" ? "career" : style;
    updateCl({
      style,
      opening: t(`cv_cl_preset_${keyStyle}_opening`),
      body: t(`cv_cl_preset_${keyStyle}_body`),
      closing: t(`cv_cl_preset_${keyStyle}_closing`),
    });
  };

  const handleExportCoverLetter = async () => {
    if (!profile.personal.fullName.trim()) {
      Alert.alert(t("cv_app_name"), t("cv_name_required"));
      return;
    }
    setExporting(true);
    try {
      const html = generateCoverLetterHtml(
        profile,
        pdfLabels,
        i18n.language,
        t("cv_cl_dear"),
        t("cv_cl_subject_prefix")
      );
      const { uri } = await Print.printToFileAsync({ html });
      const safeName = (profile.personal.fullName || "CoverLetter")
        .replace(/[^a-zA-Z0-9_\-\s]/g, "")
        .trim()
        .replace(/\s+/g, "_");
      const target = `${FileSystem.cacheDirectory}${safeName}_CoverLetter.pdf`;
      await FileSystem.copyAsync({ from: uri, to: target });
      await Sharing.shareAsync(target, {
        mimeType: "application/pdf",
        dialogTitle: t("cv_cl_export_pdf"),
        UTI: "com.adobe.pdf",
      });
    } catch {
      Alert.alert(t("cv_app_name"), t("cv_export_error"));
    } finally {
      setExporting(false);
    }
  };

  const stylesList: { id: CoverLetterStyle; label: string }[] = [
    { id: "classic", label: t("cv_cl_style_classic") },
    { id: "tech", label: t("cv_cl_style_tech") },
    { id: "career-change", label: t("cv_cl_style_career") },
  ];

  return (
    <ScrollView
      className="flex-1 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: 48 }}
      keyboardShouldPersistTaps="handled"
    >
      <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-3">
        <View className="flex-row items-center mb-2">
          <Mail size={16} color={accentColor} />
          <Text className="text-sm font-bold text-zinc-900 dark:text-white ms-2 text-start">
            {t("cv_cl_title")}
          </Text>
        </View>
        <Text className="text-xs text-zinc-500 dark:text-zinc-400 mb-3 text-start">
          {t("cv_cl_subtitle")}
        </Text>

        {/* 3 Guided Structures */}
        <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 text-start">
          {t("cv_cl_guided_structures")}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {stylesList.map((item) => {
            const active = cl.style === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => applyPreset(item.id)}
                className={`flex-row items-center px-3 py-2 rounded-xl border ${
                  active
                    ? "bg-blue-50 dark:bg-blue-950/50 border-blue-600 dark:border-blue-400"
                    : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                }`}
              >
                <Sparkles size={13} color={active ? accentColor : "#71717a"} />
                <Text
                  className={`text-xs font-bold ms-1.5 ${
                    active
                      ? "text-blue-700 dark:text-blue-300"
                      : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-4 gap-2.5">
        <View className="flex-row gap-2">
          <TextInput
            value={cl.companyName}
            onChangeText={(v) => updateCl({ companyName: v })}
            placeholder={t("cv_company_placeholder")}
            placeholderTextColor="#a1a1aa"
            className="flex-1 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
          />
          <TextInput
            value={cl.date}
            onChangeText={(v) => updateCl({ date: v })}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#a1a1aa"
            className="w-32 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
          />
        </View>
        <TextInput
          value={cl.roleTitle}
          onChangeText={(v) => updateCl({ roleTitle: v })}
          placeholder={t("cv_cl_role_placeholder")}
          placeholderTextColor="#a1a1aa"
          className="bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
        />
        <TextInput
          value={cl.recipientName}
          onChangeText={(v) => updateCl({ recipientName: v })}
          placeholder={t("cv_cl_recipient_placeholder")}
          placeholderTextColor="#a1a1aa"
          className="bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
        />
        <TextInput
          value={cl.opening}
          onChangeText={(v) => updateCl({ opening: v })}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          placeholder={t("cv_cl_opening_placeholder")}
          placeholderTextColor="#a1a1aa"
          className="bg-zinc-50 dark:bg-zinc-800/80 rounded-xl p-3 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 min-h-[72px] text-start"
        />
        <TextInput
          value={cl.body}
          onChangeText={(v) => updateCl({ body: v })}
          multiline
          numberOfLines={5}
          textAlignVertical="top"
          placeholder={t("cv_cl_body_placeholder")}
          placeholderTextColor="#a1a1aa"
          className="bg-zinc-50 dark:bg-zinc-800/80 rounded-xl p-3 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 min-h-[110px] text-start"
        />
        <TextInput
          value={cl.closing}
          onChangeText={(v) => updateCl({ closing: v })}
          multiline
          numberOfLines={2}
          textAlignVertical="top"
          placeholder={t("cv_cl_closing_placeholder")}
          placeholderTextColor="#a1a1aa"
          className="bg-zinc-50 dark:bg-zinc-800/80 rounded-xl p-3 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 min-h-[60px] text-start"
        />

        <TouchableOpacity
          disabled={exporting}
          onPress={handleExportCoverLetter}
          className="flex-row items-center justify-center py-3.5 rounded-xl bg-blue-600 dark:bg-blue-500 mt-1"
          style={{ opacity: exporting ? 0.6 : 1 }}
        >
          <Download size={17} color="#ffffff" />
          <Text className="text-sm font-bold text-white ms-2">
            {exporting ? t("cv_generating_pdf") : t("cv_cl_export_pdf")}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

