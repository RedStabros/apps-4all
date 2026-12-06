import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  useColorScheme,
} from "react-native";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import {
  FileDown,
  EyeOff,
  Eye,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Pencil,
} from "lucide-react-native";
import { CycleStats, DayLog } from "../utils/cycleMath";
import { generateMedicalReportHtml } from "../utils/medicalPdfGenerator";
import type { ResolvedCycleTheme } from "../utils/themeTokens";

interface HistoryMedicalTabProps {
  stats: CycleStats;
  dayLogs: Record<string, DayLog>;
  lutealPhaseLength: number;
  theme: ResolvedCycleTheme;
  onToggleExclude: (startDate: string) => void;
  onOpenAudit: () => void;
}

export function HistoryMedicalTab({
  stats,
  dayLogs,
  lutealPhaseLength,
  theme,
  onToggleExclude,
  onOpenAudit,
}: HistoryMedicalTabProps) {
  const { t } = useTranslation();
  const isDark = theme.isDarkSurface;
  const accentColor = theme.accent;
  const accentSoft = theme.accentSoft;
  const periodFill = theme.periodFill;
  const periodSoft = theme.periodSoft;
  const [exporting, setExporting] = useState(false);

  // Completed cycles for bar chart (oldest -> newest, up to 6)
  const completedCycles = useMemo(
    () =>
      [...stats.cycles]
        .reverse()
        .filter((c) => !c.excluded && c.cycleLength !== null)
        .slice(-6),
    [stats.cycles]
  );

  // Recent periods for period-length bar chart (oldest -> newest, up to 6)
  const recentPeriods = useMemo(
    () =>
      [...stats.cycles]
        .reverse()
        .filter((c) => !c.excluded && c.periodLength >= 1)
        .slice(-6),
    [stats.cycles]
  );

  const cycleVariation = useMemo(() => {
    if (completedCycles.length < 2) return null;
    const prev = completedCycles[completedCycles.length - 2].cycleLength || 0;
    const curr = completedCycles[completedCycles.length - 1].cycleLength || 0;
    return curr - prev;
  }, [completedCycles]);

  const periodRange = useMemo(() => {
    if (recentPeriods.length === 0) return null;
    const lens = recentPeriods.map((p) => p.periodLength);
    return { min: Math.min(...lens), max: Math.max(...lens) };
  }, [recentPeriods]);

  const periodVariation = useMemo(() => {
    if (recentPeriods.length < 2) return null;
    const prev = recentPeriods[recentPeriods.length - 2].periodLength;
    const curr = recentPeriods[recentPeriods.length - 1].periodLength;
    return curr - prev;
  }, [recentPeriods]);

  // Group cycles by year for cleaner chronology
  const cyclesByYear = useMemo(() => {
    const groups: { year: string; items: typeof stats.cycles }[] = [];
    for (const c of stats.cycles) {
      const y = c.startDate.slice(0, 4);
      const last = groups[groups.length - 1];
      if (last && last.year === y) last.items.push(c);
      else groups.push({ year: y, items: [c] });
    }
    return groups;
  }, [stats.cycles]);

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
          lutealPhase: t("ciclo_setting_luteal_len"),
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
          vitalsHeading: t("ciclo_mod_vitals"),
          notesHeading: t("ciclo_pdf_notes"),
          disclaimer: t("ciclo_medical_disclaimer"),
          symptomLabel: (id) => t(`ciclo_sym_${id}`),
        },
        i18n.language,
        lutealPhaseLength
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

  const renderBarChart = (
    values: { key: string; value: number; label: string }[],
    avgValue: number,
    barColor: string,
    lineColor: string
  ) => {
    const maxVal = Math.max(avgValue + 4, ...values.map((v) => v.value), 10);
    const chartH = 92;
    const avgBottom = Math.min(chartH - 6, Math.max(8, (avgValue / maxVal) * chartH));

    return (
      <View className="mt-3 mb-2">
        <View
          className="flex-row items-end justify-around relative px-2"
          style={{ height: chartH }}
        >
          {/* Average horizontal reference line */}
          <View
            className="absolute left-0 right-0 flex-row items-center"
            style={{ bottom: avgBottom }}
          >
            <View
              className="flex-1 h-[1.5px]"
              style={{ backgroundColor: lineColor, opacity: 0.7 }}
            />
            <Text
              className="text-[9px] font-black ms-1"
              style={{ color: lineColor }}
            >
              {t("ciclo_chart_avg")}
            </Text>
          </View>

          {values.map((item) => {
            const h = Math.max(12, Math.round((item.value / maxVal) * (chartH - 8)));
            return (
              <View key={item.key} className="items-center">
                <View
                  className="w-7 rounded-t-lg"
                  style={{ height: h, backgroundColor: barColor }}
                />
              </View>
            );
          })}
        </View>

        <View className="flex-row justify-around px-2 mt-1.5">
          {values.map((item) => (
            <View key={`lbl_${item.key}`} className="items-center w-9">
              <Text className="text-xs font-black text-zinc-900 dark:text-white">
                {item.value}
              </Text>
              <Text className="text-[9px] text-zinc-400">
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      className="flex-1 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: 56 }}
    >
      {/* KPI Stats */}
      <View className="flex-row gap-2.5 mb-4">
        <View
          className="flex-1 rounded-2xl p-3.5 border"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
        >
          <Text
            className="text-[11px] font-bold text-start"
            style={{ color: theme.textMuted }}
          >
            {t("ciclo_median_cycle")}
          </Text>
          <Text
            className="text-xl font-black mt-1 text-start"
            style={{ color: theme.textPrimary }}
          >
            {stats.medianCycleLength} {t("ciclo_days_short")}
          </Text>
        </View>
        <View
          className="flex-1 rounded-2xl p-3.5 border"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
        >
          <Text
            className="text-[11px] font-bold text-start"
            style={{ color: theme.textMuted }}
          >
            {t("ciclo_range_label")}
          </Text>
          <Text
            className="text-xl font-black mt-1 text-start"
            style={{ color: accentColor }}
          >
            {stats.minCycleLength}–{stats.maxCycleLength} {t("ciclo_days_short")}
          </Text>
        </View>
        <View
          className="flex-1 rounded-2xl p-3.5 border"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.border }}
        >
          <Text
            className="text-[11px] font-bold text-start"
            style={{ color: theme.textMuted }}
          >
            {t("ciclo_avg_period")}
          </Text>
          <Text
            className="text-xl font-black mt-1 text-start"
            style={{ color: theme.textPrimary }}
          >
            {stats.avgPeriodLength} {t("ciclo_days_short")}
          </Text>
        </View>
      </View>

      {/* Export Medical PDF CTA */}
      <TouchableOpacity
        disabled={exporting}
        onPress={handleExportMedicalPdf}
        className="flex-row items-center justify-center py-3.5 rounded-2xl mb-4"
        style={{ backgroundColor: accentColor, opacity: exporting ? 0.6 : 1 }}
      >
        <FileDown size={18} color="#ffffff" />
        <Text className="text-sm font-bold text-white ms-2">
          {exporting ? t("ciclo_generating_pdf") : t("ciclo_export_medical_pdf")}
        </Text>
      </TouchableOpacity>

      {/* Cycle Length Bar Chart Card */}
      <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-4">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-black text-zinc-900 dark:text-white">
            {t("ciclo_setting_cycle_len")}
          </Text>
          {completedCycles.length >= 2 && (
            <View className="flex-row items-center">
              {stats.isIrregular ? (
                <AlertTriangle size={14} color="#d97706" />
              ) : (
                <CheckCircle2 size={14} color="#16a34a" />
              )}
              <Text
                className="text-xs font-bold ms-1"
                style={{ color: stats.isIrregular ? "#d97706" : "#16a34a" }}
              >
                {stats.isIrregular
                  ? t("ciclo_chart_irregular")
                  : t("ciclo_status_normal")}
              </Text>
            </View>
          )}
        </View>

        {completedCycles.length >= 2 ? (
          <>
            <Text className="text-xl font-black text-zinc-900 dark:text-white mt-1 text-start">
              {stats.minCycleLength}–{stats.maxCycleLength} {t("ciclo_days_unit")}
            </Text>
            {renderBarChart(
              completedCycles.map((c) => ({
                key: c.startDate,
                value: c.cycleLength || stats.medianCycleLength,
                label: c.startDate.slice(5),
              })),
              stats.medianCycleLength,
              isDark ? "rgba(96,165,250,0.45)" : "#BFDBFE",
              accentColor
            )}
            {cycleVariation !== null && (
              <View className="flex-row items-center justify-between pt-2.5 mt-2 border-t border-zinc-100 dark:border-zinc-800">
                <Text className="text-xs text-zinc-500 dark:text-zinc-400">
                  {t("ciclo_chart_variation")}
                </Text>
                <Text className="text-xs font-black text-zinc-900 dark:text-white">
                  {cycleVariation > 0 ? `+${cycleVariation}` : cycleVariation}{" "}
                  {t("ciclo_days_unit")}
                </Text>
              </View>
            )}
          </>
        ) : (
          <View className="mt-2.5 bg-zinc-50 dark:bg-zinc-800/70 rounded-xl p-3 flex-row items-center justify-between">
            <Text className="text-xs text-zinc-500 dark:text-zinc-400 flex-1 me-2 text-start">
              {t("ciclo_chart_need_more")}
            </Text>
            <TouchableOpacity onPress={onOpenAudit}>
              <Text
                className="text-xs font-black"
                style={{ color: periodFill }}
              >
                {t("ciclo_btn_change_period")}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Period Length Bar Chart Card */}
      {recentPeriods.length >= 2 && periodRange && (
        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 mb-4">
          <Text className="text-sm font-black text-zinc-900 dark:text-white text-start">
            {t("ciclo_setting_period_len")}
          </Text>
          <Text className="text-xl font-black text-zinc-900 dark:text-white mt-1 text-start">
            {periodRange.min === periodRange.max
              ? `${periodRange.min}`
              : `${periodRange.min}–${periodRange.max}`}{" "}
            {t("ciclo_days_unit")}
          </Text>
          {renderBarChart(
            recentPeriods.map((c) => ({
              key: c.startDate,
              value: c.periodLength,
              label: c.startDate.slice(5),
            })),
            stats.avgPeriodLength,
            isDark ? "rgba(251,113,133,0.45)" : periodSoft,
            periodFill
          )}
          {periodVariation !== null && (
            <View className="flex-row items-center justify-between pt-2.5 mt-2 border-t border-zinc-100 dark:border-zinc-800">
              <Text className="text-xs text-zinc-500 dark:text-zinc-400">
                {t("ciclo_chart_variation")}
              </Text>
              <Text className="text-xs font-black text-zinc-900 dark:text-white">
                {periodVariation > 0 ? `+${periodVariation}` : periodVariation}{" "}
                {t("ciclo_days_unit")}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Chronology by Year + Exclude Atypical toggle */}
      <View className="flex-row items-center justify-between mb-2 px-1">
        <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          {t("ciclo_history_heading")} ({stats.cycles.length})
        </Text>
        <TouchableOpacity
          onPress={onOpenAudit}
          className="flex-row items-center px-2.5 py-1 rounded-full"
          style={{ backgroundColor: accentSoft }}
        >
          <Pencil size={11} color={accentColor} />
          <Text
            className="text-[11px] font-bold ms-1"
            style={{ color: accentColor }}
          >
            {t("ciclo_btn_change_period")}
          </Text>
        </TouchableOpacity>
      </View>

      {stats.cycles.length === 0 ? (
        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 items-center mb-4">
          <Activity size={28} color="#a1a1aa" />
          <Text className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 text-center">
            {t("ciclo_history_empty")}
          </Text>
        </View>
      ) : (
        <View className="gap-3 mb-4">
          {cyclesByYear.map((group) => (
            <View key={group.year} className="gap-2">
              <Text className="text-xs font-black text-zinc-400 px-1 text-start">
                {group.year}
              </Text>
              {group.items.map((c) => (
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
                      <View className="flex-row items-center">
                        <View
                          className="w-2 h-2 rounded-full me-2"
                          style={{ backgroundColor: periodFill }}
                        />
                        <Text className="text-sm font-bold text-zinc-900 dark:text-white text-start">
                          {c.startDate} → {c.endDate}
                        </Text>
                      </View>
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
                className="px-3 py-1.5 rounded-full border"
                style={{
                  backgroundColor: accentSoft,
                  borderColor: accentColor,
                }}
              >
                <Text
                  className="text-xs font-semibold"
                  style={{ color: accentColor }}
                >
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
