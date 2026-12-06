import { CycleStats, DayLog } from "./cycleMath";

export interface MedicalPdfLabels {
  reportTitle: string;
  generatedOn: string;
  summaryHeading: string;
  medianCycle: string;
  cycleRange: string;
  avgPeriod: string;
  lutealPhase?: string;
  daysUnit: string;
  cyclesHeading: string;
  colStart: string;
  colEnd: string;
  colPeriod: string;
  colCycle: string;
  colStatus: string;
  statusNormal: string;
  statusAtypical: string;
  statusOngoing: string;
  symptomsHeading: string;
  vitalsHeading?: string;
  notesHeading: string;
  disclaimer: string;
  symptomLabel: (id: string) => string;
}

const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);
function isRtl(lang: string): boolean {
  return RTL_LANGS.has((lang || "en").toLowerCase().split("-")[0]);
}

function esc(s: string): string {
  return (s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function generateMedicalReportHtml(
  stats: CycleStats,
  dayLogs: Record<string, DayLog>,
  labels: MedicalPdfLabels,
  lang: string,
  lutealPhaseLength = 14
): string {
  const dir = isRtl(lang) ? "rtl" : "ltr";
  const todayStr = new Date().toISOString().slice(0, 10);
  const recentCycles = stats.cycles.slice(0, 12);

  const rowsHtml = recentCycles
    .map((c) => {
      const status = c.excluded
        ? labels.statusAtypical
        : c.cycleLength === null
          ? labels.statusOngoing
          : labels.statusNormal;
      return `<tr>
        <td><bdi>${esc(c.startDate)}</bdi></td>
        <td><bdi>${esc(c.endDate)}</bdi></td>
        <td><bdi>${c.periodLength} ${esc(labels.daysUnit)}</bdi></td>
        <td><bdi>${
          c.cycleLength !== null ? `${c.cycleLength} ${esc(labels.daysUnit)}` : "—"
        }</bdi></td>
        <td>${esc(status)}</td>
      </tr>`;
    })
    .join("");

  const symptomsHtml = stats.topSymptoms
    .map(
      (s) =>
        `<span class="chip">${esc(labels.symptomLabel(s.id))} (<bdi>${s.count}</bdi>)</span>`
    )
    .join("");

  const recentNotes = Object.values(dayLogs)
    .filter((l) => l.note && l.note.trim())
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 10)
    .map(
      (l) =>
        `<li><strong><bdi>${esc(l.date)}</bdi>:</strong> ${esc(l.note.trim())}</li>`
    )
    .join("");

  const recentVitals = Object.values(dayLogs)
    .filter((l) => l.temperature != null || l.weight != null)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 10)
    .map((l) => {
      const parts: string[] = [];
      if (l.temperature != null) parts.push(`${l.temperature} °C`);
      if (l.weight != null) parts.push(`${l.weight} kg`);
      return `<li><strong><bdi>${esc(l.date)}</bdi>:</strong> <bdi>${esc(parts.join(" · "))}</bdi></li>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="${esc(lang || "en")}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <style>
    @page { size: A4; margin: 16mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #18181b;
      font-size: 10pt;
      line-height: 1.48;
      text-align: start;
    }
    header {
      border-bottom: 2.5px solid #0F766E;
      padding-bottom: 10px;
      margin-bottom: 16px;
    }
    h1 { margin: 0 0 4px 0; font-size: 18pt; color: #0F766E; }
    .sub { font-size: 9pt; color: #52525b; }
    .kpi-grid { display: flex; gap: 10px; margin-bottom: 16px; }
    .kpi {
      flex: 1;
      background: #f4f4f5;
      border-inline-start: 3px solid #0F766E;
      border-radius: 8px;
      padding: 10px 12px;
    }
    .kpi-label { font-size: 8.5pt; color: #52525b; text-transform: uppercase; letter-spacing: 0.04em; }
    .kpi-val { font-size: 14pt; font-weight: 800; color: #09090b; margin-top: 2px; }
    h2 {
      font-size: 11pt;
      color: #0F766E;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid #d4d4d8;
      padding-bottom: 4px;
      margin: 16px 0 8px 0;
    }
    table { width: 100%; border-collapse: collapse; font-size: 9.2pt; }
    th, td { padding: 7px 8px; border-bottom: 1px solid #e4e4e7; text-align: start; }
    th { background: #f4f4f5; font-weight: 700; color: #27272a; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip {
      padding: 4px 10px;
      background: #f0fdfa;
      border: 1px solid #99f6e4;
      border-radius: 999px;
      font-size: 8.8pt;
      color: #115e59;
    }
    ul { margin: 4px 0; padding-inline-start: 18px; }
    li { margin-bottom: 4px; }
    .disclaimer {
      margin-top: 20px;
      padding: 10px 12px;
      background: #fafafa;
      border: 1px solid #e4e4e7;
      border-radius: 8px;
      font-size: 8.4pt;
      color: #52525b;
    }
  </style>
</head>
<body>
  <header>
    <h1>${esc(labels.reportTitle)}</h1>
    <div class="sub">${esc(labels.generatedOn)}: <bdi>${todayStr}</bdi> · Ciclo 4All (100% Offline)${
      labels.lutealPhase
        ? ` · ${esc(labels.lutealPhase)}: <bdi>${lutealPhaseLength} ${esc(labels.daysUnit)}</bdi>`
        : ""
    }</div>
  </header>

  <div class="kpi-grid">
    <div class="kpi">
      <div class="kpi-label">${esc(labels.medianCycle)}</div>
      <div class="kpi-val"><bdi>${stats.medianCycleLength} ${esc(labels.daysUnit)}</bdi></div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${esc(labels.cycleRange)}</div>
      <div class="kpi-val"><bdi>${stats.minCycleLength}–${stats.maxCycleLength} ${esc(labels.daysUnit)}</bdi></div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${esc(labels.avgPeriod)}</div>
      <div class="kpi-val"><bdi>${stats.avgPeriodLength} ${esc(labels.daysUnit)}</bdi></div>
    </div>
  </div>

  <h2>${esc(labels.cyclesHeading)}</h2>
  <table>
    <thead>
      <tr>
        <th>${esc(labels.colStart)}</th>
        <th>${esc(labels.colEnd)}</th>
        <th>${esc(labels.colPeriod)}</th>
        <th>${esc(labels.colCycle)}</th>
        <th>${esc(labels.colStatus)}</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  ${
    symptomsHtml
      ? `<h2>${esc(labels.symptomsHeading)}</h2><div class="chips">${symptomsHtml}</div>`
      : ""
  }

  ${
    recentVitals && labels.vitalsHeading
      ? `<h2>${esc(labels.vitalsHeading)}</h2><ul>${recentVitals}</ul>`
      : ""
  }

  ${
    recentNotes
      ? `<h2>${esc(labels.notesHeading)}</h2><ul>${recentNotes}</ul>`
      : ""
  }

  <div class="disclaimer">${esc(labels.disclaimer)}</div>
</body>
</html>`;
}

