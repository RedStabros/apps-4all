import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import { FileDown, EyeOff, Eye, Activity } from "lucide-react-native";
import { CycleStats, DayLog } from "../utils/cycleMath";
import { generateMedicalReportHtml } from "../utils/medicalPdfGenerator";

interface HistoryMedicalTabProps {
  stats: CycleStats;
  dayLogs: Record<string, DayLog>;
  accentColor: string;
  onToggleExclude: (startDate: string) => void;
}

export function HistoryMedicalTab({
  stats,
  dayLogs,
  accentColor,
  onToggleExclude,
}: HistoryMedicalTabProps) {
  const { t } = useTranslation();
  const [exporting, setExporting] = useState(false);

  const handleExportMedicalPdf = async () => {
    setExporting(true);
    try {
      const html = generateMedicalReportHtml(
        stats,
        dayLogs,
        {
          reportTitle: t("ciclo_pdf_title"),
          generatedOn: t("ciclo_pdf_generated"),
          summaryHeading: t("ciclo_pdf_summary"),
          medianCycle: t("ciclo_median_cycle"),
          cycleRange: t("ciclo_range_label"),
          avgPeriod: t("ciclo_avg_period"),
          daysUnit: t("ciclo_days_unit"),
          cyclesHeading: t("ciclo_history_heading"),
          colStart: t("ciclo_col_start"),
          colEnd: t("ciclo_col_end"),
          colPeriod: t("ciclo_col_period"),
          colCycle: t("ciclo_col_cycle"),
          colStatus: t("ciclo_col_status"),
          statusNormal: t("ciclo_status_normal"),
          statusAtypical: t("ciclo_status_atypical"),
          statusOngoing: t("ciclo_status_ongoing"),
          symptomsHeading: t("ciclo_top_symptoms"),
          notesHeading: t("ciclo_pdf_notes"),
          disclaimer: t("ciclo_medical_disclaimer"),
          symptomLabel: (id) => t(`ciclo_sym_${id}`),
        },
        i18n.language
      );
      const { uri } = await Print.printToFileAsync({ html });
      const target = `${FileSystem.cacheDirectory}Ciclo_4All_Reporte_Medico.pdf`;
      await FileSystem.copyAsync({ from: uri, to: target });
      await Sharing.shareAsync(target, {
        mimeType: "application/pdf",
        dialogTitle: t("ciclo_export_medical_pdf"),
        UTI: "com.adobe.pdf",
      });
    } catch {
      Alert.alert(t("ciclo_app_name"), t("ciclo_export_error"));
    } finally {
      setExporting(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: 56 }}
    >
      {/* KPI Stats */}
      <View className="flex-row gap-2.5 mb-4">
        <View className="flex-1 bg-white dark:bg-zinc-900 rounded-2xl p-3.5 border border-zinc-200 dark:border-zinc-800">
          <Text className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 text-start">
            {t("ciclo_median_cycle")}
          </Text>
          <Text className="text-xl font-black text-zinc-900 dark:text-white mt-1 text-start">
            {stats.medianCycleLength} {t("ciclo_days_short")}
          </Text>
        </View>
        <View className="flex-1 bg-white dark:bg-zinc-900 rounded-2xl p-3.5 border border-zinc-200 dark:border-zinc-800">
          <Text className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 text-start">
            {t("ciclo_range_label")}
          </Text>
          <Text className="text-xl font-black text-teal-700 dark:text-teal-400 mt-1 text-start">
            {stats.minCycleLength}–{stats.maxCycleLength} {t("ciclo_days_short")}
          </Text>
        </View>
        <View className="flex-1 bg-white dark:bg-zinc-900 rounded-2xl p-3.5 border border-zinc-200 dark:border-zinc-800">
          <Text className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 text-start">
            {t("ciclo_avg_period")}
          </Text>
          <Text className="text-xl font-black text-zinc-900 dark:text-white mt-1 text-start">
            {stats.avgPeriodLength} {t("ciclo_days_short")}
          </Text>
        </View>
      </View>

      {/* Export Medical PDF CTA */}
      <TouchableOpacity
        disabled={exporting}
        onPress={handleExportMedicalPdf}
        className="flex-row items-center justify-center py-3.5 rounded-2xl bg-teal-700 dark:bg-teal-500 mb-4"
        style={{ opacity: exporting ? 0.6 : 1 }}
      >
        <FileDown size={18} color="#ffffff" />
        <Text className="text-sm font-bold text-white ms-2">
          {exporting ? t("ciclo_generating_pdf") : t("ciclo_export_medical_pdf")}
        </Text>
      </TouchableOpacity>

      {/* Cycle List with Exclude Atypical toggle */}
      <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2 px-1 text-start">
        {t("ciclo_history_heading")} ({stats.cycles.length})
      </Text>
      {stats.cycles.length === 0 ? (
        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 items-center mb-4">
          <Activity size={28} color="#a1a1aa" />
          <Text className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 text-center">
            {t("ciclo_history_empty")}
          </Text>
        </View>
      ) : (
        <View className="gap-2.5 mb-4">
          {stats.cycles.map((c) => (
            <View
              key={c.startDate}
              className={`bg-white dark:bg-zinc-900 rounded-2xl p-3.5 border ${
                c.excluded
                  ? "border-amber-300 dark:border-amber-800 opacity-75"
                  : "border-zinc-200 dark:border-zinc-800"
              }`}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-1 me-2">
                  <Text className="text-sm font-bold text-zinc-900 dark:text-white text-start">
                    {c.startDate} → {c.endDate}
                  </Text>
                  <Text className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 text-start">
                    {t("ciclo_col_period")}: {c.periodLength}{" "}
                    {t("ciclo_days_unit")}
                    {c.cycleLength !== null
                      ? ` · ${t("ciclo_col_cycle")}: ${c.cycleLength} ${t(
                          "ciclo_days_unit"
                        )}`
                      : ` · ${t("ciclo_status_ongoing")}`}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => onToggleExclude(c.startDate)}
                  className="flex-row items-center px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                >
                  {c.excluded ? (
                    <Eye size={14} color={accentColor} />
                  ) : (
                    <EyeOff size={14} color="#71717a" />
                  )}
                  <Text className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300 ms-1">
                    {c.excluded
                      ? t("ciclo_include_btn")
                      : t("ciclo_exclude_atypical")}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Top symptoms */}
      {stats.topSymptoms.length > 0 && (
        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800">
          <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2.5 text-start">
            {t("ciclo_top_symptoms")}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {stats.topSymptoms.map((s) => (
              <View
                key={s.id}
                className="px-3 py-1.5 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800"
              >
                <Text className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                  {t(`ciclo_sym_${s.id}`)} ({s.count})
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

