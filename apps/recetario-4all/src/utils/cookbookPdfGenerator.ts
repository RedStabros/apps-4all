import {
  Recipe,
  CookbookConfig,
} from "../store/useRecipeStore";
import { scaleAmount } from "./recipeHelpers";

export interface CookbookPdfLabels {
  toc: string;
  servings: string;
  prep: string;
  cook: string;
  minutes: string;
  utensils: string;
  ingredients: string;
  steps: string;
  notes: string;
  categories: Record<string, string>;
  categoryOrder: string[];
  difficulties: Record<Recipe["difficulty"], string>;
}

const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);
function isRtl(lang: string): boolean {
  return RTL_LANGS.has((lang || "en").toLowerCase().split("-")[0]);
}

function esc(text: string): string {
  return (text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fontForStyle(style: CookbookConfig["fontStyle"]): string {
  if (style === "editorial") return "Georgia, 'Times New Roman', serif";
  if (style === "rustic") return "'Palatino Linotype', Palatino, Georgia, serif";
  return "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
}

function cornerFlourishSvg(accent: string, style: CookbookConfig["fontStyle"]): string {
  if (style === "modern") {
    return `<svg viewBox="0 0 40 40" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 22 V6 H22" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="12" cy="12" r="2.2" fill="${accent}" opacity="0.65"/>
    </svg>`;
  }
  // Botanical olive/herb corner sprig for Editorial & Classic family heirlooms
  return `<svg viewBox="0 0 60 60" width="44" height="44" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 52 C8 26 26 8 52 8" stroke="${accent}" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>
    <path d="M18 34 C10 30 8 22 14 16 C20 22 22 28 18 34 Z" fill="${accent}" opacity="0.22" stroke="${accent}" stroke-width="1.2"/>
    <path d="M34 18 C30 10 22 8 16 14 C22 20 28 22 34 18 Z" fill="${accent}" opacity="0.22" stroke="${accent}" stroke-width="1.2"/>
    <circle cx="11" cy="11" r="2.4" fill="${accent}" opacity="0.7"/>
  </svg>`;
}

function dividerOrnamentSvg(accent: string): string {
  return `<svg viewBox="0 0 180 22" width="150" height="18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="6" y1="11" x2="68" y2="11" stroke="${accent}" stroke-width="1.2" opacity="0.55"/>
    <path d="M90 3 C94 7 98 11 90 19 C82 11 86 7 90 3 Z" fill="${accent}" opacity="0.25" stroke="${accent}" stroke-width="1.3"/>
    <circle cx="77" cy="11" r="2" fill="${accent}" opacity="0.65"/>
    <circle cx="103" cy="11" r="2" fill="${accent}" opacity="0.65"/>
    <line x1="112" y1="11" x2="174" y2="11" stroke="${accent}" stroke-width="1.2" opacity="0.55"/>
  </svg>`;
}

function chefEmblemSvg(accent: string): string {
  return `<svg viewBox="0 0 64 64" width="44" height="44" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="30" fill="${accent}" opacity="0.1"/>
    <path d="M21 38 V44 H43 V38 M19 35 C15 35 13 31 15 27 C16 24 19 23 22 24 C23 19 27 16 32 16 C37 16 41 19 42 24 C45 23 48 24 49 27 C51 31 49 35 45 35 H19 Z" stroke="${accent}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function renderRecipeCardHtml(
  recipe: Recipe,
  targetServings: number,
  photoDataUris: string[],
  labels: CookbookPdfLabels,
  accent: string
): string {
  const ingHtml = recipe.ingredients
    .map((ing) => {
      const qty = scaleAmount(ing.amount, recipe.servings, targetServings);
      const qtyUnit = [qty, ing.unit].filter(Boolean).join(" ");
      return `<li>${
        qtyUnit ? `<strong><bdi>${esc(qtyUnit)}</bdi></strong> ` : ""
      }${esc(ing.name)}</li>`;
    })
    .join("");

  const stepsHtml = recipe.steps
    .map(
      (step, idx) =>
        `<li><span class="step-num">${idx + 1}</span><span class="step-txt">${esc(
          step
        )}</span></li>`
    )
    .join("");

  return `<article class="recipe-page">
    <div class="recipe-frame">
      <div class="recipe-top">
        <div class="recipe-meta-badge">${esc(
          labels.categories[recipe.category] || recipe.category
        )} · ${esc(labels.difficulties[recipe.difficulty])}</div>
        <h2 class="recipe-title">${esc(recipe.title)}</h2>
        <div class="recipe-stats">
          <span class="stat-pill">${esc(labels.servings)}: <strong><bdi>${targetServings}</bdi></strong></span>
          ${
            recipe.prepMinutes > 0
              ? `<span class="stat-pill">${esc(labels.prep)}: <strong><bdi>${recipe.prepMinutes} ${esc(
                  labels.minutes
                )}</bdi></strong></span>`
              : ""
          }
          ${
            recipe.cookMinutes > 0
              ? `<span class="stat-pill">${esc(labels.cook)}: <strong><bdi>${recipe.cookMinutes} ${esc(
                  labels.minutes
                )}</bdi></strong></span>`
              : ""
          }
        </div>
      </div>
      ${
        photoDataUris.length > 0
          ? `<div class="photo-gallery">${photoDataUris
              .slice(0, 4)
              .map(
                (uri) =>
                  `<img class="${
                    photoDataUris.length === 1 ? "single-photo" : "multi-photo"
                  }" src="${uri}" alt="" />`
              )
              .join("")}</div>`
          : ""
      }
      ${
        recipe.utensils && recipe.utensils.length > 0
          ? `<div class="utensils-bar"><strong>${esc(
              labels.utensils
            )}:</strong> ${recipe.utensils.map((u) => esc(u)).join(" · ")}</div>`
          : ""
      }
      <div class="recipe-grid">
        <div class="ing-box">
          <h3>${esc(labels.ingredients)}</h3>
          <ul>${ingHtml}</ul>
        </div>
        <div class="steps-box">
          <h3>${esc(labels.steps)}</h3>
          <ol class="steps-list">${stepsHtml}</ol>
        </div>
      </div>
      ${
        recipe.familyNotes.trim()
          ? `<div class="notes-box"><strong>${esc(labels.notes)}:</strong> ${esc(
              recipe.familyNotes.trim()
            ).replace(/\r?\n/g, "<br/>")}</div>`
          : ""
      }
      <div class="recipe-ornament-foot">${dividerOrnamentSvg(accent)}</div>
    </div>
  </article>`;
}

