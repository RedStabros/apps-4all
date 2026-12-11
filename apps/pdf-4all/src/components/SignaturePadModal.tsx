import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "react-i18next";
import { Bookmark, Eraser, PenTool, X } from "lucide-react-native";

const SAVED_SIG_KEY = "4all_pdf_saved_signature_v1";

export type SignatureStroke = [number, number][];

export interface SignatureConfirmPayload {
  strokes: SignatureStroke[];
  inkColor: string;
  pageIndex: number; // 0-based
  normX: number;
  normY: number;
  normWidth: number;
}

interface SignaturePadModalProps {
  visible: boolean;
  fileName: string;
  pageCount: number;
  accentHex: string;
  isProcessing: boolean;
  onClose: () => void;
  onConfirm: (payload: SignatureConfirmPayload) => void;
}

type PosKey = "left" | "center" | "right";

const INK_COLORS = [
  { id: "black", hex: "#111827" },
  { id: "navy", hex: "#1D4ED8" },
];

export const SignaturePadModal: React.FC<SignaturePadModalProps> = ({
  visible,
  fileName,
  pageCount,
  accentHex,
  isProcessing,
  onClose,
  onConfirm,
}) => {
  const { t } = useTranslation();
  const [strokes, setStrokes] = useState<SignatureStroke[]>([]);
  const [inkColor, setInkColor] = useState("#111827");
  const [pos, setPos] = useState<PosKey>("right");
  const [pageInput, setPageInput] = useState(String(Math.max(1, pageCount)));
  const [hasSavedSig, setHasSavedSig] = useState(false);
  const [padSize, setPadSize] = useState({ w: 300, h: 130 });

  const padSizeRef = useRef(padSize);
  padSizeRef.current = padSize;
  const activeStrokeRef = useRef<SignatureStroke>([]);

  useEffect(() => {
    if (!visible) return;
    setPageInput(String(Math.max(1, pageCount)));
    AsyncStorage.getItem(SAVED_SIG_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as SignatureStroke[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setHasSavedSig(true);
            setStrokes(parsed);
          }
        }
      })
      .catch(() => {});
  }, [visible, pageCount]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = (
          evt as unknown as { nativeEvent: { locationX: number; locationY: number } }
        ).nativeEvent;
        const { w, h } = padSizeRef.current;
        const nx = Math.max(0.01, Math.min(0.99, locationX / Math.max(1, w)));
        const ny = Math.max(0.01, Math.min(0.99, locationY / Math.max(1, h)));
        activeStrokeRef.current = [[nx, ny]];
        setStrokes((prev) => [...prev, [[nx, ny]]]);
      },
      onPanResponderMove: (evt) => {
        const { locationX, locationY } = (
          evt as unknown as { nativeEvent: { locationX: number; locationY: number } }
        ).nativeEvent;
        const { w, h } = padSizeRef.current;
        const nx = Math.max(0.01, Math.min(0.99, locationX / Math.max(1, w)));
        const ny = Math.max(0.01, Math.min(0.99, locationY / Math.max(1, h)));
        const last = activeStrokeRef.current[activeStrokeRef.current.length - 1];
        if (last && Math.hypot(nx - last[0], ny - last[1]) < 0.008) return;
        activeStrokeRef.current = [...activeStrokeRef.current, [nx, ny]];
        const current = activeStrokeRef.current;
        setStrokes((prev) => {
          if (prev.length === 0) return [current];
          const copy = [...prev];
          copy[copy.length - 1] = current;
          return copy;
        });
      },
    }),
  ).current;

  const handleSaveSignature = async () => {
    if (strokes.length === 0) return;
    try {
      await AsyncStorage.setItem(SAVED_SIG_KEY, JSON.stringify(strokes));
      setHasSavedSig(true);
    } catch {}
  };

  const handleSubmit = () => {
    if (strokes.length === 0) return;
    const parsedPage = parseInt(pageInput, 10);
    const safePage = Number.isFinite(parsedPage)
      ? Math.max(1, Math.min(pageCount, parsedPage))
      : pageCount;
    const normX = pos === "left" ? 0.24 : pos === "center" ? 0.5 : 0.76;
    onConfirm({
      strokes,
      inkColor,
      pageIndex: safePage - 1,
      normX,
      normY: 0.86,
      normWidth: 0.34,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior="padding"
        className="flex-1 bg-black/65 justify-center px-4"
      >
        <View className="bg-white dark:bg-zinc-900 rounded-3xl px-5 pt-5 pb-6 border border-zinc-200 dark:border-zinc-800 max-h-[90%]">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center flex-1 mr-2">
              <PenTool color={accentHex} size={20} style={{ marginRight: 8 }} />
              <Text
                className="text-lg font-black text-zinc-900 dark:text-white flex-1"
                numberOfLines={1}
              >
                {t("pdf_sign_title", "Firmar PDF")}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-800"
            >
              <X color="#71717a" size={18} />
            </TouchableOpacity>
          </View>

          <Text
            className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mb-3"
            numberOfLines={1}
          >
            {fileName} ({pageCount} {t("pdf_pages_label", "páginas")})
          </Text>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {/* Signature Drawing Pad */}
            <View
              onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout;
                if (width > 20 && height > 20) setPadSize({ w: width, h: height });
              }}
              {...panResponder.panHandlers}
              style={{ height: 145 }}
              className="w-full rounded-2xl bg-white border-2 border-dashed border-zinc-300 dark:border-zinc-600 overflow-hidden relative mb-2"
            >
              {/* Baseline guide */}
              <View
                pointerEvents="none"
                style={{ position: "absolute", left: 20, right: 20, bottom: 32, height: 1 }}
                className="bg-zinc-200"
              />
              {strokes.length === 0 && (
                <View
                  pointerEvents="none"
                  className="absolute inset-0 items-center justify-center"
                >
                  <Text className="text-xs font-medium text-zinc-400">
                    {t("pdf_sign_draw_hint", "Dibuja tu firma aquí con el dedo")}
                  </Text>
                </View>
              )}

              {/* Live stroke preview rendered with lightweight rotated segments */}
              {strokes.map((stroke, sIdx) =>
                stroke.map((pt, pIdx) => {
                  const x1 = pt[0] * padSize.w;
                  const y1 = pt[1] * padSize.h;
                  if (pIdx === 0) {
                    return (
                      <View
                        key={`${sIdx}_${pIdx}`}
                        pointerEvents="none"
                        style={{
                          position: "absolute",
                          left: x1 - 2,
                          top: y1 - 2,
                          width: 4,
                          height: 4,
                          borderRadius: 2,
                          backgroundColor: inkColor,
                        }}
                      />
                    );
                  }
                  const prev = stroke[pIdx - 1];
                  const x0 = prev[0] * padSize.w;
                  const y0 = prev[1] * padSize.h;
                  const dx = x1 - x0;
                  const dy = y1 - y0;
                  const len = Math.max(1, Math.hypot(dx, dy));
                  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
                  const midX = (x0 + x1) / 2;
                  const midY = (y0 + y1) / 2;
                  return (
                    <View
                      key={`${sIdx}_${pIdx}`}
                      pointerEvents="none"
                      style={{
                        position: "absolute",
                        left: midX - len / 2,
                        top: midY - 1.5,
                        width: len + 1,
                        height: 3,
                        borderRadius: 1.5,
                        backgroundColor: inkColor,
                        transform: [{ rotate: `${angle}deg` }],
                      }}
                    />
                  );
                }),
              )}
            </View>

            {/* Pad Controls: Ink Color + Clear + Save Signature */}
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center gap-2">
                {INK_COLORS.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => setInkColor(c.hex)}
                    style={{ backgroundColor: c.hex }}
                    className={`w-7 h-7 rounded-full border-2 ${
                      inkColor === c.hex ? "border-blue-500" : "border-zinc-300"
                    }`}
                  />
                ))}
              </View>

              <View className="flex-row items-center gap-2">
                <TouchableOpacity
                  onPress={() => setStrokes([])}
                  className="px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex-row items-center gap-1"
                >
                  <Eraser color="#71717a" size={14} />
                  <Text className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    {t("clear", "Limpiar")}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  disabled={strokes.length === 0}
                  onPress={handleSaveSignature}
                  className={`px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex-row items-center gap-1 ${
                    strokes.length === 0 ? "opacity-40" : ""
                  }`}
                >
                  <Bookmark color={accentHex} size={14} />
                  <Text className="text-xs font-bold text-blue-600 dark:text-blue-400">
                    {hasSavedSig
                      ? t("pdf_sign_saved", "Firma guardada")
                      : t("pdf_sign_save", "Guardar firma")}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Target Page Selector */}
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
                {t("pdf_sign_page", "Página a firmar")} (1–{pageCount})
              </Text>
              <View className="flex-row items-center gap-1.5">
                <TouchableOpacity
                  onPress={() => setPageInput("1")}
                  className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                >
                  <Text className="text-xs font-bold text-zinc-700 dark:text-zinc-200">1</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setPageInput(String(pageCount))}
                  className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                >
                  <Text className="text-xs font-bold text-zinc-700 dark:text-zinc-200">
                    {t("pdf_sign_last_page", "Última")}
                  </Text>
                </TouchableOpacity>
                <TextInput
                  value={pageInput}
                  onChangeText={setPageInput}
                  keyboardType="number-pad"
                  className="w-12 py-1 px-2 text-center rounded-lg bg-zinc-100 dark:bg-zinc-800 text-xs font-bold text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-700"
                />
              </View>
            </View>

            {/* Position Selector */}
            <Text className="text-xs font-bold text-zinc-600 dark:text-zinc-300 mb-1.5">
              {t("pdf_position", "Posición inferior")}
            </Text>
            <View className="flex-row gap-2 mb-4">
              {(["left", "center", "right"] as PosKey[]).map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPos(p)}
                  className={`flex-1 py-2 rounded-xl items-center border ${
                    pos === p
                      ? "bg-blue-600 border-blue-600"
                      : "bg-zinc-100 dark:bg-zinc-800 border-transparent"
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      pos === p ? "text-white" : "text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    {t(`pdf_pos_${p}`)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              disabled={strokes.length === 0 || isProcessing}
              onPress={handleSubmit}
              className={`py-3.5 rounded-2xl bg-blue-600 items-center ${
                strokes.length === 0 ? "opacity-40" : ""
              }`}
            >
              <Text className="text-white font-bold text-sm">
                {t("pdf_sign_apply", "Estampar firma en PDF")}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

