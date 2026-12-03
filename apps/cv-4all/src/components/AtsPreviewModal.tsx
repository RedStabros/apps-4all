import React from "react";
import {
  Modal,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { X, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react-native";
import { AtsCheckResult } from "../utils/cvPdfGenerator";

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
        >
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
