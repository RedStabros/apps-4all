import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";
import { useTranslation } from "react-i18next";
import { AlignLeft, X, Pencil, Check, Trash2, FolderOpen } from "lucide-react-native";
import { AudioEngine } from "../../modules/audio-engine";

const LYRICS_STORAGE_KEY = "4all_reproductor_lyrics_v1";

export interface LrcLine {
  timeMs: number | null;
  text: string;
}

export function parseLrc(raw: string): LrcLine[] {
  const lines = raw.split(/\r?\n/);
  const result: LrcLine[] = [];
  const tagRegex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    const matches = [...trimmed.matchAll(tagRegex)];
    if (matches.length === 0) {
      // Skip metadata tags like [ar:Artist] [ti:Title]
      if (/^\[[a-zA-Z]+:.*\]$/.test(trimmed)) continue;
      result.push({ timeMs: null, text: trimmed });
      continue;
    }
    const cleanText = trimmed.replace(tagRegex, "").trim();
    if (!cleanText) continue;
    for (const m of matches) {
      const min = parseInt(m[1], 10) || 0;
      const sec = parseInt(m[2], 10) || 0;
      const fracRaw = m[3] || "0";
      const ms =
        fracRaw.length === 1
          ? parseInt(fracRaw, 10) * 100
          : fracRaw.length === 2
            ? parseInt(fracRaw, 10) * 10
            : parseInt(fracRaw.slice(0, 3), 10);
      result.push({ timeMs: min * 60_000 + sec * 1000 + ms, text: cleanText });
    }
  }

  const hasTimed = result.some((l) => l.timeMs !== null);
  if (hasTimed) {
    result.sort((a, b) => (a.timeMs ?? 0) - (b.timeMs ?? 0));
  }
  return result;
}

interface LyricsModalProps {
  visible: boolean;
  onClose: () => void;
  trackKey: string;
  trackTitle: string;
  trackUri?: string;
  lrcUri?: string;
  positionMs: number;
  onSeek: (positionMs: number) => void;
}

