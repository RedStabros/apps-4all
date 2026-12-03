import { NativeModules, Platform } from "react-native";
import type {
  PatientProfile,
  Medication,
  DoseLog,
  MedicalAppointment,
  MedSettings,
} from "../store/useMedStore";
import { formatMedTime, getCurrentHHMM } from "./timeFormat";

export interface WidgetDoseItem {
  medId: string;
  patientId: string;
  dateKey: string;
  scheduledTime: string;
  displayTime: string;
  title: string;
  subtitle: string;
}

export interface MedWidgetPayload {
  header: string;
  badgeText: string;
  pendingCount: number;
  allDoneBadge: string;
  pendingBadgeTemplate: string;
  seniorMode: boolean;
  discreet: boolean;
  emptyTitle: string;
  emptySub: string;
  doses: WidgetDoseItem[];
  footerText: string;
  footerTab: "appts" | "meds" | "today";
}

function addDaysToKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + days, 12, 0, 0, 0);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function formatShortDate(dateKey: string, todayKey: string, tomorrowKey: string, t: (k: string, opts?: Record<string, unknown>) => string): string {
  if (dateKey === todayKey) return t("med_widget_today_short");
  if (dateKey === tomorrowKey) return t("med_widget_tomorrow_short");
  const parts = dateKey.split("-");
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}`;
}

export function buildMedWidgetPayload(params: {
  patients: PatientProfile[];
  medications: Medication[];
  doseLogs: DoseLog[];
  appointments: MedicalAppointment[];
  settings: MedSettings;
  today: string;
  t: (key: string, opts?: Record<string, unknown>) => string;
}): MedWidgetPayload {
  const { patients, medications, doseLogs, appointments, settings, today, t } = params;
  const discreet = Boolean(settings.biometricLock);
  const seniorMode = Boolean(settings.seniorMode);
  const use24Hour = Boolean(settings.use24Hour);
  const nowHHMM = getCurrentHHMM();
  const multiPatient = patients.length > 1;
  const patientMap = new Map(patients.map((p) => [p.id, p.name]));

  // 1. Collect all pending scheduled doses for TODAY across all active medications
  const activeScheduled = medications.filter(
    (m) => m.active && m.scheduleType !== "prn" && m.times.length > 0
  );

  const pendingDoses: WidgetDoseItem[] = [];
  for (const m of activeScheduled) {
    const pName = patientMap.get(m.patientId) || "";
    for (const hhmm of m.times) {
      const done = doseLogs.some(
        (l) =>
          l.medId === m.id &&
          l.dateKey === today &&
          l.scheduledTime === hhmm &&
          (l.status === "taken" || l.status === "skipped")
      );
      if (done) continue;

      const title = discreet
        ? t("med_widget_discreet_dose")
        : `${m.name}${m.dosage ? ` · ${m.dosage}` : ""}`;
      const subParts: string[] = [];
      if (!discreet && multiPatient && pName) subParts.push(pName);
      if (!discreet && m.foodInstruction !== "any") {
        subParts.push(t(`med_food_${m.foodInstruction}`));
      }

      pendingDoses.push({
        medId: m.id,
        patientId: m.patientId,
        dateKey: today,
        scheduledTime: hhmm,
        displayTime: formatMedTime(hhmm, use24Hour),
        title,
        subtitle: subParts.join(" · "),
      });
    }
  }

  pendingDoses.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));

  const pendingCount = pendingDoses.length;
  const allDoneBadge = t("med_widget_all_done_badge");
  const pendingBadgeTemplate = t("med_widget_pending_badge", { count: "__N__" }).replace("__N__", "%d");
  const badgeText =
    activeScheduled.length === 0
      ? ""
      : pendingCount === 0
        ? allDoneBadge
        : t("med_widget_pending_badge", { count: pendingCount });

  // Empty/All-done state
  let emptyTitle = t("med_widget_no_meds_title");
  let emptySub = t("med_widget_no_meds_sub");
  if (activeScheduled.length > 0 && pendingCount === 0) {
    emptyTitle = t("med_widget_all_done_title");
    const earliestTomorrow = activeScheduled
      .flatMap((m) =>
        m.times.map((hhmm) => ({
          hhmm,
          name: m.name,
        }))
      )
      .sort((a, b) => a.hhmm.localeCompare(b.hhmm))[0];
    if (earliestTomorrow) {
      const formattedNext = formatMedTime(earliestTomorrow.hhmm, use24Hour);
      emptySub = discreet
        ? t("med_widget_next_tomorrow_discreet", { time: formattedNext })
        : t("med_widget_next_tomorrow", {
            time: formattedNext,
            name: earliestTomorrow.name,
          });
    } else {
      emptySub = "";
    }
  }

  // 2. Footer: Upcoming appointments & lab exams (strictly future if today, up to +7 days)
  const tomorrow = addDaysToKey(today, 1);
  const weekEnd = addDaysToKey(today, 7);
  const weekEvents = appointments
    .filter((a) => {
      if (a.date < today || a.date > weekEnd) return false;
      if (a.date === today) {
        const apptTime = (a.time || "23:59").trim();
        if (/^\d{1,2}:\d{2}$/.test(apptTime)) {
          const norm = apptTime.length === 4 ? `0${apptTime}` : apptTime;
          if (norm < nowHHMM) return false;
        }
      }
      return true;
    })
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  let footerText = "";
  let footerTab: "appts" | "meds" | "today" = "appts";

  if (weekEvents.length > 0) {
    const next = weekEvents[0];
    const dayLabel = formatShortDate(next.date, today, tomorrow, t);
    const timeLabel = next.time ? formatMedTime(next.time, use24Hour) : "";
    const extraCount = weekEvents.length - 1;
    const extraSuffix =
      extraCount > 0 ? ` (+${extraCount})` : "";
    if (discreet) {
      footerText = `${t("med_widget_week_event_discreet", {
        day: dayLabel,
        time: timeLabel,
      })}${extraSuffix}`.trim();
    } else {
      const pName = multiPatient ? patientMap.get(next.patientId) || "" : "";
      const who = pName ? ` · ${pName}` : "";
      footerText = `${dayLabel} ${timeLabel} · ${next.title}${who}${extraSuffix}`.trim();
    }
    footerTab = "appts";
  } else if (!discreet) {
    // Fallback: low-stock warning if any active med is running low
    const lowStock = medications
      .filter((m) => m.active && m.stockCount > 0 && m.stockCount <= m.lowStockThreshold)
      .sort((a, b) => a.stockCount - b.stockCount)[0];
    if (lowStock) {
      footerText = t("med_widget_low_stock_footer", {
        name: lowStock.name,
        count: lowStock.stockCount,
      });
      footerTab = "meds";
    }
  }

  return {
    header: t("med_app_name"),
    badgeText,
    pendingCount,
    allDoneBadge,
    pendingBadgeTemplate,
    seniorMode,
    discreet,
    emptyTitle,
    emptySub,
    doses: pendingDoses.slice(0, 20),
    footerText,
    footerTab,
  };
}

export function syncMedWidget(payload: MedWidgetPayload): void {
  if (Platform.OS !== "android") return;
  try {
    NativeModules.MedWidget4All?.updateWidgetData?.(JSON.stringify(payload));
  } catch {
    // Non-fatal
  }
}

export async function consumeMedWidgetPendingTaken(
  logDose: (
    medId: string,
    patientId: string,
    dateKey: string,
    scheduledTime: string,
    status: "taken" | "skipped" | "snoozed"
  ) => void
): Promise<number> {
  if (Platform.OS !== "android") return 0;
  try {
    const raw: string = await NativeModules.MedWidget4All?.consumePendingTaken?.();
    if (!raw || raw === "[]") return 0;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return 0;
    let applied = 0;
    for (const item of parsed) {
      if (item?.medId && item?.patientId && item?.dateKey && item?.scheduledTime) {
        logDose(item.medId, item.patientId, item.dateKey, item.scheduledTime, "taken");
        applied++;
      }
    }
    return applied;
  } catch {
    return 0;
  }
}

export async function consumeMedWidgetInitialTab(): Promise<"today" | "appts" | "meds" | null> {
  if (Platform.OS !== "android") return null;
  try {
    const tab = await NativeModules.MedWidget4All?.consumeInitialTab?.();
    if (tab === "today" || tab === "appts" || tab === "meds") return tab;
    return null;
  } catch {
    return null;
  }
}

