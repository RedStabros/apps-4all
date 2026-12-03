import {
  PatientProfile,
  Medication,
  MedicalAppointment,
} from "../store/useMedStore";
import { formatMedTime } from "./timeFormat";

export interface EmergencyPdfLabels {
  title: string;
  generated: string;
  bloodType: string;
  insurance: string;
  birthDate: string;
  doctor: string;
  emergencyContact: string;
  allergies: string;
  conditions: string;
  medsHeading: string;
  colMed: string;
  colDose: string;
  colSchedule: string;
  colFood: string;
  apptsHeading: string;
  prnLabel: string;
  disclaimer: string;
  foodLabel: (f: Medication["foodInstruction"]) => string;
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

function sanitizeImageDataUri(raw?: string): string {
  if (!raw) return "";
  return /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(raw)
    ? raw
    : "";
}

export function generateEmergencyCardHtml(
  patient: PatientProfile,
  meds: Medication[],
  appointments: MedicalAppointment[],
  labels: EmergencyPdfLabels,
  lang: string,
  use24Hour = false
): string {
  const dir = isRtl(lang) ? "rtl" : "ltr";
  const today = new Date().toISOString().slice(0, 10);

  const medRows = meds
    .filter((m) => m.active)
    .map((m) => {
      const sched =
        m.scheduleType === "prn"
          ? labels.prnLabel
          : m.times.map((tm) => formatMedTime(tm, use24Hour)).join(", ");
      return `<tr>
        <td><strong>${esc(m.name)}</strong></td>
        <td><bdi>${esc(m.dosage)}</bdi></td>
        <td><bdi>${esc(sched)}</bdi></td>
        <td>${esc(labels.foodLabel(m.foodInstruction))}</td>
      </tr>`;
    })
    .join("");

  const apptRows = appointments
    .slice(0, 8)
    .map(
      (a) =>
        `<li><strong><bdi>${esc(a.date)} ${esc(formatMedTime(a.time, use24Hour))}</bdi></strong> — ${esc(
          a.title
        )}${a.location ? ` (${esc(a.location)})` : ""}${
          a.prepNotes ? ` · ${esc(a.prepNotes)}` : ""
        }</li>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="${esc(lang || "en")}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <style>
    @page { size: A4; margin: 15mm; }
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
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 3px solid #0F766E;
      padding-bottom: 10px;
      margin-bottom: 14px;
    }
    h1 { margin: 0 0 3px 0; font-size: 18pt; color: #0F766E; }
    .sub { font-size: 9pt; color: #52525b; }
    .avatar { width: 62px; height: 62px; border-radius: 999px; object-fit: cover; border: 2px solid #0F766E; }
    .allergy-banner {
      background: #fef2f2;
      border: 1.5px solid #ef4444;
      border-radius: 8px;
      padding: 9px 12px;
      margin-bottom: 14px;
      color: #991b1b;
      font-size: 10pt;
    }
    .info-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 14px;
    }
    .info-item {
      width: 48%;
      background: #f4f4f5;
      border-radius: 8px;
      padding: 8px 10px;
      font-size: 9.2pt;
    }
    .info-item strong { color: #0F766E; }
    h2 {
      font-size: 11pt;
      color: #0F766E;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid #d4d4d8;
      padding-bottom: 4px;
      margin: 14px 0 8px 0;
    }
    table { width: 100%; border-collapse: collapse; font-size: 9.4pt; }
    th, td { padding: 7px 8px; border-bottom: 1px solid #e4e4e7; text-align: start; }
    th { background: #f4f4f5; font-weight: 700; }
    ul { margin: 4px 0; padding-inline-start: 18px; }
    li { margin-bottom: 4px; }
    .disclaimer {
      margin-top: 18px;
      padding: 9px 12px;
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
    <div>
      <h1>${esc(labels.title)} — ${esc(patient.name)}</h1>
      <div class="sub">${esc(labels.generated)}: <bdi>${today}</bdi> · Medicinas 4All (Offline)</div>
    </div>
    ${
      sanitizeImageDataUri(patient.photoDataUri)
        ? `<img class="avatar" src="${sanitizeImageDataUri(
            patient.photoDataUri
          )}" alt="" />`
        : ""
    }
  </header>

  ${
    patient.allergies.trim()
      ? `<div class="allergy-banner"><strong>${esc(labels.allergies)}:</strong> ${esc(
          patient.allergies.trim()
        )}</div>`
      : ""
  }

  <div class="info-grid">
    ${
      patient.bloodType.trim()
        ? `<div class="info-item"><strong>${esc(labels.bloodType)}:</strong> <bdi>${esc(
            patient.bloodType
          )}</bdi></div>`
        : ""
    }
    ${
      patient.insurance.trim()
        ? `<div class="info-item"><strong>${esc(labels.insurance)}:</strong> ${esc(
            patient.insurance
          )}</div>`
        : ""
    }
    ${
      patient.birthDate.trim()
        ? `<div class="info-item"><strong>${esc(labels.birthDate)}:</strong> <bdi>${esc(
            patient.birthDate
          )}</bdi></div>`
        : ""
    }
    ${
      patient.doctor.trim()
        ? `<div class="info-item"><strong>${esc(labels.doctor)}:</strong> ${esc(
            patient.doctor
          )}</div>`
        : ""
    }
    ${
      patient.emergencyContact.trim()
        ? `<div class="info-item"><strong>${esc(labels.emergencyContact)}:</strong> <bdi>${esc(
            patient.emergencyContact
          )}</bdi></div>`
        : ""
    }
    ${
      patient.conditions.trim()
        ? `<div class="info-item"><strong>${esc(labels.conditions)}:</strong> ${esc(
            patient.conditions
          )}</div>`
        : ""
    }
  </div>

  <h2>${esc(labels.medsHeading)}</h2>
  <table>
    <thead>
      <tr>
        <th>${esc(labels.colMed)}</th>
        <th>${esc(labels.colDose)}</th>
        <th>${esc(labels.colSchedule)}</th>
        <th>${esc(labels.colFood)}</th>
      </tr>
    </thead>
    <tbody>${medRows}</tbody>
  </table>

  ${apptRows ? `<h2>${esc(labels.apptsHeading)}</h2><ul>${apptRows}</ul>` : ""}

  <div class="disclaimer">${esc(labels.disclaimer)}</div>
</body>
</html>`;
}

