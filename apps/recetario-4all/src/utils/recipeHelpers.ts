import * as ImageManipulator from "expo-image-manipulator";
import * as FileSystem from "expo-file-system/legacy";
import { Recipe } from "../store/useRecipeStore";

function parseQuantity(raw: string): number | null {
  const clean = (raw || "").trim().replace(",", ".");
  if (!clean) return null;
  // Mixed fraction e.g. "1 1/2"
  const mixed = clean.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const whole = Number(mixed[1]);
    const num = Number(mixed[2]);
    const den = Number(mixed[3]);
    if (den > 0) return whole + num / den;
  }
  // Simple fraction e.g. "3/4"
  const frac = clean.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (frac) {
    const num = Number(frac[1]);
    const den = Number(frac[2]);
    if (den > 0) return num / den;
  }
  const n = Number(clean);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function formatKitchenNumber(val: number): string {
  const whole = Math.floor(val);
  const rem = val - whole;
  const fracs: [number, string][] = [
    [0.25, "¼"],
    [0.333, "⅓"],
    [0.5, "½"],
    [0.667, "⅔"],
    [0.75, "¾"],
  ];
  for (const [target, sym] of fracs) {
    if (Math.abs(rem - target) < 0.04) {
      return whole > 0 ? `${whole} ${sym}` : sym;
    }
  }
  if (Math.abs(rem) < 0.04) return String(whole);
  if (Math.abs(1 - rem) < 0.04) return String(whole + 1);
  return Number(val.toFixed(1)).toString();
}

export function scaleAmount(
  rawAmount: string,
  baseServings: number,
  targetServings: number
): string {
  if (!rawAmount || !rawAmount.trim()) return "";
  const safeBase = Math.max(1, baseServings || 1);
  const safeTarget = Math.max(1, targetServings || 1);
  if (safeBase === safeTarget) return rawAmount.trim();
  const parsed = parseQuantity(rawAmount);
  if (parsed === null) return rawAmount.trim();
  const scaled = (parsed * safeTarget) / safeBase;
  return formatKitchenNumber(scaled);
}

/**
 * Anti-OOM image optimizer for PDF books (50-100+ recipes):
 * Resizes photo to max 800px width JPEG (~40-80 KB) and returns data URI.
 */
export async function optimizeRecipePhotoToDataUri(
  uri?: string,
  maxWidth = 800
): Promise<string | undefined> {
  if (!uri) return undefined;
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) return undefined;
    const manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: maxWidth } }],
      {
        compress: 0.76,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      }
    );
    if (manipulated.base64) {
      return `data:image/jpeg;base64,${manipulated.base64}`;
    }
  } catch {
    // Skip unreadable image gracefully
  }
  return undefined;
}

export async function saveLocalRecipePhoto(sourceUri: string): Promise<string> {
  const dir = `${FileSystem.documentDirectory}recipe-photos/`;
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }
  const manipulated = await ImageManipulator.manipulateAsync(
    sourceUri,
    [{ resize: { width: 1080 } }],
    { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG }
  );
  const dest = `${dir}photo_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 6)}.jpg`;
  await FileSystem.copyAsync({ from: manipulated.uri, to: dest });
  return dest;
}

export function formatRecipeAsText(
  recipe: Recipe,
  targetServings: number,
  labels: {
    servings: string;
    utensils?: string;
    ingredients: string;
    steps: string;
    notes: string;
  }
): string {
  const lines: string[] = [];
  lines.push(recipe.title.toUpperCase());
  lines.push(`${labels.servings}: ${targetServings}`);
  lines.push("");
  if (recipe.utensils && recipe.utensils.length > 0 && labels.utensils) {
    lines.push(`${labels.utensils}: ${recipe.utensils.join(", ")}`);
    lines.push("");
  }
  if (recipe.ingredients.length > 0) {
    lines.push(`${labels.ingredients}:`);
    for (const ing of recipe.ingredients) {
      const qty = scaleAmount(ing.amount, recipe.servings, targetServings);
      lines.push(`- ${[qty, ing.unit, ing.name].filter(Boolean).join(" ")}`);
    }
    lines.push("");
  }
  if (recipe.steps.length > 0) {
    lines.push(`${labels.steps}:`);
    recipe.steps.forEach((s, i) => lines.push(`${i + 1}. ${s}`));
    lines.push("");
  }
  if (recipe.familyNotes.trim()) {
    lines.push(`${labels.notes}:`);
    lines.push(recipe.familyNotes.trim());
  }
  return lines.join("\n").trim();
}

export function parseRecipeFromPlainText(rawText: string): {
  title: string;
  ingredients: { id: string; amount: string; unit: string; name: string }[];
  steps: string[];
} {
  const lines = (rawText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return { title: "", ingredients: [], steps: [] };
  }
  const title = lines[0].replace(/^#+\s*/, "").trim();
  const ingredients: { id: string; amount: string; unit: string; name: string }[] = [];
  const steps: string[] = [];
  let mode: "ing" | "step" = "ing";

  for (let i = 1; i < lines.length; i++) {
    const l = lines[i];
    if (/^(ingredientes|ingredients)\b/i.test(l)) {
      mode = "ing";
      continue;
    }
    if (/^(pasos|preparaci[oó]n|instrucciones|steps|directions|instructions)\b/i.test(l)) {
      mode = "step";
      continue;
    }
    if (mode === "ing" && /^\d+[.)]\s+/.test(l)) {
      mode = "step";
    }
    if (mode === "ing") {
      const clean = l.replace(/^[-•*]\s*/, "").trim();
      const m = clean.match(/^(\d+(?:[.,/]\d+)?(?:\s+\d+\/\d+)?)\s+([^\s]+)\s+(.+)$/);
      if (m) {
        ingredients.push({
          id: `ing_${Date.now()}_${i}`,
          amount: m[1],
          unit: m[2],
          name: m[3],
        });
      } else {
        ingredients.push({
          id: `ing_${Date.now()}_${i}`,
          amount: "",
          unit: "",
          name: clean,
        });
      }
    } else {
      steps.push(l.replace(/^\d+[.)]\s*/, "").replace(/^[-•*]\s*/, "").trim());
    }
  }
  return { title, ingredients, steps };
}
