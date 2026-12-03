import { PDFDocument } from "pdf-lib";
import * as FileSystem from "expo-file-system/legacy";
import { Recipe } from "../store/useRecipeStore";

const SMART_PREFIX = "RECETARIO4ALL_V1:";

function base64ToBytes(b64: string): Uint8Array {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const clean = b64.replace(/[^A-Za-z0-9+/=]/g, "");
  let pad = 0;
  if (clean.endsWith("==")) pad = 2;
  else if (clean.endsWith("=")) pad = 1;
  const out = new Uint8Array((clean.length * 3) / 4 - pad);
  let p = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const c1 = chars.indexOf(clean[i]);
    const c2 = chars.indexOf(clean[i + 1]);
    const c3 = chars.indexOf(clean[i + 2]);
    const c4 = chars.indexOf(clean[i + 3]);
    out[p++] = (c1 << 2) | (c2 >> 4);
    if (c3 !== -1 && clean[i + 2] !== "=") out[p++] = ((c2 & 15) << 4) | (c3 >> 2);
    if (c4 !== -1 && clean[i + 3] !== "=") out[p++] = ((c3 & 3) << 6) | c4;
  }
  return out;
}

function bytesToBase64(bytes: Uint8Array): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b1 = bytes[i];
    const b2 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b3 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += chars[b1 >> 2];
    out += chars[((b1 & 3) << 4) | (b2 >> 4)];
    out += i + 1 < bytes.length ? chars[((b2 & 15) << 2) | (b3 >> 6)] : "=";
    out += i + 2 < bytes.length ? chars[b3 & 63] : "=";
  }
  return out;
}

function utf8ToBase64(str: string): string {
  const encoded = encodeURIComponent(str).replace(
    /%([0-9A-F]{2})/g,
    (_, hex) => String.fromCharCode(parseInt(hex, 16))
  );
  const bytes = new Uint8Array(encoded.length);
  for (let i = 0; i < encoded.length; i++) bytes[i] = encoded.charCodeAt(i);
  return bytesToBase64(bytes);
}

function base64ToUtf8(b64: string): string {
  const bytes = base64ToBytes(b64);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return decodeURIComponent(
    bin
      .split("")
      .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
      .join("")
  );
}

/**
 * Embeds portable structured JSON invisibly inside the exported PDF metadata
 * so another phone with Recetario 4All can re-import all recipes in 1 tap.
 */
export async function embedRecipesInPdf(
  pdfUri: string,
  recipes: Recipe[]
): Promise<void> {
  try {
    const b64 = await FileSystem.readAsStringAsync(pdfUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const doc = await PDFDocument.load(base64ToBytes(b64));
    const portable = recipes.map((r) => ({
      title: r.title,
      category: r.category,
      difficulty: r.difficulty,
      servings: r.servings,
      prepMinutes: r.prepMinutes,
      cookMinutes: r.cookMinutes,
      utensils: r.utensils || [],
      ingredients: r.ingredients || [],
      steps: r.steps || [],
      familyNotes: r.familyNotes || "",
      favorite: Boolean(r.favorite),
    }));
    const payload = SMART_PREFIX + utf8ToBase64(JSON.stringify({ recipes: portable }));
    doc.setProducer("Recetario 4All");
    doc.setSubject(payload);
    const outBytes = await doc.save();
    await FileSystem.writeAsStringAsync(pdfUri, bytesToBase64(outBytes), {
      encoding: FileSystem.EncodingType.Base64,
    });
  } catch {
    // Keep original PDF intact if metadata embedding fails
  }
}

export async function extractRecipesJsonFromSmartPdf(
  pdfUri: string
): Promise<string | null> {
  try {
    const b64 = await FileSystem.readAsStringAsync(pdfUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const doc = await PDFDocument.load(base64ToBytes(b64), {
      ignoreEncryption: true,
    });
    const subject = doc.getSubject() || "";
    if (!subject.startsWith(SMART_PREFIX)) return null;
    return base64ToUtf8(subject.slice(SMART_PREFIX.length));
  } catch {
    return null;
  }
}

