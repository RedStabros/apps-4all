import { PDFDocument } from "pdf-lib";
import * as FileSystem from "expo-file-system/legacy";
import { CvSupportDoc } from "../store/useCvStore";

function base64ToUint8Array(base64: string): Uint8Array {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const clean = base64.replace(/[^A-Za-z0-9+/=]/g, "");
  const len = clean.length;
  let pad = 0;
  if (clean.endsWith("==")) pad = 2;
  else if (clean.endsWith("=")) pad = 1;
  const bytes = new Uint8Array((len * 3) / 4 - pad);
  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const c1 = chars.indexOf(clean[i]);
    const c2 = chars.indexOf(clean[i + 1]);
    const c3 = chars.indexOf(clean[i + 2]);
    const c4 = chars.indexOf(clean[i + 3]);
    bytes[p++] = (c1 << 2) | (c2 >> 4);
    if (c3 !== -1 && clean[i + 2] !== "=") bytes[p++] = ((c2 & 15) << 4) | (c3 >> 2);
    if (c4 !== -1 && clean[i + 3] !== "=") bytes[p++] = ((c3 & 3) << 6) | c4;
  }
  return bytes;
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let out = "";
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const b1 = bytes[i];
    const b2 = i + 1 < len ? bytes[i + 1] : 0;
    const b3 = i + 2 < len ? bytes[i + 2] : 0;
    out += chars[b1 >> 2];
    out += chars[((b1 & 3) << 4) | (b2 >> 4)];
    out += i + 1 < len ? chars[((b2 & 15) << 2) | (b3 >> 6)] : "=";
    out += i + 2 < len ? chars[b3 & 63] : "=";
  }
  return out;
}

export async function mergeCvAndSupportsPdf(
  cvPdfUri: string,
  supports: CvSupportDoc[],
  outputFileName: string
): Promise<{
  uri: string;
  sizeBytes: number;
  mergedCount: number;
  skippedCount: number;
}> {
  const merged = await PDFDocument.create();

  // 1. Add CV pages first
  const cvBase64 = await FileSystem.readAsStringAsync(cvPdfUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const cvDoc = await PDFDocument.load(base64ToUint8Array(cvBase64));
  const cvPages = await merged.copyPages(cvDoc, cvDoc.getPageIndices());
  cvPages.forEach((p) => merged.addPage(p));

  // 2. Append selected support documents (PDF, JPG, PNG)
  let mergedCount = 0;
  let skippedCount = 0;

  for (const doc of supports.filter((s) => s.includeInMerge)) {
    try {
      const info = await FileSystem.getInfoAsync(doc.localUri);
      if (!info.exists) {
        skippedCount++;
        continue;
      }
      const rawBase64 = await FileSystem.readAsStringAsync(doc.localUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const bytes = base64ToUint8Array(rawBase64);
      const mime = (doc.mimeType || "").toLowerCase();
      const nameLower = (doc.name || "").toLowerCase();

      if (mime.includes("pdf") || nameLower.endsWith(".pdf")) {
        const srcPdf = await PDFDocument.load(bytes, {
          ignoreEncryption: true,
        });
        const pages = await merged.copyPages(srcPdf, srcPdf.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
        mergedCount++;
      } else if (
        mime.includes("png") ||
        nameLower.endsWith(".png") ||
        mime.includes("jpeg") ||
        mime.includes("jpg") ||
        nameLower.endsWith(".jpg") ||
        nameLower.endsWith(".jpeg")
      ) {
        const img =
          mime.includes("png") || nameLower.endsWith(".png")
            ? await merged.embedPng(bytes)
            : await merged.embedJpg(bytes);
        // A4 page in points: 595.28 x 841.89
        const pageWidth = 595.28;
        const pageHeight = 841.89;
        const margin = 36;
        const maxW = pageWidth - margin * 2;
        const maxH = pageHeight - margin * 2;
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const page = merged.addPage([pageWidth, pageHeight]);
        page.drawImage(img, {
          x: (pageWidth - drawW) / 2,
          y: (pageHeight - drawH) / 2,
          width: drawW,
          height: drawH,
        });
        mergedCount++;
      } else {
        skippedCount++;
      }
    } catch {
      skippedCount++;
    }
  }

  const outBytes = await merged.save();
  const outBase64 = uint8ArrayToBase64(outBytes);
  const packetsDir = `${FileSystem.documentDirectory}cv-packets/`;
  const dirInfo = await FileSystem.getInfoAsync(packetsDir);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(packetsDir, { intermediates: true });
  }
  const outUri = `${packetsDir}${outputFileName}_${Date.now()}.pdf`;
  await FileSystem.writeAsStringAsync(outUri, outBase64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  return { uri: outUri, sizeBytes: outBytes.length, mergedCount, skippedCount };
}