function baseStyles(
  accent: string,
  fontFamily: string,
  style: CookbookConfig["fontStyle"]
): string {
  const isRustic = style === "rustic";
  const isModern = style === "modern";
  const pageBg = isRustic ? "#FDFBF5" : isModern ? "#FFFFFF" : "#FFFDF9";
  const cardBg = isRustic ? "#F7F2E6" : isModern ? "#F4F4F5" : "#FAF6EE";
  const frameBorder = isRustic
    ? `2px dashed ${accent}`
    : isModern
      ? `2px solid ${accent}`
      : `2px solid ${accent}`;
  const innerBorder = isRustic
    ? `1px solid ${accent}55`
    : isModern
      ? "none"
      : `1px solid ${accent}44`;

  return `
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: ${fontFamily};
      color: #1f2024;
      font-size: 10.5pt;
      line-height: 1.55;
      text-align: start;
      background: #ffffff;
    }
    .cover-page {
      height: 248mm;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      background: ${pageBg};
      border: ${frameBorder};
      border-radius: ${isModern ? "16px" : "10px"};
      padding: 20mm 16mm;
      page-break-after: always;
      overflow: hidden;
    }
    .cover-inner-border {
      position: absolute;
      inset: 7px;
      border: ${innerBorder};
      border-radius: ${isModern ? "12px" : "6px"};
      pointer-events: none;
    }
    .corner { position: absolute; width: 44px; height: 44px; }
    .corner.tl { top: 12px; left: 12px; }
    .corner.tr { top: 12px; right: 12px; transform: scaleX(-1); }
    .corner.bl { bottom: 12px; left: 12px; transform: scaleY(-1); }
    .corner.br { bottom: 12px; right: 12px; transform: scale(-1, -1); }
    .cover-emblem { margin-bottom: 10px; }
    .cover-photo {
      width: 108mm;
      max-height: 78mm;
      object-fit: cover;
      border-radius: 12px;
      margin-bottom: 12mm;
      border: 3px solid #ffffff;
      outline: 1.5px solid ${accent}55;
    }
    .cover-title {
      font-size: 31pt;
      color: ${accent};
      margin: 4px 0 8px 0;
      line-height: 1.15;
      letter-spacing: ${isModern ? "-0.02em" : "0.01em"};
    }
    .cover-divider { margin: 8px 0 12px 0; }
    .cover-subtitle { font-size: 13.5pt; color: #52525b; margin: 0 0 14px 0; }
    .cover-dedication {
      font-style: italic;
      font-size: 11pt;
      color: #44403c;
      max-width: 126mm;
      margin: 10px auto 20px auto;
      padding: 12px 18px;
      border-inline-start: 3px solid ${accent};
      background: ${cardBg};
      border-radius: 8px;
    }
    .cover-author {
      font-size: 10.5pt;
      font-weight: 700;
      color: #27272a;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      margin-top: 6px;
    }
    .toc-page {
      min-height: 248mm;
      background: ${pageBg};
      border: 1.5px solid ${accent}44;
      border-radius: 12px;
      padding: 16mm 14mm;
      page-break-after: always;
    }
    .toc-heading {
      font-size: 20pt;
      color: ${accent};
      border-bottom: 2px solid ${accent};
      padding-bottom: 6px;
      margin: 0 0 16px 0;
    }
    .toc-cat {
      font-size: 11pt;
      color: ${accent};
      margin: 14px 0 6px 0;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    .toc-list { list-style: none; padding: 0; margin: 0; }
    .toc-list li {
      padding: 5px 4px;
      border-bottom: 1px dotted #d6d3d1;
      font-size: 10.5pt;
      color: #27272a;
    }
    .recipe-page { page-break-before: always; }
    .recipe-page.single { page-break-before: auto; }
    .recipe-frame {
      background: ${pageBg};
      border: 1.5px solid ${accent}44;
      border-top: 4px solid ${accent};
      border-radius: 12px;
      padding: 12mm 11mm 10mm 11mm;
    }
    .recipe-meta-badge {
      display: inline-block;
      font-size: 8.2pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: ${accent};
      background: ${cardBg};
      padding: 3px 9px;
      border-radius: 99px;
      margin-bottom: 6px;
    }
    .recipe-title {
      font-size: 21pt;
      margin: 0 0 8px 0;
      color: #18181b;
      border-bottom: 1.5px solid ${accent}55;
      padding-bottom: 6px;
    }
    .recipe-stats { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
    .stat-pill {
      font-size: 9pt;
      color: #3f3f46;
      background: ${cardBg};
      padding: 3px 10px;
      border-radius: 99px;
      border: 1px solid #e7e5e4;
    }
    .photo-gallery { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-bottom: 12px; }
    .single-photo { max-width: 100%; max-height: 68mm; object-fit: cover; border-radius: 10px; border: 2px solid #ffffff; }
    .multi-photo { width: 47%; max-height: 44mm; object-fit: cover; border-radius: 8px; }
    .utensils-bar {
      margin-bottom: 12px;
      padding: 7px 12px;
      background: ${cardBg};
      border-inline-start: 3px solid ${accent};
      border-radius: 8px;
      font-size: 9.2pt;
      color: #3f3f46;
    }
    .recipe-grid { display: flex; gap: 14px; align-items: flex-start; }
    .ing-box {
      width: 37%;
      background: ${cardBg};
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid #e7e5e4;
      border-top: 3px solid ${accent};
    }
    .steps-box { width: 63%; }
    h3 { margin: 0 0 8px 0; font-size: 10.5pt; text-transform: uppercase; letter-spacing: 0.06em; color: ${accent}; }
    ul { margin: 0; padding-inline-start: 16px; }
    ul li { margin-bottom: 5px; }
    .steps-list { list-style: none; padding: 0; margin: 0; }
    .steps-list li { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 8px; }
    .step-num {
      flex-shrink: 0;
      width: 20px;
      height: 20px;
      border-radius: 99px;
      background: ${accent};
      color: #ffffff;
      font-size: 8.5pt;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-top: 1px;
    }
    .step-txt { flex: 1; }
    .notes-box {
      margin-top: 14px;
      padding: 10px 14px;
      background: ${cardBg};
      border-inline-start: 3px solid ${accent};
      border-radius: 8px;
      font-size: 9.5pt;
      font-style: italic;
      color: #44403c;
    }
    .recipe-ornament-foot {
      margin-top: 14px;
      text-align: center;
      opacity: 0.75;
    }
  `;
}

