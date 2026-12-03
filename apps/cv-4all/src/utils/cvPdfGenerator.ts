import {
  CvProfile,
  CvSectionKey,
  CvTemplateId,
  DEFAULT_SECTION_ORDER,
} from "../store/useCvStore";

export interface CvPdfLabels {
  summary: string;
  experience: string;
  education: string;
  skills: string;
  projects: string;
  certifications: string;
  languages: string;
  present: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
}

export interface AtsCheckResult {
  score: number;
  isAtsTemplate: boolean;
  checks: {
    key: string;
    passed: boolean;
  }[];
  plainText: string;
}

const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);

export function isRtlLang(lang: string): boolean {
  const base = (lang || "en").toLowerCase().split("-")[0];
  return RTL_LANGS.has(base);
}

export function isAtsVerifiedTemplate(templateId: CvTemplateId): boolean {
  return (
    templateId === "ats-harvard" ||
    templateId === "ats-tech" ||
    templateId === "ats-executive"
  );
}

function escapeHtml(text: string): string {
  return (text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeUrl(raw: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function sanitizeImageDataUri(raw?: string): string {
  if (!raw) return "";
  return /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(raw)
    ? raw
    : "";
}

function splitBullets(raw: string): string[] {
  return (raw || "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•\-*]+/, "").trim())
    .filter(Boolean);
}

function getSectionHeading(
  profile: CvProfile,
  key: CvSectionKey,
  labels: CvPdfLabels
): string {
  const custom = profile.sectionTitles?.[key]?.trim();
  return custom || labels[key];
}

export function analyzeAtsReadiness(
  profile: CvProfile,
  labels: CvPdfLabels
): AtsCheckResult {
  const isAtsTemplate = isAtsVerifiedTemplate(profile.templateId);
  const hasContact = Boolean(
    profile.personal.fullName.trim() &&
    (profile.personal.email.trim() || profile.personal.phone.trim())
  );
  const hasSummary = profile.summary.trim().length >= 30;
  const hasExperience = profile.experience.length > 0;
  const hasBullets = profile.experience.some(
    (e) => splitBullets(e.bullets).length > 0
  );
  const hasSkills = profile.skills.length >= 3;
  const hasEducation = profile.education.length > 0;

  const checks = [
    { key: "ats_check_template", passed: isAtsTemplate },
    { key: "ats_check_contact", passed: hasContact },
    { key: "ats_check_summary", passed: hasSummary },
    { key: "ats_check_experience", passed: hasExperience && hasBullets },
    { key: "ats_check_skills", passed: hasSkills },
    { key: "ats_check_education", passed: hasEducation },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  const lines: string[] = [];
  if (profile.personal.fullName.trim()) {
    lines.push(profile.personal.fullName.trim().toUpperCase());
  }
  if (profile.personal.headline.trim()) {
    lines.push(profile.personal.headline.trim());
  }
  const contactParts: string[] = [];
  if (profile.personal.email.trim())
    contactParts.push(`${labels.email}: ${profile.personal.email.trim()}`);
  if (profile.personal.phone.trim())
    contactParts.push(`${labels.phone}: ${profile.personal.phone.trim()}`);
  if (profile.personal.location.trim())
    contactParts.push(`${labels.location}: ${profile.personal.location.trim()}`);
  if (profile.personal.linkedin.trim())
    contactParts.push(
      `${labels.linkedin}: ${normalizeUrl(profile.personal.linkedin)}`
    );
  if (profile.personal.github.trim())
    contactParts.push(
      `${labels.github}: ${normalizeUrl(profile.personal.github)}`
    );
  if (profile.personal.website.trim())
    contactParts.push(
      `${labels.website}: ${normalizeUrl(profile.personal.website)}`
    );
  if (contactParts.length > 0) {
    lines.push(contactParts.join(" | "));
  }
  lines.push("");

  const order = profile.sectionOrder?.length
    ? profile.sectionOrder
    : DEFAULT_SECTION_ORDER;

  for (const key of order) {
    const title = getSectionHeading(profile, key, labels).toUpperCase();
    if (key === "summary" && profile.summary.trim()) {
      lines.push(title);
      lines.push(profile.summary.trim());
      lines.push("");
    } else if (key === "experience" && profile.experience.length > 0) {
      lines.push(title);
      for (const exp of profile.experience) {
        const range = [
          exp.startDate.trim(),
          exp.current ? labels.present : exp.endDate.trim(),
        ]
          .filter(Boolean)
          .join(" - ");
        lines.push(
          [exp.role, exp.company, exp.location, range]
            .filter((s) => s && s.trim())
            .join(" | ")
        );
        for (const b of splitBullets(exp.bullets)) {
          lines.push(`- ${b}`);
        }
      }
      lines.push("");
    } else if (key === "education" && profile.education.length > 0) {
      lines.push(title);
      for (const edu of profile.education) {
        const range = [edu.startDate.trim(), edu.endDate.trim()]
          .filter(Boolean)
          .join(" - ");
        lines.push(
          [edu.degree, edu.institution, edu.location, range]
            .filter((s) => s && s.trim())
            .join(" | ")
        );
        if (edu.details.trim()) lines.push(edu.details.trim());
      }
      lines.push("");
    } else if (key === "skills" && profile.skills.length > 0) {
      lines.push(title);
      lines.push(profile.skills.join(", "));
      lines.push("");
    } else if (key === "projects" && profile.projects.length > 0) {
      lines.push(title);
      for (const proj of profile.projects) {
        lines.push(
          [proj.name, proj.role, proj.url ? normalizeUrl(proj.url) : ""]
            .filter(Boolean)
            .join(" | ")
        );
        if (proj.description.trim()) lines.push(proj.description.trim());
      }
      lines.push("");
    } else if (key === "certifications" && profile.certifications.length > 0) {
      lines.push(title);
      for (const cert of profile.certifications) {
        lines.push(
          [cert.name, cert.issuer, cert.date].filter(Boolean).join(" | ")
        );
      }
      lines.push("");
    } else if (key === "languages" && profile.languages.length > 0) {
      lines.push(title);
      lines.push(
        profile.languages
          .map((l) => [l.name, l.level].filter(Boolean).join(" - "))
          .join(" | ")
      );
      lines.push("");
    }
  }

  return {
    score,
    isAtsTemplate,
    checks,
    plainText: lines.join("\n").trim(),
  };
}

function renderSectionHtml(
  profile: CvProfile,
  key: CvSectionKey,
  labels: CvPdfLabels,
  isVisual: boolean
): string {
  const heading = escapeHtml(getSectionHeading(profile, key, labels));

  if (key === "summary") {
    if (!profile.summary.trim()) return "";
    return `<section class="cv-section"><h2>${heading}</h2><p class="summary">${escapeHtml(
      profile.summary.trim()
    ).replace(/\r?\n/g, "<br/>")}</p></section>`;
  }

  if (key === "experience") {
    if (profile.experience.length === 0) return "";
    const items = profile.experience
      .map((exp) => {
        const range = [
          exp.startDate.trim(),
          exp.current ? labels.present : exp.endDate.trim(),
        ]
          .filter(Boolean)
          .join(" – ");
        const bullets = splitBullets(exp.bullets);
        const ul =
          bullets.length > 0
            ? `<ul>${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
            : "";
        return `<article class="entry">
          <div class="entry-head">
            <div><strong class="role">${escapeHtml(exp.role)}</strong>${exp.company.trim()
            ? ` <span class="org">· ${escapeHtml(exp.company)}</span>`
            : ""
          }</div>
            <div class="meta"><bdi>${escapeHtml(range)}</bdi>${exp.location.trim() ? ` · ${escapeHtml(exp.location)}` : ""
          }</div>
          </div>
          ${ul}
        </article>`;
      })
      .join("");
    return `<section class="cv-section"><h2>${heading}</h2>${items}</section>`;
  }

  if (key === "education") {
    if (profile.education.length === 0) return "";
    const items = profile.education
      .map((edu) => {
        const range = [edu.startDate.trim(), edu.endDate.trim()]
          .filter(Boolean)
          .join(" – ");
        return `<article class="entry">
          <div class="entry-head">
            <div><strong class="role">${escapeHtml(edu.degree)}</strong>${edu.institution.trim()
            ? ` <span class="org">· ${escapeHtml(edu.institution)}</span>`
            : ""
          }</div>
            <div class="meta"><bdi>${escapeHtml(range)}</bdi>${edu.location.trim() ? ` · ${escapeHtml(edu.location)}` : ""
          }</div>
          </div>
          ${edu.details.trim()
            ? `<p class="details">${escapeHtml(edu.details.trim())}</p>`
            : ""
          }
        </article>`;
      })
      .join("");
    return `<section class="cv-section"><h2>${heading}</h2>${items}</section>`;
  }

  if (key === "skills") {
    if (profile.skills.length === 0) return "";
    if (isVisual) {
      const pills = profile.skills
        .map((s) => `<span class="skill-pill">${escapeHtml(s)}</span>`)
        .join("");
      return `<section class="cv-section"><h2>${heading}</h2><div class="skill-wrap">${pills}</div></section>`;
    }
    return `<section class="cv-section"><h2>${heading}</h2><p class="skills-line">${profile.skills
      .map((s) => escapeHtml(s))
      .join(" · ")}</p></section>`;
  }

  if (key === "projects") {
    if (profile.projects.length === 0) return "";
    const items = profile.projects
      .map((proj) => {
        const href = normalizeUrl(proj.url);
        const link = href
          ? ` — <a href="${escapeHtml(href)}"><bdi>${escapeHtml(
            proj.url.trim()
          )}</bdi></a>`
          : "";
        return `<article class="entry">
          <div class="entry-head">
            <div><strong class="role">${escapeHtml(proj.name)}</strong>${proj.role.trim()
            ? ` <span class="org">· ${escapeHtml(proj.role)}</span>`
            : ""
          }${link}</div>
          </div>
          ${proj.description.trim()
            ? `<p class="details">${escapeHtml(proj.description.trim())}</p>`
            : ""
          }
        </article>`;
      })
      .join("");
    return `<section class="cv-section"><h2>${heading}</h2>${items}</section>`;
  }

  if (key === "certifications") {
    if (profile.certifications.length === 0) return "";
    const items = profile.certifications
      .map(
        (c) =>
          `<li><strong>${escapeHtml(c.name)}</strong>${c.issuer.trim() ? ` — ${escapeHtml(c.issuer)}` : ""
          }${c.date.trim() ? ` (<bdi>${escapeHtml(c.date)}</bdi>)` : ""}</li>`
      )
      .join("");
    return `<section class="cv-section"><h2>${heading}</h2><ul>${items}</ul></section>`;
  }

  if (key === "languages") {
    if (profile.languages.length === 0) return "";
    const text = profile.languages
      .map(
        (l) =>
          `<strong>${escapeHtml(l.name)}</strong>${l.level.trim() ? `: ${escapeHtml(l.level)}` : ""
          }`
      )
      .join(" · ");
    return `<section class="cv-section"><h2>${heading}</h2><p class="skills-line">${text}</p></section>`;
  }

  return "";
}

function buildContactHtml(profile: CvProfile, labels: CvPdfLabels): string {
  const items: string[] = [];
  const p = profile.personal;
  if (p.email.trim()) {
    const clean = p.email.trim();
    items.push(
      `<span>${escapeHtml(labels.email)}: <a href="mailto:${escapeHtml(
        clean
      )}"><bdi>${escapeHtml(clean)}</bdi></a></span>`
    );
  }
  if (p.phone.trim()) {
    const clean = p.phone.trim();
    items.push(
      `<span>${escapeHtml(labels.phone)}: <a href="tel:${escapeHtml(
        clean.replace(/\s+/g, "")
      )}"><bdi>${escapeHtml(clean)}</bdi></a></span>`
    );
  }
  if (p.location.trim()) {
    items.push(
      `<span>${escapeHtml(labels.location)}: ${escapeHtml(p.location.trim())}</span>`
    );
  }
  if (p.linkedin.trim()) {
    const href = normalizeUrl(p.linkedin);
    items.push(
      `<span>${escapeHtml(labels.linkedin)}: <a href="${escapeHtml(
        href
      )}"><bdi>${escapeHtml(p.linkedin.trim())}</bdi></a></span>`
    );
  }
  if (p.github.trim()) {
    const href = normalizeUrl(p.github);
    items.push(
      `<span>${escapeHtml(labels.github)}: <a href="${escapeHtml(
        href
      )}"><bdi>${escapeHtml(p.github.trim())}</bdi></a></span>`
    );
  }
  if (p.website.trim()) {
    const href = normalizeUrl(p.website);
    items.push(
      `<span>${escapeHtml(labels.website)}: <a href="${escapeHtml(
        href
      )}"><bdi>${escapeHtml(p.website.trim())}</bdi></a></span>`
    );
  }
  return items.join(' <span class="sep">|</span> ');
}

export function generateCvHtml(
  profile: CvProfile,
  labels: CvPdfLabels,
  lang: string
): string {
  const dir = isRtlLang(lang) ? "rtl" : "ltr";
  const isVisual = !isAtsVerifiedTemplate(profile.templateId);
  const accent = isVisual ? profile.accentColor || "#2563EB" : "#111827";
  const order = profile.sectionOrder?.length
    ? profile.sectionOrder
    : DEFAULT_SECTION_ORDER;

  const contactHtml = buildContactHtml(profile, labels);
  const safePhoto = sanitizeImageDataUri(profile.personal.photoDataUri);
  const photoHtml =
    isVisual && safePhoto
      ? `<img class="avatar" src="${safePhoto}" alt="" />`
      : "";

  const isSidebar = profile.templateId === "visual-sidebar";
  const sidebarKeys: CvSectionKey[] = ["skills", "languages", "certifications"];

  let bodyInner = "";
  if (isSidebar) {
    const sideHtml = order
      .filter((k) => sidebarKeys.includes(k))
      .map((k) => renderSectionHtml(profile, k, labels, true))
      .join("");
    const mainHtml = order
      .filter((k) => !sidebarKeys.includes(k))
      .map((k) => renderSectionHtml(profile, k, labels, true))
      .join("");

    bodyInner = `
      <div class="sidebar-layout">
        <aside class="side-col">
          ${photoHtml}
          <h1 class="side-name">${escapeHtml(profile.personal.fullName)}</h1>
          ${profile.personal.headline.trim()
        ? `<p class="side-headline">${escapeHtml(
          profile.personal.headline
        )}</p>`
        : ""
      }
          <div class="side-contact">${contactHtml}</div>
          ${sideHtml}
        </aside>
        <main class="main-col">${mainHtml}</main>
      </div>`;
  } else {
    const sectionsHtml = order
      .map((k) => renderSectionHtml(profile, k, labels, isVisual))
      .join("");
    bodyInner = `
      <header class="cv-header ${profile.templateId}">
        <div class="header-text">
          <h1>${escapeHtml(profile.personal.fullName)}</h1>
          ${profile.personal.headline.trim()
        ? `<p class="headline">${escapeHtml(
          profile.personal.headline
        )}</p>`
        : ""
      }
          <div class="contact">${contactHtml}</div>
        </div>
        ${photoHtml}
      </header>
      <main>${sectionsHtml}</main>`;
  }

  const fontStack =
    profile.templateId === "ats-harvard" ||
      profile.templateId === "visual-editorial"
      ? "Georgia, 'Times New Roman', serif"
      : "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang || "en")}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: ${fontStack};
      color: #18181b;
      font-size: 10.2pt;
      line-height: 1.45;
      text-align: start;
    }
    a { color: ${accent}; text-decoration: none; }
    h1 { margin: 0 0 4px 0; font-size: 20pt; line-height: 1.15; color: #09090b; }
    h2 {
      margin: 14px 0 6px 0;
      font-size: 10.5pt;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: ${accent};
      border-bottom: 1.5px solid ${profile.templateId === "ats-executive" ? "#18181b" : accent
    };
      padding-bottom: 3px;
    }
    p { margin: 0 0 6px 0; }
    ul {
      margin: 4px 0 8px 0;
      padding-inline-start: 18px;
    }
    li { margin-bottom: 3px; }
    .cv-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 14px;
      margin-bottom: 10px;
      padding-bottom: 10px;
      border-bottom: 1.5px solid #e4e4e7;
    }
    .cv-header.ats-harvard { text-align: center; display: block; border-bottom: 2px solid #18181b; }
    .cv-header.ats-executive { border-bottom: 3px solid #18181b; }
    .cv-header.visual-modern {
      background: ${accent};
      color: #ffffff;
      padding: 16px 18px;
      border-radius: 10px;
      border-bottom: none;
    }
    .cv-header.visual-modern h1,
    .cv-header.visual-modern .headline,
    .cv-header.visual-modern .contact,
    .cv-header.visual-modern a { color: #ffffff; }
    .cv-header.visual-editorial {
      border-inline-start: 4px solid ${accent};
      padding-inline-start: 14px;
      border-bottom: none;
    }
    .headline { font-size: 11pt; color: #3f3f46; font-weight: 600; margin-bottom: 6px; }
    .contact { font-size: 9pt; color: #52525b; line-height: 1.5; }
    .sep { opacity: 0.5; margin: 0 4px; }
    .avatar {
      width: 68px;
      height: 68px;
      border-radius: 999px;
      object-fit: cover;
      border: 2px solid rgba(255,255,255,0.65);
      flex-shrink: 0;
    }
    .entry { margin-bottom: 9px; page-break-inside: avoid; }
    .entry-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      flex-wrap: wrap;
    }
    .role { font-size: 10.5pt; color: #09090b; }
    .org { color: #3f3f46; font-weight: 500; }
    .meta { font-size: 9pt; color: #52525b; }
    .details { font-size: 9.6pt; color: #3f3f46; margin-top: 3px; }
    .skill-wrap { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }
    .skill-pill {
      display: inline-block;
      padding: 3px 9px;
      border-radius: 999px;
      background: #f4f4f5;
      border: 1px solid #e4e4e7;
      font-size: 8.8pt;
      color: #18181b;
    }
    .sidebar-layout { display: flex; gap: 18px; align-items: flex-start; }
    .side-col {
      width: 32%;
      background: #f4f4f5;
      padding: 14px;
      border-radius: 10px;
      border-top: 4px solid ${accent};
    }
    .side-name { font-size: 15pt; margin-top: 8px; }
    .side-headline { font-size: 9.5pt; color: #3f3f46; margin-bottom: 8px; }
    .side-contact { font-size: 8.4pt; color: #3f3f46; display: flex; flex-direction: column; gap: 4px; }
    .side-contact .sep { display: none; }
    .main-col { width: 68%; }
  </style>
</head>
<body>
  ${bodyInner}
</body>
</html>`;
}

export interface KeywordMatchResult {
  matchPercent: number;
  matched: string[];
  missing: string[];
}

const STOPWORDS = new Set([
  "para", "como", "pero", "este", "esta", "estos", "estas", "sobre", "entre",
  "desde", "hasta", "donde", "cuando", "quien", "cual", "porque", "tambien",
  "puede", "pueden", "debe", "deben", "tener", "hacer", "ser", "estar", "con",
  "sin", "por", "los", "las", "una", "uno", "unos", "unas", "del", "que",
  "sus", "mas", "muy", "cada", "todo", "toda", "todos", "todas", "nuestro",
  "nuestra", "buscamos", "empresa", "equipo", "trabajo", "cargo", "perfil",
  "experiencia", "anos", "años", "habilidades", "conocimientos", "requisitos",
  "with", "from", "that", "this", "have", "will", "your", "their", "about",
  "into", "more", "than", "other", "such", "some", "them", "they", "been",
  "were", "what", "when", "where", "which", "while", "must", "should", "would",
  "could", "able", "work", "working", "team", "role", "position", "company",
  "looking", "experience", "years", "skills", "requirements", "strong", "good",
  "great", "plus", "preferred", "required", "responsibilities", "including",
  "across", "using", "build", "building", "develop", "developing", "support",
]);

function normalizeToken(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function analyzeJobKeywords(
  cvPlainText: string,
  jobDescription: string
): KeywordMatchResult {
  const cleanJob = (jobDescription || "").trim();
  if (!cleanJob) return { matchPercent: 0, matched: [], missing: [] };

  const cvNorm = normalizeToken(cvPlainText || "");
  const freq = new Map<string, { display: string; count: number }>();

  const matches = cleanJob.match(/[A-Za-zÀ-ÿ0-9+#.-]{3,}/g) || [];
  for (const rawWord of matches) {
    const cleaned = rawWord.replace(/^[.-]+|[.-]+$/g, "");
    if (cleaned.length < 3 || /^\d+$/.test(cleaned)) continue;
    const norm = normalizeToken(cleaned);
    if (norm.length < 3 || STOPWORDS.has(norm)) continue;
    const prev = freq.get(norm);
    if (prev) {
      prev.count += 1;
    } else {
      freq.set(norm, { display: cleaned, count: 1 });
    }
  }

  const ranked = [...freq.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 28);

  if (ranked.length === 0) return { matchPercent: 0, matched: [], missing: [] };

  const matched: string[] = [];
  const missing: string[] = [];

  for (const [norm, info] of ranked) {
    if (cvNorm.includes(norm)) {
      matched.push(info.display);
    } else {
      missing.push(info.display);
    }
  }

  const matchPercent = Math.round((matched.length / ranked.length) * 100);
  return { matchPercent, matched, missing };
}

export function generateCoverLetterHtml(
  profile: CvProfile,
  labels: CvPdfLabels,
  lang: string,
  dearPrefix: string,
  rePrefix: string
): string {
  const dir = isRtlLang(lang) ? "rtl" : "ltr";
  const isVisual = !isAtsVerifiedTemplate(profile.templateId);
  const accent = isVisual ? profile.accentColor || "#2563EB" : "#111827";
  const cl = profile.coverLetter;
  const contactHtml = buildContactHtml(profile, labels);

  const fontStack =
    profile.templateId === "ats-harvard" ||
    profile.templateId === "visual-editorial"
      ? "Georgia, 'Times New Roman', serif"
      : "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  const paragraphs = [cl.opening, cl.body, cl.closing]
    .filter((s) => s && s.trim())
    .map((block) =>
      block
        .trim()
        .split(/\r?\n\r?\n/)
        .map(
          (p) =>
            `<p class="letter-p">${escapeHtml(p.trim()).replace(
              /\r?\n/g,
              "<br/>"
            )}</p>`
        )
        .join("")
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang || "en")}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <style>
    @page { size: A4; margin: 18mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: ${fontStack};
      color: #18181b;
      font-size: 10.6pt;
      line-height: 1.58;
      text-align: start;
    }
    a { color: ${accent}; text-decoration: none; }
    header {
      padding-bottom: 12px;
      margin-bottom: 20px;
      border-bottom: 2px solid ${accent};
    }
    h1 { margin: 0 0 4px 0; font-size: 19pt; color: #09090b; }
    .headline { margin: 0 0 6px 0; font-size: 10.8pt; color: #3f3f46; font-weight: 600; }
    .contact { font-size: 9pt; color: #52525b; }
    .sep { opacity: 0.5; margin: 0 4px; }
    .meta-block { margin-bottom: 18px; font-size: 10pt; color: #3f3f46; }
    .subject { font-weight: 700; color: #09090b; margin-top: 6px; }
    .salutation { font-weight: 600; margin-bottom: 12px; color: #09090b; }
    .letter-p { margin: 0 0 12px 0; }
    .signature { margin-top: 24px; font-weight: 700; color: #09090b; }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(profile.personal.fullName)}</h1>
    ${
      profile.personal.headline.trim()
        ? `<p class="headline">${escapeHtml(profile.personal.headline)}</p>`
        : ""
    }
    <div class="contact">${contactHtml}</div>
  </header>
  <div class="meta-block">
    ${cl.date.trim() ? `<div><bdi>${escapeHtml(cl.date.trim())}</bdi></div>` : ""}
    ${cl.companyName.trim() ? `<div><strong>${escapeHtml(cl.companyName.trim())}</strong></div>` : ""}
    ${
      cl.roleTitle.trim()
        ? `<div class="subject">${escapeHtml(rePrefix)}: ${escapeHtml(
            cl.roleTitle.trim()
          )}</div>`
        : ""
    }
  </div>
  ${
    cl.recipientName.trim()
      ? `<p class="salutation">${escapeHtml(dearPrefix)} ${escapeHtml(
          cl.recipientName.trim()
        )},</p>`
      : ""
  }
  <main>${paragraphs}</main>
  <div class="signature">${escapeHtml(profile.personal.fullName)}</div>
</body>
</html>`;
}

