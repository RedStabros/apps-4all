import React from "react";
import { Modal, View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { X, HelpCircle, ShieldCheck } from "lucide-react-native";

interface QuickHelpModalProps {
  visible: boolean;
  accentColor: string;
  onClose: () => void;
}

export function QuickHelpModal({
  visible,
  accentColor,
  onClose,
}: QuickHelpModalProps) {
  const { t } = useTranslation();

  const items = [
    { title: t("ciclo_help_1_title"), desc: t("ciclo_help_1_desc") },
    { title: t("ciclo_help_2_title"), desc: t("ciclo_help_2_desc") },
    { title: t("ciclo_help_3_title"), desc: t("ciclo_help_3_desc") },
    { title: t("ciclo_help_4_title"), desc: t("ciclo_help_4_desc") },
  ];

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
          <View className="flex-row items-center">
            <HelpCircle size={19} color={accentColor} />
            <Text className="text-base font-black text-zinc-900 dark:text-white ms-2">
              {t("ciclo_help_title")}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
          >
            <X size={16} color="#71717a" />
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1 px-4 pt-4"
          contentContainerStyle={{ paddingBottom: 56 }}
        >
          <View className="gap-3 mb-4">
            {items.map((item, idx) => (
              <View
                key={idx}
                className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800"
              >
                <Text className="text-sm font-bold text-zinc-900 dark:text-white mb-1 text-start">
                  {item.title}
                </Text>
                <Text className="text-xs text-zinc-600 dark:text-zinc-400 leading-5 text-start">
                  {item.desc}
                </Text>
              </View>
            ))}
          </View>

          <View className="bg-teal-50/70 dark:bg-teal-950/30 rounded-2xl p-4 border border-teal-200 dark:border-teal-800 flex-row items-start">
            <ShieldCheck size={18} color={accentColor} />
            <Text className="text-xs text-teal-900 dark:text-teal-200 ms-2.5 flex-1 leading-5 text-start">
              {t("ciclo_medical_disclaimer")}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

