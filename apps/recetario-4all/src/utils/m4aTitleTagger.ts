import * as FileSystem from "expo-file-system/legacy";

const B64_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/[^A-Za-z0-9+/=]/g, "");
  const pad = clean.endsWith("==") ? 2 : clean.endsWith("=") ? 1 : 0;
  const len = (clean.length * 3) / 4 - pad;
  const out = new Uint8Array(len);
  let p = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = B64_CHARS.indexOf(clean[i]);
    const b = B64_CHARS.indexOf(clean[i + 1]);
    const c = B64_CHARS.indexOf(clean[i + 2]);
    const d = B64_CHARS.indexOf(clean[i + 3]);
    out[p++] = (a << 2) | (b >> 4);
    if (c >= 0 && p < len) out[p++] = ((b & 15) << 4) | (c >> 2);
    if (d >= 0 && p < len) out[p++] = ((c & 3) << 6) | d;
  }
  return out;
}

function bytesToBase64(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64_CHARS[a >> 2];
    out += B64_CHARS[((a & 3) << 4) | (b >> 4)];
    out += i + 1 < bytes.length ? B64_CHARS[((b & 15) << 2) | (c >> 6)] : "=";
    out += i + 2 < bytes.length ? B64_CHARS[c & 63] : "=";
  }
  return out;
}

function utf8Bytes(str: string): Uint8Array {
  const arr: number[] = [];
  for (let i = 0; i < str.length; i++) {
    let cp = str.charCodeAt(i);
    if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < str.length) {
      const lo = str.charCodeAt(++i);
      cp = 0x10000 + ((cp - 0xd800) << 10) + (lo - 0xdc00);
    }
    if (cp < 0x80) {
      arr.push(cp);
    } else if (cp < 0x800) {
      arr.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    } else if (cp < 0x10000) {
      arr.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else {
      arr.push(
        0xf0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3f),
        0x80 | ((cp >> 6) & 0x3f),
        0x80 | (cp & 0x3f)
      );
    }
  }
  return new Uint8Array(arr);
}

function writeU32(buf: Uint8Array, offset: number, val: number) {
  buf[offset] = (val >>> 24) & 0xff;
  buf[offset + 1] = (val >>> 16) & 0xff;
  buf[offset + 2] = (val >>> 8) & 0xff;
  buf[offset + 3] = val & 0xff;
}

function readU32(buf: Uint8Array, offset: number): number {
  return (
    ((buf[offset] << 24) >>> 0) +
    (buf[offset + 1] << 16) +
    (buf[offset + 2] << 8) +
    buf[offset + 3]
  );
}

function boxType(buf: Uint8Array, offset: number): string {
  return String.fromCharCode(
    buf[offset],
    buf[offset + 1],
    buf[offset + 2],
    buf[offset + 3]
  );
}

function makeBox(typeBytes: number[], payload: Uint8Array): Uint8Array {
  const out = new Uint8Array(8 + payload.length);
  writeU32(out, 0, out.length);
  out[4] = typeBytes[0];
  out[5] = typeBytes[1];
  out[6] = typeBytes[2];
  out[7] = typeBytes[3];
  out.set(payload, 8);
  return out;
}

