import React, { useMemo, useState } from "react";
import {
  Modal,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import {
  X,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Search,
} from "lucide-react-native";
import {
  AtsCheckResult,
  analyzeJobKeywords,
} from "../utils/cvPdfGenerator";

interface AtsPreviewModalProps {
  visible: boolean;
  onClose: () => void;
  result: AtsCheckResult;
}

export function AtsPreviewModal({
  visible,
  onClose,
  result,
}: AtsPreviewModalProps) {
  const { t } = useTranslation();
  const [jobText, setJobText] = useState("");

  const kwResult = useMemo(
    () => analyzeJobKeywords(result.plainText, jobText),
    [result.plainText, jobText]
  );

  const scoreColor =
    result.score >= 80
      ? "text-emerald-600 dark:text-emerald-400"
      : result.score >= 50
        ? "text-amber-600 dark:text-amber-400"
        : "text-rose-600 dark:text-rose-400";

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
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <View className="flex-row items-center flex-1 me-3">
            <ShieldCheck size={20} color="#2563EB" />
            <Text className="text-base font-bold text-zinc-900 dark:text-white ms-2 text-start">
              {t("cv_ats_preview_title")}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
          >
            <X size={18} color="#71717a" />
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1 px-4 pt-4"
          contentContainerStyle={{ paddingBottom: 56 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* ATS Score Card */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-sm font-bold text-zinc-900 dark:text-white text-start">
                {t("cv_ats_score_label")}
              </Text>
              <Text className={`text-2xl font-black ${scoreColor}`}>
                {result.score}%
              </Text>
            </View>
            <View className="gap-2">
              {result.checks.map((c) => (
                <View key={c.key} className="flex-row items-center">
                  {c.passed ? (
                    <CheckCircle2 size={16} color="#10b981" />
                  ) : (
                    <AlertTriangle size={16} color="#f59e0b" />
                  )}
                  <Text className="text-xs text-zinc-700 dark:text-zinc-300 ms-2 flex-1 text-start">
                    {t(`cv_${c.key}`)}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Offline ATS Keyword Matcher */}
          <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <View className="flex-row items-center flex-1 me-2">
                <Search size={16} color="#2563EB" />
                <Text className="text-sm font-bold text-zinc-900 dark:text-white ms-2 text-start">
                  {t("cv_kw_title")}
                </Text>
              </View>
              {jobText.trim().length > 0 && (
                <Text className="text-sm font-black text-blue-600 dark:text-blue-400">
                  {kwResult.matchPercent}%
                </Text>
              )}
            </View>
            <TextInput
              value={jobText}
              onChangeText={setJobText}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              placeholder={t("cv_kw_placeholder")}
              placeholderTextColor="#a1a1aa"
              className="bg-zinc-50 dark:bg-zinc-800 rounded-xl p-3 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 min-h-[76px] text-start"
            />
            {kwResult.matched.length > 0 && (
              <View className="mt-3">
                <Text className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 mb-1.5 text-start">
                  {t("cv_kw_matched")} ({kwResult.matched.length})
                </Text>
                <View className="flex-row flex-wrap gap-1.5">
                  {kwResult.matched.map((w) => (
                    <View
                      key={w}
                      className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800"
                    >
                      <Text className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        {w}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
            {kwResult.missing.length > 0 && (
              <View className="mt-3">
                <Text className="text-[11px] font-bold text-amber-700 dark:text-amber-400 mb-1.5 text-start">
                  {t("cv_kw_missing")} ({kwResult.missing.length})
                </Text>
                <View className="flex-row flex-wrap gap-1.5">
                  {kwResult.missing.map((w) => (
                    <View
                      key={w}
                      className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800"
                    >
                      <Text className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        {w}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* Plain text extraction */}
          <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 px-1 text-start">
            {t("cv_ats_plain_text_heading")}
          </Text>
          <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800">
            <Text
              selectable
              className="text-xs font-mono text-zinc-800 dark:text-zinc-200 leading-5 text-start"
            >
              {result.plainText || t("cv_ats_empty_hint")}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
