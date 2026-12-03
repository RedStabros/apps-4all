import {
  Recipe,
  RecipeCategory,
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

function renderRecipeCardHtml(
  recipe: Recipe,
  targetServings: number,
  photoDataUris: string[],
  labels: CookbookPdfLabels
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
    .map((step) => `<li>${esc(step)}</li>`)
    .join("");

  return `<article class="recipe-page">
    <div class="recipe-top">
      <div class="recipe-meta-badge">${esc(
        labels.categories[recipe.category] || recipe.category
      )} · ${esc(labels.difficulties[recipe.difficulty])}</div>
      <h2 class="recipe-title">${esc(recipe.title)}</h2>
      <div class="recipe-stats">
        <span>${esc(labels.servings)}: <strong><bdi>${targetServings}</bdi></strong></span>
        ${
          recipe.prepMinutes > 0
            ? `<span> · ${esc(labels.prep)}: <strong><bdi>${recipe.prepMinutes} ${esc(
                labels.minutes
              )}</bdi></strong></span>`
            : ""
        }
        ${
          recipe.cookMinutes > 0
            ? `<span> · ${esc(labels.cook)}: <strong><bdi>${recipe.cookMinutes} ${esc(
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
        <ol>${stepsHtml}</ol>
      </div>
    </div>
    ${
      recipe.familyNotes.trim()
        ? `<div class="notes-box"><strong>${esc(labels.notes)}:</strong> ${esc(
            recipe.familyNotes.trim()
          ).replace(/\r?\n/g, "<br/>")}</div>`
        : ""
    }
  </article>`;
}

function baseStyles(accent: string, fontFamily: string): string {
  return `
    @page { size: A4; margin: 16mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: ${fontFamily};
      color: #18181b;
      font-size: 10.5pt;
      line-height: 1.5;
      text-align: start;
    }
    .cover-page {
      min-height: 255mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      border: 3px solid ${accent};
      border-radius: 14px;
      padding: 28mm 18mm;
      page-break-after: always;
    }
    .cover-photo {
      width: 110mm;
      max-height: 85mm;
      object-fit: cover;
      border-radius: 12px;
      margin-bottom: 14mm;
      border: 2px solid #e4e4e7;
    }
    .cover-title { font-size: 30pt; color: ${accent}; margin: 0 0 8px 0; line-height: 1.15; }
    .cover-subtitle { font-size: 14pt; color: #3f3f46; margin: 0 0 18px 0; }
    .cover-dedication {
      font-style: italic;
      font-size: 11.5pt;
      color: #52525b;
      max-width: 130mm;
      margin: 14px auto 24px auto;
      padding: 12px 16px;
      border-inline-start: 3px solid ${accent};
      background: #f4f4f5;
      border-radius: 6px;
    }
    .cover-author { font-size: 11pt; font-weight: 700; color: #18181b; letter-spacing: 0.08em; text-transform: uppercase; }
    .toc-page { page-break-after: always; }
    .toc-heading { font-size: 20pt; color: ${accent}; border-bottom: 2px solid ${accent}; padding-bottom: 6px; margin-bottom: 14px; }
    .toc-cat { font-size: 12pt; color: #18181b; margin: 14px 0 6px 0; text-transform: uppercase; letter-spacing: 0.06em; }
    .toc-list { list-style: none; padding: 0; margin: 0; }
    .toc-list li { padding: 4px 0; border-bottom: 1px dotted #d4d4d8; font-size: 10.5pt; }
    .recipe-page { page-break-before: always; }
    .recipe-page.single { page-break-before: auto; }
    .recipe-meta-badge {
      display: inline-block;
      font-size: 8.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: ${accent};
      margin-bottom: 4px;
    }
    .recipe-title { font-size: 20pt; margin: 0 0 6px 0; color: #09090b; border-bottom: 2px solid ${accent}; padding-bottom: 6px; }
    .recipe-stats { font-size: 9.5pt; color: #52525b; margin-bottom: 12px; }
    .photo-gallery { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-bottom: 12px; }
    .single-photo { max-width: 100%; max-height: 70mm; object-fit: cover; border-radius: 10px; }
    .multi-photo { width: 47%; max-height: 46mm; object-fit: cover; border-radius: 8px; }
    .utensils-bar {
      margin-bottom: 12px;
      padding: 7px 12px;
      background: #f4f4f5;
      border-radius: 8px;
      font-size: 9.2pt;
      color: #3f3f46;
    }
    .recipe-grid { display: flex; gap: 16px; align-items: flex-start; }
    .ing-box {
      width: 36%;
      background: #f4f4f5;
      padding: 12px 14px;
      border-radius: 10px;
      border-top: 3px solid ${accent};
    }
    .steps-box { width: 64%; }
    h3 { margin: 0 0 8px 0; font-size: 11pt; text-transform: uppercase; letter-spacing: 0.05em; color: ${accent}; }
    ul, ol { margin: 0; padding-inline-start: 18px; }
    li { margin-bottom: 5px; }
    .notes-box {
      margin-top: 14px;
      padding: 10px 14px;
      background: #fafafa;
      border-inline-start: 3px solid ${accent};
      border-radius: 6px;
      font-size: 9.5pt;
      color: #3f3f46;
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
  const card = renderRecipeCardHtml(
    recipe,
    targetServings,
    photoDataUris,
    labels
  ).replace('class="recipe-page"', 'class="recipe-page single"');

  return `<!DOCTYPE html>
<html lang="${esc(lang || "en")}" dir="${dir}">
<head><meta charset="utf-8" /><style>${baseStyles(
    "#2563EB",
    fontForStyle("editorial")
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
        renderRecipeCardHtml(r, r.servings, photoMap[r.id] || [], labels)
      )
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="${esc(lang || "en")}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <style>${baseStyles(
    config.accentColor || "#2563EB",
    fontForStyle(config.fontStyle)
  )}</style>
</head>
<body>
  <section class="cover-page">
    ${
      coverPhotoDataUri
        ? `<img class="cover-photo" src="${coverPhotoDataUri}" alt="" />`
        : ""
    }
    <h1 class="cover-title">${esc(config.title)}</h1>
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