function ascii4(s: string): number[] {
  return [s.charCodeAt(0), s.charCodeAt(1), s.charCodeAt(2), s.charCodeAt(3)];
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((acc, p) => acc + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

function buildUdtaTitleBox(title: string, artist: string): Uint8Array {
  // hdlr box (mdir / appl)
  const hdlrPayload = new Uint8Array(25);
  // version/flags = 0 (4 bytes), pre_defined = 0 (4 bytes)
  hdlrPayload.set(ascii4("mdir"), 8);
  hdlrPayload.set(ascii4("appl"), 12);
  const hdlr = makeBox(ascii4("hdlr"), hdlrPayload);

  const makeTextAtom = (fourcc: number[], text: string) => {
    const tBytes = utf8Bytes(text);
    const dataPayload = new Uint8Array(8 + tBytes.length);
    // type indicator = 1 (UTF-8)
    dataPayload[3] = 1;
    dataPayload.set(tBytes, 8);
    const dataBox = makeBox(ascii4("data"), dataPayload);
    return makeBox(fourcc, dataBox);
  };

  // ©nam (Title) = [0xA9, 'n', 'a', 'm'], ©ART (Artist) = [0xA9, 'A', 'R', 'T']
  const namBox = makeTextAtom([0xa9, 0x6e, 0x61, 0x6d], title);
  const artBox = makeTextAtom([0xa9, 0x41, 0x52, 0x54], artist);
  const ilst = makeBox(ascii4("ilst"), concatBytes([namBox, artBox]));

  // meta is a FullBox (4 zero bytes before children)
  const meta = makeBox(
    ascii4("meta"),
    concatBytes([new Uint8Array(4), hdlr, ilst])
  );
  return makeBox(ascii4("udta"), meta);
}

/** Recursively shift stco/co64 offsets inside moov when moov sits before mdat */
function shiftChunkOffsets(buf: Uint8Array, start: number, end: number, delta: number) {
  let pos = start;
  while (pos + 8 <= end) {
    const size = readU32(buf, pos);
    if (size < 8 || pos + size > end) break;
    const type = boxType(buf, pos + 4);
    if (type === "trak" || type === "mdia" || type === "minf" || type === "stbl") {
      shiftChunkOffsets(buf, pos + 8, pos + size, delta);
    } else if (type === "stco" && size >= 16) {
      const count = readU32(buf, pos + 12);
      for (let i = 0; i < count && pos + 16 + i * 4 + 4 <= pos + size; i++) {
        const off = pos + 16 + i * 4;
        writeU32(buf, off, readU32(buf, off) + delta);
      }
    } else if (type === "co64" && size >= 16) {
      const count = readU32(buf, pos + 12);
      for (let i = 0; i < count && pos + 16 + i * 8 + 8 <= pos + size; i++) {
        const off = pos + 16 + i * 8;
        const lo = readU32(buf, off + 4);
        const hi = readU32(buf, off);
        const sum = lo + delta;
        writeU32(buf, off, hi + (sum > 0xffffffff ? 1 : 0));
        writeU32(buf, off + 4, sum >>> 0);
      }
    }
    pos += size;
  }
}

function injectMp4Title(raw: Uint8Array, title: string, artist: string): Uint8Array | null {
  // Verify ISO BMFF header (ftyp)
  if (raw.length < 16 || boxType(raw, 4) !== "ftyp") return null;

  let moovStart = -1;
  let moovEnd = -1;
  let mdatStart = -1;
  let pos = 0;
  while (pos + 8 <= raw.length) {
    const size = readU32(raw, pos);
    if (size < 8 || pos + size > raw.length) break;
    const t = boxType(raw, pos + 4);
    if (t === "moov") {
      moovStart = pos;
      moovEnd = pos + size;
    } else if (t === "mdat" && mdatStart < 0) {
      mdatStart = pos;
    }
    pos += size;
  }
  if (moovStart < 0) return null;

  const udta = buildUdtaTitleBox(title, artist);
  const newMoovSize = moovEnd - moovStart + udta.length;

  const beforeMoov = raw.subarray(0, moovStart);
  const moovCopy = new Uint8Array(newMoovSize);
  moovCopy.set(raw.subarray(moovStart, moovEnd), 0);
  moovCopy.set(udta, moovEnd - moovStart);
  writeU32(moovCopy, 0, newMoovSize);

  // If moov is before mdat, shift chunk offsets by udta.length
  if (mdatStart >= 0 && moovStart < mdatStart) {
    shiftChunkOffsets(moovCopy, 8, moovEnd - moovStart, udta.length);
  }

  const afterMoov = raw.subarray(moovEnd);
  return concatBytes([beforeMoov, moovCopy, afterMoov]);
}

/**
 * Copies a recipe audio file to a cleanly named cache path AND injects MP4 ©nam Title
 * metadata so WhatsApp & audio players display the recipe title instead of a random UUID.
 */
export async function prepareTaggedRecipeAudio(
  sourceUri: string,
  recipeTitle: string
): Promise<string> {
  const cleanTitle = (recipeTitle || "Receta").trim();
  const safeFile =
    cleanTitle
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9_\-\s]/g, "")
      .trim()
      .replace(/\s+/g, "_") || "Receta";

  const targetUri = `${FileSystem.cacheDirectory}${safeFile}_Audio.m4a`;
  await FileSystem.deleteAsync(targetUri, { idempotent: true });

  try {
    const b64 = await FileSystem.readAsStringAsync(sourceUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const raw = base64ToBytes(b64);
    const tagged = injectMp4Title(raw, cleanTitle, "Recetario 4All");
    if (tagged) {
      await FileSystem.writeAsStringAsync(targetUri, bytesToBase64(tagged), {
        encoding: FileSystem.EncodingType.Base64,
      });
      return targetUri;
    }
  } catch {
    // Fallback to plain copy if file is not MP4/M4A
  }

  await FileSystem.copyAsync({ from: sourceUri, to: targetUri });
  return targetUri;
}
