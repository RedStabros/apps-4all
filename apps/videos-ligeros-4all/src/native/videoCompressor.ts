import { NativeEventEmitter, NativeModules, Platform } from "react-native";

export type CompressResolution = "480p" | "720p" | "1080p" | "original";
export type CompressQuality = "light" | "balanced" | "high";
export type CompressFormat = "mp4_h264" | "mp4_hevc" | "m4a_audio";

export interface ProbeVideoResult {
  durationMs: number;
  width: number;
  height: number;
  fileSizeBytes: number;
  hasAudio: boolean;
  thumbnailUri: string;
}

export interface CompressVideoSpec {
  uri: string;
  trimStartMs: number;
  trimEndMs: number;
  resolution: CompressResolution;
  quality: CompressQuality;
  format: CompressFormat;
  muteAudio: boolean;
  srcWidth: number;
  srcHeight: number;
}

export interface CompressVideoResult {
  outputUri: string;
  filePath: string;
  fileSizeBytes: number;
  durationMs: number;
}

export interface CompressProgressEvent {
  progress: number;
  state: "running" | "completed" | "error" | "cancelled";
}

interface NativeVideoCompressorInterface {
  probeVideo(uriString: string): Promise<string>;
  compressVideo(specJson: string): Promise<string>;
  cancelCompress(): Promise<boolean>;
  getAvailableStorageBytes(): Promise<number>;
  saveToGallery(fileUri: string, displayName: string): Promise<string>;
  checkUrisExist(urisJson: string): Promise<string>;
  openMediaUri(uriString: string, mimeType: string): Promise<boolean>;
  shareMediaUri(uriString: string, mimeType: string, title: string): Promise<boolean>;
  clearTempCache(): Promise<boolean>;
}

const nativeMod = NativeModules.VideoCompressor4All as
  | NativeVideoCompressorInterface
  | undefined;

const emitter =
  nativeMod && Platform.OS === "android"
    ? new NativeEventEmitter(NativeModules.VideoCompressor4All)
    : null;

export async function probeVideo(uriString: string): Promise<ProbeVideoResult> {
  if (!nativeMod) {
    throw new Error("VideoCompressor4All native module unavailable");
  }
  const raw = await nativeMod.probeVideo(uriString);
  return JSON.parse(raw) as ProbeVideoResult;
}

export async function compressVideo(
  spec: CompressVideoSpec
): Promise<CompressVideoResult> {
  if (!nativeMod) {
    throw new Error("VideoCompressor4All native module unavailable");
  }
  const raw = await nativeMod.compressVideo(JSON.stringify(spec));
  return JSON.parse(raw) as CompressVideoResult;
}

export async function cancelCompress(): Promise<boolean> {
  if (!nativeMod) return false;
  return nativeMod.cancelCompress();
}

export async function getAvailableStorageBytes(): Promise<number> {
  if (!nativeMod) return -1;
  try {
    return await nativeMod.getAvailableStorageBytes();
  } catch {
    return -1;
  }
}

export async function saveToGallery(
  fileUri: string,
  displayName: string
): Promise<string> {
  if (!nativeMod) {
    throw new Error("VideoCompressor4All native module unavailable");
  }
  return nativeMod.saveToGallery(fileUri, displayName);
}

export async function clearTempCache(): Promise<boolean> {
  if (!nativeMod) return false;
  return nativeMod.clearTempCache();
}

export async function checkUrisExist(uris: string[]): Promise<string[]> {
  if (!nativeMod?.checkUrisExist || uris.length === 0) return [];
  try {
    const raw = await nativeMod.checkUrisExist(JSON.stringify(uris));
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export async function openMediaUri(
  uriString: string,
  mimeType: string
): Promise<boolean> {
  if (!nativeMod?.openMediaUri) return false;
  return nativeMod.openMediaUri(uriString, mimeType);
}

export async function shareMediaUri(
  uriString: string,
  mimeType: string,
  title: string
): Promise<boolean> {
  if (!nativeMod?.shareMediaUri) return false;
  return nativeMod.shareMediaUri(uriString, mimeType, title);
}

export function subscribeCompressProgress(
  listener: (ev: CompressProgressEvent) => void
): () => void {
  if (!emitter) return () => {};
  const sub = emitter.addListener("VIDEO_COMPRESS_PROGRESS", listener);
  return () => sub.remove();
}