export const LyricsModal: React.FC<LyricsModalProps> = ({
  visible,
  onClose,
  trackKey,
  trackTitle,
  trackUri,
  lrcUri,
  positionMs,
  onSeek,
}) => {
  const { t } = useTranslation();
  const [rawLyrics, setRawLyrics] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (!visible || !trackKey) return;
    let cancelled = false;

    const loadLyrics = async () => {
      try {
        const stored = await AsyncStorage.getItem(LYRICS_STORAGE_KEY);
        const map: Record<string, string> = stored ? JSON.parse(stored) : {};
        if (map[trackKey]) {
          if (!cancelled) {
            setRawLyrics(map[trackKey]);
            setDraft(map[trackKey]);
            setEditing(false);
          }
          return;
        }

        // 1. Auto-detect matching .lrc file discovered in the same SAF folder
        if (lrcUri) {
          const content = await AudioEngine.readTextUri(lrcUri).catch(() => "");
          if (!cancelled && content.trim()) {
            setRawLyrics(content);
            setDraft(content);
            setEditing(false);
            return;
          }
        }

        // 2. Auto-detect matching .lrc file next to local file:// audio track
        if (trackUri && trackUri.startsWith("file://")) {
          const lrcUri = trackUri.replace(/\.[^/.]+$/, ".lrc");
          const info = await FileSystem.getInfoAsync(lrcUri).catch(() => null);
          if (info?.exists) {
            const content = await FileSystem.readAsStringAsync(lrcUri);
            if (!cancelled && content.trim()) {
              setRawLyrics(content);
              setDraft(content);
              setEditing(false);
              return;
            }
          }
        }

        if (!cancelled) {
          setRawLyrics("");
          setDraft("");
          setEditing(false);
        }
      } catch {
        if (!cancelled) setRawLyrics("");
      }
    };

    loadLyrics();
    return () => {
      cancelled = true;
    };
  }, [visible, trackKey, trackUri]);

  const parsedLines = useMemo(() => parseLrc(rawLyrics), [rawLyrics]);

  const activeIndex = useMemo(() => {
    let idx = -1;
    for (let i = 0; i < parsedLines.length; i++) {
      const tm = parsedLines[i].timeMs;
      if (tm !== null && positionMs >= tm) {
        idx = i;
      }
    }
    return idx;
  }, [parsedLines, positionMs]);

  useEffect(() => {
    if (!visible || editing || activeIndex < 0) return;
    scrollRef.current?.scrollTo({
      y: Math.max(0, activeIndex * 44 - 110),
      animated: true,
    });
  }, [activeIndex, visible, editing]);

  const importLrcFile = async () => {
    try {
      const content = await AudioEngine.pickTextFile();
      if (!content) return;
      const cleaned = content.trim();
      if (!cleaned) return;
      const stored = await AsyncStorage.getItem(LYRICS_STORAGE_KEY);
      const map: Record<string, string> = stored ? JSON.parse(stored) : {};
      map[trackKey] = cleaned;
      await AsyncStorage.setItem(LYRICS_STORAGE_KEY, JSON.stringify(map));
      setRawLyrics(cleaned);
      setDraft(cleaned);
      setEditing(false);
    } catch {}
  };

  const saveLyrics = async () => {
    try {
      const stored = await AsyncStorage.getItem(LYRICS_STORAGE_KEY);
      const map: Record<string, string> = stored ? JSON.parse(stored) : {};
      const cleaned = draft.trim();
      if (cleaned) {
        map[trackKey] = cleaned;
      } else {
        delete map[trackKey];
      }
      await AsyncStorage.setItem(LYRICS_STORAGE_KEY, JSON.stringify(map));
      setRawLyrics(cleaned);
      setEditing(false);
    } catch {}
  };

  const clearLyrics = async () => {
    setDraft("");
    try {
      const stored = await AsyncStorage.getItem(LYRICS_STORAGE_KEY);
      const map: Record<string, string> = stored ? JSON.parse(stored) : {};
      delete map[trackKey];
      await AsyncStorage.setItem(LYRICS_STORAGE_KEY, JSON.stringify(map));
      setRawLyrics("");
      setEditing(false);
    } catch {}
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-black/75 justify-end"
      >
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View className="bg-zinc-900 rounded-t-3xl px-5 pt-5 pb-12 max-h-[82%] border-t border-zinc-800">
          <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-zinc-800">
            <View className="flex-row items-center flex-1 mr-2">
              <AlignLeft color="#2DD4BF" size={18} style={{ marginRight: 8 }} />
              <View className="flex-1">
                <Text className="text-white font-black text-base">
                  {t("reproductor_lyrics", "Letras (.lrc)")}
                </Text>
                <Text className="text-zinc-400 text-[11px]" numberOfLines={1}>
                  {trackTitle}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-2">
              {!editing && (
                <TouchableOpacity
                  onPress={importLrcFile}
                  accessibilityLabel={t("reproductor_import_lrc", "Importar .lrc")}
                  className="p-2 rounded-full bg-zinc-800"
                >
                  <FolderOpen color="#2DD4BF" size={16} />
                </TouchableOpacity>
              )}
              {!editing ? (
                <TouchableOpacity
                  onPress={() => {
                    setDraft(rawLyrics);
                    setEditing(true);
                  }}
                  className="p-2 rounded-full bg-zinc-800"
                >
                  <Pencil color="#2DD4BF" size={16} />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={saveLyrics}
                  className="p-2 rounded-full bg-teal-600"
                >
                  <Check color="#fff" size={16} />
                </TouchableOpacity>
              )}
              {rawLyrics.length > 0 && !editing && (
                <TouchableOpacity
                  onPress={clearLyrics}
                  className="p-2 rounded-full bg-zinc-800"
                >
                  <Trash2 color="#ef4444" size={16} />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={onClose}
                className="p-2 rounded-full bg-zinc-800"
              >
                <X color="#a1a1aa" size={18} />
              </TouchableOpacity>
            </View>
          </View>

          {editing ? (
            <View>
              <Text className="text-zinc-400 text-xs mb-2">
                {t(
                  "reproductor_lyrics_hint",
                  "Pega la letra en formato .lrc ([00:12.50] Texto) o texto plano:",
                )}
              </Text>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                multiline
                textAlignVertical="top"
                placeholder={"[00:10.00] Primera línea...\n[00:15.50] Segunda línea..."}
                placeholderTextColor="#71717a"
                className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3.5 text-zinc-100 text-xs font-mono h-60 mb-3"
              />
              <TouchableOpacity
                onPress={saveLyrics}
                className="w-full py-3 rounded-2xl bg-teal-600 items-center"
              >
                <Text className="text-white font-bold text-sm">
                  {t("save", "Guardar")}
                </Text>
              </TouchableOpacity>
            </View>
          ) : parsedLines.length === 0 ? (
            <View className="py-10 items-center">
              <AlignLeft color="#52525b" size={38} style={{ marginBottom: 10 }} />
              <Text className="text-zinc-300 font-bold text-sm mb-1 text-center">
                {t("reproductor_no_lyrics", "Sin letra cargada para esta pista")}
              </Text>
              <Text className="text-zinc-500 text-xs text-center mb-5 px-4">
                {t(
                  "reproductor_no_lyrics_desc",
                  "Coloca un archivo .lrc junto a tu música o pégala manualmente para sincronizarla en vivo.",
                )}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setDraft("");
                  setEditing(true);
                }}
                className="px-5 py-2.5 rounded-2xl bg-teal-600"
              >
                <Text className="text-white font-bold text-xs">
                  {t("reproductor_add_lyrics", "Agregar / Pegar Letra (.lrc)")}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView
              ref={scrollRef}
              className="max-h-96"
              showsVerticalScrollIndicator={false}
            >
              {parsedLines.map((line, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <TouchableOpacity
                    key={`${idx}-${line.timeMs ?? "t"}`}
                    disabled={line.timeMs === null}
                    onPress={() => {
                      if (line.timeMs !== null) onSeek(line.timeMs);
                    }}
                    className={`py-2.5 px-3 rounded-xl mb-1 ${
                      isActive ? "bg-teal-500/15" : "bg-transparent"
                    }`}
                  >
                    <Text
                      className={`text-center leading-6 ${
                        isActive
                          ? "text-teal-300 font-black text-base"
                          : "text-zinc-400 font-medium text-sm"
                      }`}
                    >
                      {line.text}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              <View className="h-8" />
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

