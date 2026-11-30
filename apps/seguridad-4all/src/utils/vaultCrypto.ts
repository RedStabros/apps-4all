import * as SecureStore from "expo-secure-store";
import * as Crypto from "expo-crypto";
import { gcm } from "@noble/ciphers/aes.js";
import { pbkdf2Async } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";

const MASTER_KEY_ALIAS = "4all_seguridad_master_key_v1";
const BACKUP_PBKDF2_ITERATIONS = 120_000;
const MIN_ALLOWED_ITERATIONS = 10_000;
const MAX_ALLOWED_ITERATIONS = 2_000_000;

// Compact 128-word curated list (zero external packages, ultra-lightweight)
const PASSPHRASE_WORDS = [
  "sol", "luna", "mar", "rio", "nube", "roca", "fuego", "viento",
  "tigre", "puma", "lobo", "oso", "aguila", "halcon", "zorro", "ciervo",
  "cedro", "pino", "roble", "palma", "bosque", "valle", "cumbre", "isla",
  "puente", "torre", "faro", "puerto", "barco", "vela", "ancla", "brujula",
  "estrella", "cometa", "orbita", "aurora", "trueno", "rayo", "lluvia", "nieve",
  "cristal", "ambar", "jade", "rubi", "perla", "acero", "cobre", "plata",
  "musica", "ritmo", "piano", "flauta", "cuerda", "verso", "libro", "pluma",
  "cafe", "cacao", "miel", "trigo", "olivo", "limon", "mango", "cereza",
  "norte", "sur", "este", "oeste", "alba", "ocaso", "tarde", "noche",
  "clave", "escudo", "llave", "sello", "pulso", "rayo", "eco", "onda",
  "atlas", "delta", "omega", "sigma", "vector", "prisma", "foco", "lente",
  "coral", "duna", "glaciar", "volcan", "laguna", "cascada", "sendero", "prado",
  "arena", "brisa", "clima", "tiempo", "ciclo", "etapa", "meta", "rumbo",
  "taller", "forja", "molino", "telar", "canto", "danza", "trazo", "lienzo",
  "bambu", "loto", "menta", "salvia", "canela", "clavo", "vainilla", "romero",
  "cielo", "tierra", "agua", "aire", "vida", "fuerza", "calma", "paz",
];

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return out;
}

function utf8ToBytes(str: string): Uint8Array {
  const encoded = encodeURIComponent(str);
  const bytes: number[] = [];
  for (let i = 0; i < encoded.length; i++) {
    if (encoded[i] === "%") {
      bytes.push(parseInt(encoded.substr(i + 1, 2), 16));
      i += 2;
    } else {
      bytes.push(encoded.charCodeAt(i));
    }
  }
  return new Uint8Array(bytes);
}

function bytesToUtf8(bytes: Uint8Array): string {
  let encoded = "";
  for (let i = 0; i < bytes.length; i++) {
    encoded += "%" + bytes[i].toString(16).padStart(2, "0");
  }
  return decodeURIComponent(encoded);
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function generateMemorablePassphrase(
  wordCount = 4,
  includeNumber = true,
  separator = "-",
): string {
  const bytes = Crypto.getRandomBytes((wordCount + 1) * 4);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chosen: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    const idx = view.getUint32(i * 4, false) % PASSPHRASE_WORDS.length;
    chosen.push(PASSPHRASE_WORDS[idx]);
  }
  if (includeNumber) {
    const num = (view.getUint32(wordCount * 4, false) % 900) + 100;
    chosen.push(String(num));
  }
  return chosen.join(separator);
}

async function getDeviceMasterKey(): Promise<string> {
  let keyHex = await SecureStore.getItemAsync(MASTER_KEY_ALIAS);
  if (!keyHex) {
    keyHex = bytesToHex(Crypto.getRandomBytes(32));
    await SecureStore.setItemAsync(MASTER_KEY_ALIAS, keyHex);
  }
  return keyHex;
}

// --- V2: Audited AES-256-GCM + PBKDF2-HMAC-SHA256 ---

function encryptAesGcm(
  plaintext: string,
  keyBytes: Uint8Array,
): { nonce: string; ciphertext: string } {
  const nonceBytes = Crypto.getRandomBytes(12);
  const plainBytes = utf8ToBytes(plaintext);
  const cipherBytes = gcm(keyBytes, nonceBytes).encrypt(plainBytes);
  return {
    nonce: bytesToHex(nonceBytes),
    ciphertext: bytesToHex(cipherBytes),
  };
}

function decryptAesGcm(
  nonceHex: string,
  cipherHex: string,
  keyBytes: Uint8Array,
): string | null {
  try {
    const nonceBytes = hexToBytes(nonceHex);
    const cipherBytes = hexToBytes(cipherHex);
    if (nonceBytes.length !== 12 || cipherBytes.length < 16) return null;
    const plainBytes = gcm(keyBytes, nonceBytes).decrypt(cipherBytes);
    return bytesToUtf8(plainBytes);
  } catch {
    return null;
  }
}