export function generateSingleRecipeHtml(
  recipe: Recipe,
  targetServings: number,
  photoDataUris: string[],
  labels: CookbookPdfLabels,
  lang: string
): string {
  const dir = isRtl(lang) ? "rtl" : "ltr";
  const accent = "#B45309";
  const card = renderRecipeCardHtml(
    recipe,
    targetServings,
    photoDataUris,
    labels,
    accent
  ).replace('class="recipe-page"', 'class="recipe-page single"');

  return `<!DOCTYPE html>
<html lang="${esc(lang || "en")}" dir="${dir}">
<head><meta charset="utf-8" /><style>${baseStyles(
    accent,
    fontForStyle("editorial"),
    "editorial"
  )}</style></head>
<body>${card}</body>
</html>`;
}

export function generateCookbookHtml(
  recipes: Recipe[],
  photoMap: Record<string, string[]>,
  coverPhotoDataUri: string | undefined,
  config: CookbookConfig,
  labels: CookbookPdfLabels,
  lang: string
): string {
  const dir = isRtl(lang) ? "rtl" : "ltr";
  const accent = config.accentColor || "#2563EB";
  const fontStyle = config.fontStyle || "editorial";
  const categoryOrder: string[] = Array.from(
    new Set([
      ...(labels.categoryOrder || []),
      ...recipes.map((r) => r.category),
    ])
  );

  const grouped = categoryOrder
    .map((cat) => ({
      cat,
      items: recipes.filter((r) => r.category === cat),
    }))
    .filter((g) => g.items.length > 0);

  const tocHtml = grouped
    .map(
      (g) => `<h3 class="toc-cat">${esc(labels.categories[g.cat] || g.cat)}</h3>
        <ul class="toc-list">${g.items
          .map((r) => `<li>${esc(r.title)}</li>`)
          .join("")}</ul>`
    )
    .join("");

  const pagesHtml = grouped
    .flatMap((g) =>
      g.items.map((r) =>
        renderRecipeCardHtml(r, r.servings, photoMap[r.id] || [], labels, accent)
      )
    )
    .join("");

  const flourish = cornerFlourishSvg(accent, fontStyle);

  return `<!DOCTYPE html>
<html lang="${esc(lang || "en")}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <style>${baseStyles(accent, fontForStyle(fontStyle), fontStyle)}</style>
</head>
<body>
  <section class="cover-page">
    <div class="cover-inner-border"></div>
    <div class="corner tl">${flourish}</div>
    <div class="corner tr">${flourish}</div>
    <div class="corner bl">${flourish}</div>
    <div class="corner br">${flourish}</div>
    ${
      coverPhotoDataUri
        ? `<img class="cover-photo" src="${coverPhotoDataUri}" alt="" />`
        : `<div class="cover-emblem">${chefEmblemSvg(accent)}</div>`
    }
    <h1 class="cover-title">${esc(config.title)}</h1>
    <div class="cover-divider">${dividerOrnamentSvg(accent)}</div>
    ${
      config.subtitle.trim()
        ? `<p class="cover-subtitle">${esc(config.subtitle.trim())}</p>`
        : ""
    }
    ${
      config.dedication.trim()
        ? `<blockquote class="cover-dedication">${esc(
            config.dedication.trim()
          ).replace(/\r?\n/g, "<br/>")}</blockquote>`
        : ""
    }
    ${
      config.author.trim()
        ? `<div class="cover-author">${esc(config.author.trim())}</div>`
        : ""
    }
  </section>
  <section class="toc-page">
    <h2 class="toc-heading">${esc(labels.toc)}</h2>
    ${tocHtml}
  </section>
  ${pagesHtml}
</body>
</html>`;
}