// --- Legacy V1 decryption (read-only backwards compatibility for v1.0.1 vaults/backups) ---

async function deriveLegacyKeystreamV1(
  secretHex: string,
  nonceHex: string,
  length: number,
): Promise<Uint8Array> {
  const stream = new Uint8Array(length);
  let offset = 0;
  let counter = 0;
  while (offset < length) {
    const blockHex = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `${secretHex}:${nonceHex}:${counter}`,
    );
    const blockBytes = hexToBytes(blockHex);
    const take = Math.min(blockBytes.length, length - offset);
    stream.set(blockBytes.subarray(0, take), offset);
    offset += take;
    counter++;
  }
  return stream;
}

async function decryptLegacyV1(
  payload: { nonce: string; ciphertext: string; mac: string },
  secretHex: string,
): Promise<string | null> {
  const expectedMac = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${secretHex}:MAC:${payload.nonce}:${payload.ciphertext}`,
  );
  if (!constantTimeEqual(expectedMac, payload.mac)) return null;
  const cipherBytes = hexToBytes(payload.ciphertext);
  const keystream = await deriveLegacyKeystreamV1(
    secretHex,
    payload.nonce,
    cipherBytes.length,
  );
  const plainBytes = new Uint8Array(cipherBytes.length);
  for (let i = 0; i < cipherBytes.length; i++) {
    plainBytes[i] = cipherBytes[i] ^ keystream[i];
  }
  return bytesToUtf8(plainBytes);
}

async function stretchPasswordLegacyV1(
  password: string,
  saltHex: string,
): Promise<string> {
  let hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${saltHex}:${password}`,
  );
  for (let i = 0; i < 200; i++) {
    hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `${hash}:${saltHex}:${i}`,
    );
  }
  return hash;
}

// --- Public Vault API ---

export async function encryptDeviceVault(jsonStr: string): Promise<string> {
  const keyBytes = hexToBytes(await getDeviceMasterKey());
  const enc = encryptAesGcm(jsonStr, keyBytes);
  return JSON.stringify({ v: 2, alg: "AES-256-GCM", ...enc });
}

export async function decryptDeviceVault(raw: string): Promise<string | null> {
  try {
    const parsed = JSON.parse(raw);
    const keyHex = await getDeviceMasterKey();
    if (parsed?.v === 2 && parsed.nonce && parsed.ciphertext) {
      return decryptAesGcm(parsed.nonce, parsed.ciphertext, hexToBytes(keyHex));
    }
    if (parsed?.v === 1 && parsed.nonce && parsed.ciphertext && parsed.mac) {
      return await decryptLegacyV1(parsed, keyHex);
    }
    return null;
  } catch {
    return null;
  }
}

export async function encryptBackupVault(
  jsonStr: string,
  backupPassword: string,
): Promise<string> {
  const saltBytes = Crypto.getRandomBytes(16);
  const derivedKey = await pbkdf2Async(
    sha256,
    utf8ToBytes(backupPassword),
    saltBytes,
    {
      c: BACKUP_PBKDF2_ITERATIONS,
      dkLen: 32,
      asyncTick: 10,
    },
  );
  const enc = encryptAesGcm(jsonStr, derivedKey);
  return JSON.stringify(
    {
      app: "seguridad-4all",
      encrypted: true,
      v: 2,
      alg: "AES-256-GCM",
      kdf: "PBKDF2-HMAC-SHA256",
      iterations: BACKUP_PBKDF2_ITERATIONS,
      salt: bytesToHex(saltBytes),
      ...enc,
    },
    null,
    2,
  );
}

export async function decryptBackupVault(
  fileContent: string,
  backupPassword: string,
): Promise<string | null> {
  try {
    const parsed = JSON.parse(fileContent);
    if (parsed?.app !== "seguridad-4all" || !parsed?.encrypted || !parsed?.salt) {
      return null;
    }

    if (parsed.v === 2 && parsed.nonce && parsed.ciphertext) {
      const iterations = Number(parsed.iterations ?? BACKUP_PBKDF2_ITERATIONS);
      if (
        !Number.isInteger(iterations) ||
        iterations < MIN_ALLOWED_ITERATIONS ||
        iterations > MAX_ALLOWED_ITERATIONS
      ) {
        return null;
      }
      const derivedKey = await pbkdf2Async(
        sha256,
        utf8ToBytes(backupPassword),
        hexToBytes(parsed.salt),
        {
          c: iterations,
          dkLen: 32,
          asyncTick: 10,
        },
      );
      return decryptAesGcm(parsed.nonce, parsed.ciphertext, derivedKey);
    }

    if (parsed.v === 1 && parsed.nonce && parsed.ciphertext && parsed.mac) {
      const derivedKeyHex = await stretchPasswordLegacyV1(
        backupPassword,
        parsed.salt,
      );
      return await decryptLegacyV1(parsed, derivedKeyHex);
    }

    return null;
  } catch {
    return null;
  }
}
