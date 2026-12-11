import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  FlatList,
  ActivityIndicator,
  Alert,
  TextInput,
  Platform,
  Modal,
  KeyboardAvoidingView,
  useColorScheme,
  Image,
  NativeModules,
  Dimensions,
  AppState,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as IntentLauncher from "expo-intent-launcher";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import { SettingsModal4All } from "@apps4all/ui-components";
import {
  BookOpen,
  Scan,
  CopyPlus,
  Scissors,
  Share,
  X,
  RotateCw,
  Stamp,
  FileCheck,
  Settings,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Trash2,
  Minimize2,
  History,
  Pencil,
  FolderDown,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Images,
  ImageDown,
  PenTool,
  Hash,
  ChevronLeft,
  ChevronRight,
} from "lucide-react-native";
import {
  SignatureConfirmPayload,
  SignaturePadModal,
} from "../components/SignaturePadModal";

const PDF_HISTORY_KEY = "4all_pdf_history_v1";

interface PdfHistoryItem {
  id: string;
  name: string;
  uri: string;
  meta?: string;
  protected?: boolean;
  createdAt: number;
}

// PDF Lib for 100% Local Offline Processing
import { PDFDocument, degrees, rgb, StandardFonts } from "pdf-lib";
import DocumentScanner from "react-native-document-scanner-plugin";

const AnimatedViewerContainer = Animated.View as unknown as React.ComponentType<{
  style?: unknown;
  children?: React.ReactNode;
}>;

export default function MainScreen() {
  const { t } = useTranslation();
  const isDark = useColorScheme() === "dark";
  const accentHex = isDark ? "#60A5FA" : "#2563EB";

  const [isProcessing, setIsProcessing] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [outputFile, setOutputFile] = useState<string | null>(null);
  const [outputMeta, setOutputMeta] = useState<string | null>(null);

  // Split modal state
  const [showSplitModal, setShowSplitModal] = useState(false);
  const [splitSourceUri, setSplitSourceUri] = useState<string | null>(null);
  const [splitPages, setSplitPages] = useState("");

  // Watermark modal state
  const [showWatermarkModal, setShowWatermarkModal] = useState(false);
  const [watermarkSourceUri, setWatermarkSourceUri] = useState<string | null>(
    null,
  );
  const [watermarkText, setWatermarkText] = useState("CONFIDENCIAL");

  // Organize (Reorder / Delete pages) modal state
  const [showOrganizeModal, setShowOrganizeModal] = useState(false);
  const [organizeSourceUri, setOrganizeSourceUri] = useState<string | null>(
    null,
  );
  const [organizePages, setOrganizePages] = useState<number[]>([]);

  // In-App Native PDF Viewer state (Android PdfRenderer — 0 KB external deps)
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerTitle, setViewerTitle] = useState("");
  const [viewerUri, setViewerUri] = useState<string | null>(null);
  const [viewerPages, setViewerPages] = useState<string[]>([]);
  const [viewerTotalPages, setViewerTotalPages] = useState(0);
  const [viewerWasEncrypted, setViewerWasEncrypted] = useState(false);
  const [viewerPassword, setViewerPassword] = useState("");
  const [viewerZoom, setViewerZoom] = useState<number>(1);
  const [isPinching, setIsPinching] = useState(false);

  // Password Prompt / Unlock / Export Images Modal state
  const [pwdModalMode, setPwdModalMode] = useState<"view" | "unlock" | "export_images" | null>(null);
  const [pwdTargetUri, setPwdTargetUri] = useState<string | null>(null);
  const [pwdTargetTitle, setPwdTargetTitle] = useState("");
  const [pwdInput, setPwdInput] = useState("");
  const [pwdVisible, setPwdVisible] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);

  // v1.2.0 Tool States: Protect PDF, Images -> PDF, Sign PDF, Page Numbers
  const [protectTarget, setProtectTarget] = useState<{ uri: string; name: string } | null>(null);
  const [protectPwd, setProtectPwd] = useState("");
  const [protectConfirm, setProtectConfirm] = useState("");
  const [protectShowPwd, setProtectShowPwd] = useState(false);
  const [protectError, setProtectError] = useState<string | null>(null);

  const [imagesToPdfList, setImagesToPdfList] = useState<{ uri: string; name: string; mime?: string }[]>([]);
  const [showImagesModal, setShowImagesModal] = useState(false);

  const [signTarget, setSignTarget] = useState<{ uri: string; name: string; pageCount: number } | null>(null);

  const [numberTarget, setNumberTarget] = useState<{ uri: string; name: string } | null>(null);
  const [numberFormat, setNumberFormat] = useState<"simple" | "slash" | "label">("slash");
  const [numberPos, setNumberPos] = useState<"left" | "center" | "right">("right");
  const [pdfHistory, setPdfHistory] = useState<PdfHistoryItem[]>([]);
  const [renameTarget, setRenameTarget] = useState<PdfHistoryItem | null>(null);
  const [renameInput, setRenameInput] = useState("");
  const lastRecordedUriRef = useRef<string | null>(null);
  const viewerZoomRef = useRef<number>(1);
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);
  const screenWidth = Dimensions.get("window").width;
  const livePinchScale = useRef(new Animated.Value(1)).current;
  const pendingZoomRef = useRef(1);
  const lastTapRef = useRef(0);
  const pdfListRef = useRef<FlatList<string>>(null);
  const viewerScrollYRef = useRef(0);

  const getPageStride = (z: number) =>
    Math.round((screenWidth - 24) * 1.414 * z) + 24 + 14;

  const updateViewerZoom = (next: number) => {
    const clamped = Math.max(1, Math.min(3, Math.round(next * 20) / 20));
    const oldStride = getPageStride(viewerZoomRef.current);
    const pageFloat =
      oldStride > 0 ? Math.max(0, viewerScrollYRef.current) / oldStride : 0;
    viewerZoomRef.current = clamped;
    pendingZoomRef.current = clamped;
    livePinchScale.setValue(1);
    setViewerZoom(clamped);
    const nextOffset = Math.round(pageFloat * getPageStride(clamped));
    viewerScrollYRef.current = nextOffset;
    requestAnimationFrame(() => {
      pdfListRef.current?.scrollToOffset({ offset: nextOffset, animated: false });
    });
  };

  const handlePdfTouchStart = (evt: any) => {
    const touches = evt.nativeEvent.touches;
    if (touches && touches.length >= 2) {
      setIsPinching(true);
      pinchStartDistRef.current = Math.hypot(
        touches[0].pageX - touches[1].pageX,
        touches[0].pageY - touches[1].pageY,
      );
      pinchStartZoomRef.current = viewerZoomRef.current;
      pendingZoomRef.current = viewerZoomRef.current;
    } else if (touches && touches.length === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        lastTapRef.current = 0;
        const target = viewerZoomRef.current > 1.25 ? 1 : 2.2;
        Animated.spring(livePinchScale, {
          toValue: target / viewerZoomRef.current,
          useNativeDriver: true,
          speed: 24,
          bounciness: 0,
        }).start(() => updateViewerZoom(target));
      } else {
        lastTapRef.current = now;
      }
    }
  };

  const handlePdfTouchMove = (evt: any) => {
    const touches = evt.nativeEvent.touches;
    if (touches && touches.length >= 2) {
      const dist = Math.hypot(
        touches[0].pageX - touches[1].pageX,
        touches[0].pageY - touches[1].pageY,
      );
      if (pinchStartDistRef.current == null || pinchStartDistRef.current < 10) {
        setIsPinching(true);
        pinchStartDistRef.current = dist;
        pinchStartZoomRef.current = viewerZoomRef.current;
        return;
      }
      const ratio = dist / pinchStartDistRef.current;
      const targetZoom = Math.max(1, Math.min(3, pinchStartZoomRef.current * ratio));
      pendingZoomRef.current = targetZoom;
      // 60-120 FPS GPU transform: ZERO React setState / FlatList relayout during pinch!
      livePinchScale.setValue(targetZoom / viewerZoomRef.current);
    }
  };

  const handlePdfTouchEnd = (evt: any) => {
    const touches = evt.nativeEvent.touches;
    if (!touches || touches.length < 2) {
      if (pinchStartDistRef.current !== null) {
        updateViewerZoom(pendingZoomRef.current);
      }
      setIsPinching(false);
      pinchStartDistRef.current = null;
    }
  };

  const formatKB = (bytes: number) =>
    bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;

  // Load persistent PDF history on mount
  useEffect(() => {
    AsyncStorage.getItem(PDF_HISTORY_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setPdfHistory(parsed);
        }
      })
      .catch(() => {});
  }, []);

  const persistHistory = useCallback((next: PdfHistoryItem[]) => {
    setPdfHistory(next);
    AsyncStorage.setItem(PDF_HISTORY_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  // Automatically record every newly generated PDF into persistent history
  useEffect(() => {
    if (!outputFile || outputFile === lastRecordedUriRef.current) return;
    lastRecordedUriRef.current = outputFile;
    const rawName = outputFile.split("/").pop() || `documento_${Date.now()}.pdf`;
    setPdfHistory((prev) => {
      if (prev.some((x) => x.uri === outputFile)) return prev;
      const item: PdfHistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: rawName,
        uri: outputFile,
        meta: outputMeta || undefined,
        createdAt: Date.now(),
      };
      const next = [item, ...prev].slice(0, 20);
      AsyncStorage.setItem(PDF_HISTORY_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, [outputFile, outputMeta]);

  // Save PDF directly to Downloads/PDF 4All (native MediaStore.Downloads on Android 10+, SAF fallback on <10)
  const savePdfToDevice = async (uri: string, fileName: string) => {
    try {
      const cleanName = fileName.toLowerCase().endsWith(".pdf")
        ? fileName
        : `${fileName}.pdf`;

      if (Platform.OS === "android") {
        const nativeRenderer = NativeModules.PdfRenderer4All;
        if (nativeRenderer?.savePdfToDownloads) {
          try {
            const saved = await nativeRenderer.savePdfToDownloads(uri, cleanName);
            Alert.alert(
              t("zip_success", "¡Éxito!"),
              t(
                "zip_saved_device_ok",
                `Archivo guardado en Downloads/PDF 4All (${saved?.displayName || cleanName}).`,
                { name: `Downloads/PDF 4All/${saved?.displayName || cleanName}` },
              ),
            );
            return;
          } catch (nativeErr: any) {
            if (String(nativeErr?.code || "") !== "ERR_USE_SAF") {
              throw nativeErr;
            }
          }
        }

        const perm =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
        if (!perm.granted) return;

        const base64 = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const destUri =
          await FileSystem.StorageAccessFramework.createFileAsync(
            perm.directoryUri,
            cleanName,
            "application/pdf",
          );
        await FileSystem.writeAsStringAsync(destUri, base64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        Alert.alert(
          t("zip_success", "¡Éxito!"),
          t(
            "zip_saved_device_ok",
            `Archivo guardado en la carpeta elegida de tu teléfono (${cleanName}).`,
            { name: cleanName },
          ),
        );
      } else if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      }
    } catch {
      Alert.alert(
        t("zip_err_save_title", "No se pudo guardar en carpeta"),
        t(
          "zip_err_save_desc",
          "Intenta elegir la carpeta Descargas o Documentos, o usa Compartir.",
        ),
      );
    }
  };

  // Rename a generated PDF both on disk and in history
  const confirmRenamePdf = async () => {
    if (!renameTarget) return;
    const cleaned = renameInput
      .trim()
      .replace(/[\\/:*?"<>|]/g, "_")
      .replace(/\.pdf$/i, "");
    if (!cleaned) return;
    const finalName = `${cleaned}.pdf`;

    try {
      const dir = renameTarget.uri.slice(0, renameTarget.uri.lastIndexOf("/") + 1);
      const newUri = `${dir}${finalName}`;
      if (newUri !== renameTarget.uri) {
        const exists = await FileSystem.getInfoAsync(newUri);
        const safeUri = exists.exists
          ? `${dir}${cleaned}_${Date.now().toString().slice(-4)}.pdf`
          : newUri;
        await FileSystem.moveAsync({ from: renameTarget.uri, to: safeUri });
        const finalFileName = safeUri.split("/").pop() || finalName;
        if (outputFile === renameTarget.uri) {
          lastRecordedUriRef.current = safeUri;
          setOutputFile(safeUri);
        }
        persistHistory(
          pdfHistory.map((it) =>
            it.id === renameTarget.id
              ? { ...it, name: finalFileName, uri: safeUri }
              : it,
          ),
        );
      }
      setRenameTarget(null);
      setRenameInput("");
    } catch {
      Alert.alert(
        t("error", "Error"),
        t("pdf_err_rename", "No se pudo renombrar el archivo."),
      );
    }
  };

  const deleteHistoryItem = async (item: PdfHistoryItem) => {
    try {
      await FileSystem.deleteAsync(item.uri, { idempotent: true });
    } catch {}
    if (outputFile === item.uri) {
      setOutputFile(null);
      setOutputMeta(null);
    }
    persistHistory(pdfHistory.filter((x) => x.id !== item.id));
  };

  // Ensure opened PDFs (content:// or cacheDirectory) are copied to persistent documentDirectory
  const ensurePersistentPdfUri = useCallback(async (uri: string, title: string): Promise<string> => {
    const docDir = FileSystem.documentDirectory;
    if (!docDir || uri.startsWith(docDir)) return uri;
    try {
      const histDir = `${docDir}pdf_history/`;
      await FileSystem.makeDirectoryAsync(histDir, { intermediates: true });
      const safeName = title
        .replace(/[\\/:*?"<>|\s]+/g, "_")
        .replace(/\.pdf$/i, "")
        .slice(0, 48) || "documento";
      const destUri = `${histDir}${Date.now()}_${safeName}.pdf`;
      await FileSystem.copyAsync({ from: uri, to: destUri });
      const info = await FileSystem.getInfoAsync(destUri);
      if (info.exists) return destUri;
    } catch {
      // Fallback to original URI if copy fails
    }
    return uri;
  }, []);

  // 1. READ PDF IN-APP (Android native PdfRenderer + Apache PDFBox decryption for protected PDFs)
  const openPdfInApp = useCallback(async (uri: string, title: string, password = "") => {
    setIsProcessing(true);
    try {
      // If it's a local file:// path, verify it still exists before rendering
      if (uri.startsWith("file://")) {
        const info = await FileSystem.getInfoAsync(uri);
        if (!info.exists) {
          setPdfHistory((prev) => {
            const next = prev.filter((x) => x.uri !== uri);
            AsyncStorage.setItem(PDF_HISTORY_KEY, JSON.stringify(next)).catch(() => {});
            return next;
          });
          Alert.alert(
            t("pdf_err_open_title", "No se pudo abrir el PDF"),
            t("pdf_err_open_desc", "El archivo ya no está disponible en el dispositivo y se retiró del historial."),
          );
          return;
        }
      }

      const persistentUri = await ensurePersistentPdfUri(uri, title);
      const nativeRenderer = NativeModules.PdfRenderer4All;
      if (Platform.OS === "android" && (nativeRenderer?.renderPdfPagesWithPassword || nativeRenderer?.renderPdfPages)) {
        const res = nativeRenderer.renderPdfPagesWithPassword
          ? await nativeRenderer.renderPdfPagesWithPassword(persistentUri, 40, password)
          : await nativeRenderer.renderPdfPages(persistentUri, 40);

        if (res?.pages && res.pages.length > 0) {
          setPwdModalMode(null);
          setPwdInput("");
          setPwdError(null);
          setViewerTitle(title);
          setViewerUri(persistentUri);
          setViewerPages(res.pages);
          setViewerTotalPages(res.pageCount || res.pages.length);
          setViewerWasEncrypted(Boolean(res.wasEncrypted));
          setViewerPassword(res.wasEncrypted ? password : "");
          updateViewerZoom(1);
          setViewerVisible(true);
          // Also record opened PDF in persistent history (max 20)
          setPdfHistory((prev) => {
            const filtered = prev.filter((x) => x.uri !== persistentUri && x.uri !== uri);
            const item: PdfHistoryItem = {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: title,
              uri: persistentUri,
              meta: `${res.pageCount || res.pages.length} ${t("pdf_pages_label", "páginas")}`,
              protected: Boolean(res.wasEncrypted),
              createdAt: Date.now(),
            };
            const combined = [item, ...filtered];
            const next = combined.slice(0, 20);
            const evicted = combined.slice(20);
            evicted.forEach((ev) => {
              if (ev.uri.includes("/pdf_history/")) {
                FileSystem.deleteAsync(ev.uri, { idempotent: true }).catch(() => {});
              }
            });
            AsyncStorage.setItem(PDF_HISTORY_KEY, JSON.stringify(next)).catch(() => {});
            return next;
          });
          return;
        }
      }
      if (Platform.OS === "android") {
        const contentUri = await FileSystem.getContentUriAsync(persistentUri);
        await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
          data: contentUri,
          flags: 1,
          type: "application/pdf",
        });
      } else {
        await Sharing.shareAsync(persistentUri);
      }
    } catch (err: any) {
      const code = String(err?.code || "");
      const msg = String(err?.message || "").toLowerCase();
      if (
        code === "ERR_PASSWORD_REQUIRED" ||
        msg.includes("password required") ||
        msg.includes("securityexception")
      ) {
        setPwdTargetUri(uri);
        setPwdTargetTitle(title);
        setPwdInput("");
        setPwdVisible(false);
        setPwdError(null);
        setPwdModalMode("view");
        return;
      }
      if (code === "ERR_WRONG_PASSWORD") {
        setPwdTargetUri(uri);
        setPwdTargetTitle(title);
        setPwdError(t("pdf_pwd_wrong", "Contraseña incorrecta. Intenta de nuevo."));
        setPwdModalMode("view");
        return;
      }
      // Remove stale content:// URI whose temporary Android grant expired
      if (uri.startsWith("content://")) {
        setPdfHistory((prev) => {
          const next = prev.filter((x) => x.uri !== uri);
          AsyncStorage.setItem(PDF_HISTORY_KEY, JSON.stringify(next)).catch(() => {});
          return next;
        });
      }
      Alert.alert(
        t("pdf_err_open_title", "No se pudo abrir el PDF"),
        t("pdf_err_open_desc", "El archivo podría estar dañado, protegido o haber sido movido."),
      );
    } finally {
      setIsProcessing(false);
    }
  }, [ensurePersistentPdfUri, t]);

  // 1B. UNLOCK PDF (Remove known password cleanly preserving 100% vector quality)
  const handleStartUnlockPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      setPwdTargetUri(asset.uri);
      setPwdTargetTitle(asset.name || "Documento.pdf");
      setPwdInput("");
      setPwdVisible(false);
      setPwdError(null);
      setPwdModalMode("unlock");
    } catch {
      Alert.alert(
        t("error", "Error"),
        t("pdf_err_open_desc", "No se pudo seleccionar el archivo PDF."),
      );
    }
  };

  const runUnlockPdf = async (uri: string, password: string, title: string) => {
    const nativeRenderer = NativeModules.PdfRenderer4All;
    if (Platform.OS !== "android" || !nativeRenderer?.unlockPdf) {
      Alert.alert(t("error", "Error"), t("pdf_unlock_err", "No se pudo quitar la contraseña."));
      return;
    }
    setIsProcessing(true);
    try {
      const res = await nativeRenderer.unlockPdf(uri, password, title);
      if (res?.outputUri) {
        setPwdModalMode(null);
        setPwdInput("");
        setPwdError(null);
        setViewerVisible(false);
        setViewerPassword("");
        setViewerWasEncrypted(false);
        setOutputFile(res.outputUri);
        const sizeLabel = res.fileSizeBytes ? ` • ${formatKB(res.fileSizeBytes)}` : "";
        setOutputMeta(
          `${res.pageCount || 1} ${t("pdf_pages_label", "páginas")}${sizeLabel} • ${t("pdf_unlocked_badge", "Sin contraseña")}`,
        );
        Alert.alert(
          t("pdf_unlock_success_title", "PDF desbloqueado"),
          t("pdf_unlock_success_desc", "Se creó una copia sin contraseña lista para guardar o compartir."),
        );
      }
    } catch (err: any) {
      const code = String(err?.code || "");
      if (code === "ERR_WRONG_PASSWORD") {
        setPwdError(t("pdf_pwd_wrong", "Contraseña incorrecta. Intenta de nuevo."));
      } else {
        Alert.alert(t("error", "Error"), t("pdf_unlock_err", "No se pudo quitar la contraseña."));
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmitPasswordModal = async () => {
    if (!pwdTargetUri) return;
    if (!pwdInput.trim()) {
      setPwdError(t("pdf_pwd_empty", "Ingresa la contraseña del documento."));
      return;
    }
    setPwdError(null);
    if (pwdModalMode === "view") {
      await openPdfInApp(pwdTargetUri, pwdTargetTitle, pwdInput);
    } else if (pwdModalMode === "unlock") {
      await runUnlockPdf(pwdTargetUri, pwdInput, pwdTargetTitle);
    } else if (pwdModalMode === "export_images") {
      await runExportPdfToImages(pwdTargetUri, pwdTargetTitle, pwdInput);
    }
  };

  // v1.2.0 — 10. PROTECT PDF (AES-256 via Apache PDFBox)
  const handleStartProtectPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      setProtectTarget({ uri: asset.uri, name: asset.name || "Documento.pdf" });
      setProtectPwd("");
      setProtectConfirm("");
      setProtectShowPwd(false);
      setProtectError(null);
    } catch {
      Alert.alert(t("error", "Error"), t("pdf_err_open_desc", "No se pudo abrir el PDF."));
    }
  };

  const executeProtectPdf = async () => {
    if (!protectTarget) return;
    if (protectPwd.trim().length < 3) {
      setProtectError(t("pdf_protect_short", "Usa al menos 3 caracteres."));
      return;
    }
    if (protectPwd !== protectConfirm) {
      setProtectError(t("pdf_protect_mismatch", "Las contraseñas no coinciden."));
      return;
    }
    const nativeRenderer = NativeModules.PdfRenderer4All;
    if (Platform.OS !== "android" || !nativeRenderer?.protectPdf) {
      Alert.alert(t("error", "Error"), t("pdf_protect_err", "No se pudo proteger el PDF."));
      return;
    }
    setIsProcessing(true);
    try {
      const res = await nativeRenderer.protectPdf(
        protectTarget.uri,
        protectPwd,
        protectTarget.name,
      );
      if (res?.outputUri) {
        setProtectTarget(null);
        setProtectPwd("");
        setProtectConfirm("");
        setProtectError(null);
        setOutputFile(res.outputUri);
        const sizeLabel = res.fileSizeBytes ? ` • ${formatKB(res.fileSizeBytes)}` : "";
        setOutputMeta(
          `${res.pageCount || 1} ${t("pdf_pages_label", "páginas")}${sizeLabel} • AES-256`,
        );
        // Mark as protected in history immediately
        const rawName = res.outputUri.split("/").pop() || `protegido_${Date.now()}.pdf`;
        lastRecordedUriRef.current = res.outputUri;
        persistHistory(
          [
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: rawName,
              uri: res.outputUri,
              meta: `${res.pageCount || 1} ${t("pdf_pages_label", "páginas")}${sizeLabel}`,
              protected: true,
              createdAt: Date.now(),
            },
            ...pdfHistory.filter((x) => x.uri !== res.outputUri),
          ].slice(0, 20),
        );
        Alert.alert(
          t("pdf_protect_ok_title", "PDF protegido"),
          t("pdf_protect_ok_desc", "Archivo cifrado con AES-256 listo para guardar o compartir."),
        );
      }
    } catch (err: any) {
      const code = String(err?.code || "");
      if (code === "ERR_ALREADY_ENCRYPTED") {
        setProtectError(t("pdf_already_protected", "Este PDF ya tiene contraseña."));
      } else {
        Alert.alert(t("error", "Error"), t("pdf_protect_err", "No se pudo proteger el PDF."));
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // v1.2.0 — 11. IMAGES (JPG/PNG) TO PDF
  const handleStartImagesToPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/jpeg", "image/png"],
        multiple: true,
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets || result.assets.length === 0) return;
      setImagesToPdfList(
        result.assets.map((a, idx) => ({
          uri: a.uri,
          name: a.name || `imagen_${idx + 1}.jpg`,
          mime: a.mimeType,
        })),
      );
      setShowImagesModal(true);
    } catch {
      Alert.alert(t("error", "Error"), t("pdf_err_open_desc", "No se pudieron cargar las imágenes."));
    }
  };

  const executeImagesToPdf = async () => {
    if (imagesToPdfList.length === 0) return;
    setShowImagesModal(false);
    setIsProcessing(true);
    setOutputMeta(null);
    try {
      const pdfDoc = await PDFDocument.create();
      let embeddedCount = 0;
      for (const imgItem of imagesToPdfList) {
        const b64 = await FileSystem.readAsStringAsync(imgItem.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const isPng =
          (imgItem.mime || "").toLowerCase().includes("png") ||
          imgItem.name.toLowerCase().endsWith(".png");
        const embedded = isPng
          ? await pdfDoc.embedPng(b64)
          : await pdfDoc.embedJpg(b64);
        const dims = embedded.scale(1);
        // Fit cleanly onto A4 (595 x 842) keeping aspect ratio
        const isLandscape = dims.width > dims.height;
        const pageW = isLandscape ? 842 : 595;
        const pageH = isLandscape ? 595 : 842;
        const margin = 24;
        const scale = Math.min(
          (pageW - margin * 2) / Math.max(1, dims.width),
          (pageH - margin * 2) / Math.max(1, dims.height),
        );
        const drawW = dims.width * scale;
        const drawH = dims.height * scale;
        const page = pdfDoc.addPage([pageW, pageH]);
        page.drawImage(embedded, {
          x: (pageW - drawW) / 2,
          y: (pageH - drawH) / 2,
          width: drawW,
          height: drawH,
        });
        embeddedCount++;
      }
      const outBase64 = await pdfDoc.saveAsBase64({ useObjectStreams: true });
      const targetPath = `${FileSystem.documentDirectory}fotos_${Date.now()}.pdf`;
      await FileSystem.writeAsStringAsync(targetPath, outBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      setOutputFile(targetPath);
      setOutputMeta(`${embeddedCount} ${t("pdf_pages_label", "páginas")}`);
      setImagesToPdfList([]);
      Alert.alert(t("pdf_done", "¡Listo!"), t("pdf_img2pdf_done", "PDF creado desde tus imágenes."));
    } catch {
      Alert.alert(t("error", "Error"), t("pdf_img2pdf_err", "No se pudieron convertir las imágenes a PDF."));
    } finally {
      setIsProcessing(false);
    }
  };

  // v1.2.0 — 12. PDF TO IMAGES (JPG HD -> Pictures/PDF 4All)
  const runExportPdfToImages = async (uri: string, title: string, password = "") => {
    const nativeRenderer = NativeModules.PdfRenderer4All;
    if (Platform.OS !== "android" || !nativeRenderer?.exportPdfToImages) {
      Alert.alert(t("error", "Error"), t("pdf_pdf2img_err", "No se pudieron exportar las imágenes."));
      return;
    }
    setIsProcessing(true);
    try {
      const res = await nativeRenderer.exportPdfToImages(uri, password, title);
      setPwdModalMode(null);
      setPwdInput("");
      setPwdError(null);
      Alert.alert(
        t("pdf_pdf2img_ok_title", "Imágenes guardadas"),
        t("pdf_pdf2img_ok_desc", "Se guardaron {{count}} páginas JPG en Pictures/PDF 4All.", {
          count: res?.savedCount || 0,
        }),
      );
    } catch (err: any) {
      const code = String(err?.code || "");
      if (code === "ERR_PASSWORD_REQUIRED") {
        setPwdTargetUri(uri);
        setPwdTargetTitle(title);
        setPwdInput("");
        setPwdVisible(false);
        setPwdError(null);
        setPwdModalMode("export_images");
        return;
      }
      if (code === "ERR_WRONG_PASSWORD") {
        setPwdTargetUri(uri);
        setPwdTargetTitle(title);
        setPwdError(t("pdf_pwd_wrong", "Contraseña incorrecta. Intenta de nuevo."));
        setPwdModalMode("export_images");
        return;
      }
      Alert.alert(t("error", "Error"), t("pdf_pdf2img_err", "No se pudieron exportar las imágenes."));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartPdfToImages = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      await runExportPdfToImages(asset.uri, asset.name || "Documento.pdf", "");
    } catch {
      Alert.alert(t("error", "Error"), t("pdf_pdf2img_err", "No se pudieron exportar las imágenes."));
    }
  };

  // v1.2.0 — 13. SIGN PDF (Hand-drawn 300 DPI signature via Apache PDFBox)
  const handleStartSignPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      setIsProcessing(true);
      let count = 1;
      try {
        const b64 = await FileSystem.readAsStringAsync(asset.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const doc = await PDFDocument.load(b64);
        count = doc.getPageCount();
      } catch {
        Alert.alert(
          t("pdf_err_open_title", "No se pudo abrir el PDF"),
          t("pdf_err_open_desc", "El archivo podría estar protegido con contraseña."),
        );
        return;
      } finally {
        setIsProcessing(false);
      }
      setSignTarget({ uri: asset.uri, name: asset.name || "Documento.pdf", pageCount: count });
    } catch {
      setIsProcessing(false);
    }
  };

  const executeSignPdf = async (payload: SignatureConfirmPayload) => {
    if (!signTarget) return;
    const nativeRenderer = NativeModules.PdfRenderer4All;
    if (Platform.OS !== "android" || !nativeRenderer?.signPdfWithStrokes) {
      Alert.alert(t("error", "Error"), t("pdf_sign_err", "No se pudo firmar el PDF."));
      return;
    }
    setIsProcessing(true);
    try {
      const res = await nativeRenderer.signPdfWithStrokes(
        signTarget.uri,
        payload.pageIndex,
        JSON.stringify(payload.strokes),
        payload.inkColor,
        payload.normX,
        payload.normY,
        payload.normWidth,
        signTarget.name,
      );
      if (res?.outputUri) {
        setSignTarget(null);
        setOutputFile(res.outputUri);
        const sizeLabel = res.fileSizeBytes ? ` • ${formatKB(res.fileSizeBytes)}` : "";
        setOutputMeta(
          `${res.pageCount || 1} ${t("pdf_pages_label", "páginas")}${sizeLabel}`,
        );
        Alert.alert(t("pdf_done", "¡Listo!"), t("pdf_sign_ok", "Firma estampada en tu PDF."));
      }
    } catch {
      Alert.alert(t("error", "Error"), t("pdf_sign_err", "No se pudo firmar el PDF."));
    } finally {
      setIsProcessing(false);
    }
  };

  // v1.2.0 — 14. NUMBER PAGES (1 / N vector Helvetica via pdf-lib)
  const handleStartNumberPages = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      setNumberTarget({ uri: asset.uri, name: asset.name || "Documento.pdf" });
    } catch {
      Alert.alert(t("error", "Error"), t("pdf_err_open_desc", "No se pudo abrir el PDF."));
    }
  };

  const executeNumberPages = async () => {
    if (!numberTarget) return;
    const target = numberTarget;
    setNumberTarget(null);
    setIsProcessing(true);
    setOutputMeta(null);
    try {
      const b64 = await FileSystem.readAsStringAsync(target.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const pdfDoc = await PDFDocument.load(b64);
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const pages = pdfDoc.getPages();
      const total = pages.length;

      pages.forEach((page, i) => {
        const { width } = page.getSize();
        const label =
          numberFormat === "simple"
            ? `${i + 1}`
            : numberFormat === "slash"
            ? `${i + 1} / ${total}`
            : `${t("pdf_page_short", "Pág.")} ${i + 1} / ${total}`;
        const fontSize = 11;
        const textWidth = font.widthOfTextAtSize(label, fontSize);
        const x =
          numberPos === "left"
            ? 32
            : numberPos === "center"
            ? (width - textWidth) / 2
            : Math.max(32, width - textWidth - 32);
        page.drawText(label, {
          x,
          y: 22,
          size: fontSize,
          font,
          color: rgb(0.28, 0.3, 0.34),
        });
      });

      const outBase64 = await pdfDoc.saveAsBase64({ useObjectStreams: true });
      const targetPath = `${FileSystem.documentDirectory}numerado_${Date.now()}.pdf`;
      await FileSystem.writeAsStringAsync(targetPath, outBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      setOutputFile(targetPath);
      setOutputMeta(`${total} ${t("pdf_pages_label", "páginas")}`);
      Alert.alert(t("pdf_done", "¡Listo!"), t("pdf_number_ok", "Páginas numeradas correctamente."));
    } catch {
      Alert.alert(t("error", "Error"), t("pdf_number_err", "No se pudieron numerar las páginas."));
    } finally {
      setIsProcessing(false);
    }
  };

  // Auto-open incoming PDF when user taps a .pdf in WhatsApp/Files and chooses "PDF 4All"
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const checkIncomingPdf = async () => {
      try {
        const intent = await NativeModules.PdfRenderer4All?.getInitialPdfIntent?.();
        if (intent?.uri) {
          await openPdfInApp(intent.uri, intent.name || "Documento.pdf");
        }
      } catch {
        // Ignore if no incoming intent
      }
    };
    checkIncomingPdf();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") checkIncomingPdf();
    });
    return () => sub.remove();
  }, [openPdfInApp]);

  const handleReadPDF = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled || result.assets.length === 0) return;
      const asset = result.assets[0];
      await openPdfInApp(asset.uri, asset.name || "Documento.pdf");
    } catch {
      Alert.alert(
        t("pdf_err_open_title", "No se pudo abrir el PDF"),
        t(
          "pdf_err_open_desc",
          "El archivo podría estar dañado o protegido con contraseña. Prueba con otro documento.",
        ),
      );
    }
  };

  // 2. SCAN OR IMPORT IMAGES TO PDF
  const createPdfFromImageUris = async (uris: string[]) => {
    setIsProcessing(true);
    setOutputMeta(null);
    try {
      const pdfDoc = await PDFDocument.create();

      for (const imagePath of uris) {
        const imageBase64 = await FileSystem.readAsStringAsync(imagePath, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const isPng = imagePath.toLowerCase().endsWith(".png");
        let image;
        try {
          image = isPng
            ? await pdfDoc.embedPng(imageBase64)
            : await pdfDoc.embedJpg(imageBase64);
        } catch {
          try {
            image = await pdfDoc.embedJpg(imageBase64);
          } catch {
            image = await pdfDoc.embedPng(imageBase64);
          }
        }

        const page = pdfDoc.addPage([image.width, image.height]);
        page.drawImage(image, {
          x: 0,
          y: 0,
          width: image.width,
          height: image.height,
        });
      }

      const pdfBase64 = await pdfDoc.saveAsBase64();
      const targetPath = `${FileSystem.documentDirectory}scanned_${Date.now()}.pdf`;
      await FileSystem.writeAsStringAsync(targetPath, pdfBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      setOutputFile(targetPath);
      Alert.alert(t("pdf_done", "¡Listo! PDF generado."));
    } catch {
      Alert.alert(
        t("pdf_err_create_title", "No se pudo crear el PDF"),
        t(
          "pdf_err_create_desc",
          "Usa imágenes JPG o PNG válidas y verifica el espacio disponible en tu dispositivo.",
        ),
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleScanWithCamera = async () => {
    try {
      setIsProcessing(true);
      const { scannedImages } = await DocumentScanner.scanDocument({
        croppedImageQuality: 90,
      });

      if (scannedImages && scannedImages.length > 0) {
        await createPdfFromImageUris(scannedImages);
      }
    } catch (e: any) {
      if (e?.message && e.message.includes("Native module cannot be null")) {
        Alert.alert(
          t("pdf_camera", "Escáner nativo"),
          t(
            "pdf_error_expo",
            "El escáner de cámara requiere el APK nativo. Puedes usar 'Galería / Archivos' directamente.",
          ),
        );
      } else {
        Alert.alert(
          t("pdf_err_scan_title", "No se completó el escaneo"),
          t(
            "pdf_err_scan_desc",
            "Revisa el permiso de cámara o importa las fotos desde tu galería.",
          ),
        );
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePickImagesFromGallery = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/jpeg", "image/png"],
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (result.canceled || result.assets.length === 0) return;
      await createPdfFromImageUris(result.assets.map((a) => a.uri));
    } catch {
      Alert.alert(
        t("pdf_err_gallery_title", "No se pudieron importar las fotos"),
        t(
          "pdf_err_gallery_desc",
          "Selecciona imágenes JPG o PNG desde tu dispositivo e intenta de nuevo.",
        ),
      );
    }
  };

  const handleScanToPDF = () => {
    Alert.alert(
      t("pdf_choose_source", "Seleccionar Origen"),
      t("pdf_choose_source_desc", "¿Cómo deseas añadir las páginas?"),
      [
        {
          text: t("pdf_camera", "Escanear Cámara"),
          onPress: handleScanWithCamera,
        },
        {
          text: t("pdf_gallery", "Galería / Archivos"),
          onPress: handlePickImagesFromGallery,
        },
        { text: t("cancel", "Cancelar"), style: "cancel" },
      ],
    );
  };

  // 3. MERGE PDFs
  const handleMergePDFs = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;
      if (result.assets.length < 2) {
        Alert.alert(
          t("pdf_merge", "Unir PDFs"),
          t(
            "pdf_merge_min_two",
            "Selecciona al menos 2 archivos PDF para combinarlos en uno solo.",
          ),
        );
        return;
      }

      setIsProcessing(true);
      setOutputMeta(null);
      const mergedPdf = await PDFDocument.create();

      for (const asset of result.assets) {
        const fileBase64 = await FileSystem.readAsStringAsync(asset.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const pdf = await PDFDocument.load(fileBase64);
        const copiedPages = await mergedPdf.copyPages(
          pdf,
          pdf.getPageIndices(),
        );
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedBase64 = await mergedPdf.saveAsBase64();
      const targetPath = `${FileSystem.documentDirectory}merged_${Date.now()}.pdf`;
      await FileSystem.writeAsStringAsync(targetPath, mergedBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      setOutputFile(targetPath);
      Alert.alert(t("pdf_done", "¡Listo! Documentos unidos."));
    } catch {
      Alert.alert(
        t("pdf_err_merge_title", "No se pudieron unir los PDFs"),
        t(
          "pdf_err_merge_desc",
          "Asegúrate de que ninguno de los archivos esté protegido con contraseña o dañado.",
        ),
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // 4. SPLIT PDF
  const handleStartSplit = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled || result.assets.length === 0) return;

      setSplitSourceUri(result.assets[0].uri);
      setSplitPages("");
      setShowSplitModal(true);
    } catch {
      // Cancelled
    }
  };

  const executeSplit = async () => {
    if (!splitSourceUri || !splitPages) return;
    setShowSplitModal(false);
    setIsProcessing(true);
    setOutputMeta(null);

    try {
      const fileBase64 = await FileSystem.readAsStringAsync(splitSourceUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const sourcePdf = await PDFDocument.load(fileBase64);
      const newPdf = await PDFDocument.create();

      const totalPages = sourcePdf.getPageCount();
      const pagesToExtract = new Set<number>();

      const parts = splitPages.replace(/\s/g, "").split(",");
      for (const part of parts) {
        if (part.includes("-")) {
          const [startStr, endStr] = part.split("-");
          const start = parseInt(startStr, 10);
          const end = parseInt(endStr, 10);
          if (
            !isNaN(start) &&
            !isNaN(end) &&
            start > 0 &&
            end <= totalPages &&
            start <= end
          ) {
            for (let i = start; i <= end; i++) pagesToExtract.add(i - 1);
          }
        } else {
          const pageNum = parseInt(part, 10);
          if (!isNaN(pageNum) && pageNum > 0 && pageNum <= totalPages) {
            pagesToExtract.add(pageNum - 1);
          }
        }
      }

      if (pagesToExtract.size === 0) {
        Alert.alert(
          t("pdf_err_range_title", "Rango fuera de límites"),
          t(
            "pdf_err_range_desc",
            `Este documento tiene ${totalPages} páginas. Usa un formato como "1, 3, 5-7".`,
            { total: totalPages },
          ),
        );
        setIsProcessing(false);
        return;
      }

      const indices = Array.from(pagesToExtract).sort((a, b) => a - b);
      const copiedPages = await newPdf.copyPages(sourcePdf, indices);
      copiedPages.forEach((page) => newPdf.addPage(page));

      const splitBase64 = await newPdf.saveAsBase64();
      const targetPath = `${FileSystem.documentDirectory}extracted_${Date.now()}.pdf`;
      await FileSystem.writeAsStringAsync(targetPath, splitBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      setOutputFile(targetPath);
      Alert.alert(t("pdf_done", "¡Listo! Páginas extraídas."));
    } catch {
      Alert.alert(
        t("pdf_err_split_title", "No se pudieron extraer las páginas"),
        t(
          "pdf_err_split_desc",
          "Verifica que el PDF no esté cifrado con contraseña e intenta de nuevo.",
        ),
      );
    } finally {
      setIsProcessing(false);
      setSplitSourceUri(null);
    }
  };

  // 5. ROTATE PAGES (90° Clockwise)
  const handleRotatePDF = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled || result.assets.length === 0) return;
      setIsProcessing(true);
      setOutputMeta(null);

      const fileBase64 = await FileSystem.readAsStringAsync(
        result.assets[0].uri,
        { encoding: FileSystem.EncodingType.Base64 },
      );
      const pdf = await PDFDocument.load(fileBase64);

      pdf.getPages().forEach((page) => {
        const currentRotation = page.getRotation().angle;
        page.setRotation(degrees((currentRotation + 90) % 360));
      });

      const rotatedBase64 = await pdf.saveAsBase64();
      const targetPath = `${FileSystem.documentDirectory}rotated_${Date.now()}.pdf`;
      await FileSystem.writeAsStringAsync(targetPath, rotatedBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      setOutputFile(targetPath);
      Alert.alert(t("pdf_done", "¡Listo! Páginas giradas 90°."));
    } catch {
      Alert.alert(
        t("pdf_err_rotate_title", "No se pudo girar el documento"),
        t(
          "pdf_err_rotate_desc",
          "El PDF puede estar protegido contra edición o dañado.",
        ),
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // 6. WATERMARK TEXT
  const handleStartWatermark = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled || result.assets.length === 0) return;
      setWatermarkSourceUri(result.assets[0].uri);
      setShowWatermarkModal(true);
    } catch {
      // Cancelled
    }
  };

  const executeWatermark = async () => {
    if (!watermarkSourceUri || !watermarkText.trim()) return;
    setShowWatermarkModal(false);
    setIsProcessing(true);
    setOutputMeta(null);

    try {
      const fileBase64 = await FileSystem.readAsStringAsync(
        watermarkSourceUri,
        { encoding: FileSystem.EncodingType.Base64 },
      );
      const pdf = await PDFDocument.load(fileBase64);
      const helveticaFont = await pdf.embedFont(StandardFonts.HelveticaBold);

      let cleanText = watermarkText
        .trim()
        .normalize("NFKD")
        .replace(/[^\x20-\x7E\xA0-\xFF]/g, "");
      if (!cleanText) cleanText = "CONFIDENCIAL";

      pdf.getPages().forEach((page) => {
        const { width, height } = page.getSize();
        const fontSize = 42;
        let textWidth = 200;
        try {
          textWidth = helveticaFont.widthOfTextAtSize(cleanText, fontSize);
        } catch {
          cleanText = "CONFIDENCIAL";
          textWidth = helveticaFont.widthOfTextAtSize(cleanText, fontSize);
        }

        page.drawText(cleanText, {
          x: Math.max(10, (width - textWidth) / 2),
          y: height / 2,
          size: fontSize,
          font: helveticaFont,
          color: rgb(0.8, 0.1, 0.1),
          opacity: 0.22,
          rotate: degrees(45),
        });
      });

      const stampedBase64 = await pdf.saveAsBase64();
      const targetPath = `${FileSystem.documentDirectory}watermarked_${Date.now()}.pdf`;
      await FileSystem.writeAsStringAsync(targetPath, stampedBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      setOutputFile(targetPath);
      Alert.alert(t("pdf_done", "¡Listo! Marca de agua aplicada."));
    } catch {
      Alert.alert(
        t("pdf_err_watermark_title", "No se pudo aplicar la marca de agua"),
        t(
          "pdf_err_watermark_desc",
          "Verifica que el PDF no esté cifrado e intenta con texto estándar.",
        ),
      );
    } finally {
      setIsProcessing(false);
      setWatermarkSourceUri(null);
    }
  };

  // 7. ORGANIZE (REORDER / DELETE PAGES — Lightweight, zero RAM thumbnails)
  const handleStartOrganize = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });
      if (result.canceled || result.assets.length === 0) return;

      setIsProcessing(true);
      const uri = result.assets[0].uri;
      const fileBase64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const pdf = await PDFDocument.load(fileBase64);
      const count = pdf.getPageCount();
      setOrganizeSourceUri(uri);
      setOrganizePages(Array.from({ length: count }, (_, i) => i));
      setShowOrganizeModal(true);
    } catch {
      Alert.alert(
        t("pdf_err_open_title", "No se pudo abrir el PDF"),
        t(
          "pdf_err_open_desc",
          "El archivo podría estar dañado o protegido con contraseña.",
        ),
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const moveOrganizePage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= organizePages.length) return;
    const copy = [...organizePages];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setOrganizePages(copy);
  };

  const removeOrganizePage = (idx: number) => {
    if (organizePages.length <= 1) return;
    setOrganizePages(organizePages.filter((_, i) => i !== idx));
  };

  const executeOrganize = async () => {
    if (!organizeSourceUri || organizePages.length === 0) return;
    setShowOrganizeModal(false);
    setIsProcessing(true);
    setOutputMeta(null);

    try {
      const fileBase64 = await FileSystem.readAsStringAsync(organizeSourceUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const sourcePdf = await PDFDocument.load(fileBase64);
      const newPdf = await PDFDocument.create();
      const copied = await newPdf.copyPages(sourcePdf, organizePages);
      copied.forEach((p) => newPdf.addPage(p));

      const outBase64 = await newPdf.saveAsBase64({ useObjectStreams: true });
      const targetPath = `${FileSystem.documentDirectory}organized_${Date.now()}.pdf`;
      await FileSystem.writeAsStringAsync(targetPath, outBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      setOutputFile(targetPath);
      setOutputMeta(
        t("pdf_organized_meta", `${organizePages.length} páginas guardadas`, {
          count: organizePages.length,
        }),
      );
      Alert.alert(t("pdf_done", "¡Listo! Páginas organizadas."));
    } catch {
      Alert.alert(
        t("pdf_err_organize_title", "No se pudo reorganizar el PDF"),
        t(
          "pdf_err_organize_desc",
          "Intenta nuevamente o verifica que el archivo no esté protegido.",
        ),
      );
    } finally {
      setIsProcessing(false);
      setOrganizeSourceUri(null);
    }
  };

  // 8. OPTIMIZE / LIGHTEN PDF (Zero extra deps, removes metadata & orphaned objects)
  const handleOptimizePDF = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });
      if (result.canceled || result.assets.length === 0) return;

      setIsProcessing(true);
      setOutputMeta(null);
      const srcUri = result.assets[0].uri;
      const srcInfo = await FileSystem.getInfoAsync(srcUri);
      const origSize = (srcInfo as any).size || 0;

      const fileBase64 = await FileSystem.readAsStringAsync(srcUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const srcPdf = await PDFDocument.load(fileBase64);
      const cleanPdf = await PDFDocument.create();
      const copied = await cleanPdf.copyPages(srcPdf, srcPdf.getPageIndices());
      copied.forEach((p) => cleanPdf.addPage(p));

      // Strip redundant metadata for privacy & size reduction
      cleanPdf.setTitle("");
      cleanPdf.setAuthor("");
      cleanPdf.setSubject("");
      cleanPdf.setProducer("PDF 4All");
      cleanPdf.setCreator("");

      const optBase64 = await cleanPdf.saveAsBase64({ useObjectStreams: true });
      const targetPath = `${FileSystem.documentDirectory}optimized_${Date.now()}.pdf`;
      await FileSystem.writeAsStringAsync(targetPath, optBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const outInfo = await FileSystem.getInfoAsync(targetPath);
      const newSize = (outInfo as any).size || 0;
      const savedPct =
        origSize > 0
          ? Math.max(0, Math.round(((origSize - newSize) / origSize) * 100))
          : 0;

      setOutputFile(targetPath);
      setOutputMeta(
        `${formatKB(origSize)} → ${formatKB(newSize)} (-${savedPct}%)`,
      );
      Alert.alert(t("pdf_done", "¡Listo! PDF optimizado."));
    } catch {
      Alert.alert(
        t("pdf_err_opt_title", "No se pudo optimizar el PDF"),
        t(
          "pdf_err_opt_desc",
          "El archivo podría estar cifrado o ya optimizado al máximo.",
        ),
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const shareFile = async () => {
    if (!outputFile) return;
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(outputFile);
    }
  };

  const tools = [
    {
      key: "read",
      label: t("pdf_read", "Leer PDF"),
      icon: <BookOpen color={accentHex} size={24} />,
      onPress: handleReadPDF,
    },
    {
      key: "scan",
      label: t("pdf_scan", "Fotos a PDF"),
      icon: <Scan color={accentHex} size={24} />,
      onPress: handleScanToPDF,
    },
    {
      key: "merge",
      label: t("pdf_merge", "Unir PDFs"),
      icon: <CopyPlus color={accentHex} size={24} />,
      onPress: handleMergePDFs,
    },
    {
      key: "split",
      label: t("pdf_split", "Extraer Páginas"),
      icon: <Scissors color={accentHex} size={24} />,
      onPress: handleStartSplit,
    },
    {
      key: "organize",
      label: t("pdf_organize", "Organizar Páginas"),
      icon: <ArrowUpDown color={accentHex} size={24} />,
      onPress: handleStartOrganize,
    },
    {
      key: "optimize",
      label: t("pdf_optimize", "Optimizar PDF"),
      icon: <Minimize2 color={accentHex} size={24} />,
      onPress: handleOptimizePDF,
    },
    {
      key: "rotate",
      label: t("pdf_rotate", "Girar (90°)"),
      icon: <RotateCw color={accentHex} size={24} />,
      onPress: handleRotatePDF,
    },
    {
      key: "watermark",
      label: t("pdf_watermark", "Marca de Agua"),
      icon: <Stamp color={accentHex} size={24} />,
      onPress: handleStartWatermark,
    },
    {
      key: "unlock",
      label: t("pdf_unlock", "Quitar Contraseña"),
      icon: <Unlock color={accentHex} size={24} />,
      onPress: handleStartUnlockPdf,
    },
    {
      key: "protect",
      label: t("pdf_protect", "Proteger PDF"),
      icon: <Lock color={accentHex} size={24} />,
      onPress: handleStartProtectPdf,
    },
    {
      key: "img2pdf",
      label: t("pdf_img2pdf", "Fotos a PDF"),
      icon: <Images color={accentHex} size={24} />,
      onPress: handleStartImagesToPdf,
    },
    {
      key: "pdf2img",
      label: t("pdf_pdf2img", "PDF a Imágenes"),
      icon: <ImageDown color={accentHex} size={24} />,
      onPress: handleStartPdfToImages,
    },
    {
      key: "sign",
      label: t("pdf_sign", "Firmar PDF"),
      icon: <PenTool color={accentHex} size={24} />,
      onPress: handleStartSignPdf,
    },
    {
      key: "number",
      label: t("pdf_number_pages", "Numerar Páginas"),
      icon: <Hash color={accentHex} size={24} />,
      onPress: handleStartNumberPages,
    },
  ];

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1 bg-white dark:bg-zinc-900"
    >
      <View className="flex-1 bg-zinc-50 dark:bg-zinc-950">
        {/* Header */}
        <View className="pt-3 pb-4 px-6 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 shadow-sm flex-row items-center justify-between">
          <View className="flex-row items-center">
            <BookOpen color={accentHex} size={24} style={{ marginRight: 8 }} />
            <Text className="text-2xl font-black text-zinc-900 dark:text-white">
              {t("pdf_title", "PDF 4All")}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setSettingsVisible(true)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t("settings", "Ajustes")}
            className="p-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full"
          >
            <Settings color={accentHex} size={20} />
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1 px-6 pt-6"
          keyboardShouldPersistTaps="handled"
        >
          {/* ACTION GRID (8 MASTER TOOLS) */}
          <View className="flex-row flex-wrap justify-between gap-y-3 mb-6">
            {tools.map((tool) => (
              <TouchableOpacity
                key={tool.key}
                onPress={tool.onPress}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel={tool.label}
                className="w-[48%] bg-white dark:bg-zinc-900 p-4 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm items-center"
              >
                <View className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/40 items-center justify-center mb-2 border border-blue-500/20">
                  {tool.icon}
                </View>
                <Text
                  className="font-bold text-zinc-800 dark:text-zinc-200 text-sm text-center"
                  numberOfLines={1}
                >
                  {tool.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Processing Indicator */}
          {isProcessing && (
            <View className="items-center py-6">
              <ActivityIndicator size="large" color={accentHex} />
              <Text className="text-zinc-500 mt-2 font-medium">
                {t("pdf_processing", "Procesando documento...")}
              </Text>
            </View>
          )}

          {/* Output PDF File Card */}
          {outputFile && !isProcessing && (
            <View className="bg-white dark:bg-zinc-900 p-5 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm mb-6">
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center flex-1 mr-2">
                  <FileCheck color="#10b981" size={22} style={{ marginRight: 8 }} />
                  <Text className="font-black text-zinc-900 dark:text-white text-base">
                    {t("pdf_output_ready", "Documento Generado")}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    const currentItem = pdfHistory.find((x) => x.uri === outputFile);
                    const fname = outputFile.split("/").pop() || "documento.pdf";
                    if (currentItem) {
                      setRenameTarget(currentItem);
                      setRenameInput(currentItem.name.replace(/\.pdf$/i, ""));
                    } else {
                      setRenameTarget({
                        id: "current",
                        name: fname,
                        uri: outputFile,
                        createdAt: Date.now(),
                      });
                      setRenameInput(fname.replace(/\.pdf$/i, ""));
                    }
                  }}
                  className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                >
                  <Pencil color={accentHex} size={16} />
                </TouchableOpacity>
              </View>

              <Text
                className="text-zinc-500 text-xs font-mono mb-1"
                numberOfLines={1}
              >
                {outputFile.split("/").pop()}
              </Text>

              {outputMeta && (
                <Text className="text-blue-600 dark:text-blue-400 text-xs font-bold mb-3">
                  {outputMeta}
                </Text>
              )}

              <View className="flex-row gap-2 mt-2">
                <TouchableOpacity
                  onPress={() =>
                    openPdfInApp(
                      outputFile,
                      outputFile.split("/").pop() || "Documento.pdf",
                    )
                  }
                  className="px-3.5 py-3 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex-row items-center justify-center border border-zinc-200 dark:border-zinc-700"
                >
                  <Eye color={accentHex} size={16} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() =>
                    savePdfToDevice(
                      outputFile,
                      outputFile.split("/").pop() || "documento.pdf",
                    )
                  }
                  className="flex-1 py-3 bg-blue-600 rounded-2xl flex-row items-center justify-center shadow-sm"
                >
                  <FolderDown color="#fff" size={16} style={{ marginRight: 6 }} />
                  <Text className="text-white font-bold text-xs">
                    {t("save", "Guardar")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={shareFile}
                  className="flex-1 py-3 bg-zinc-900 dark:bg-zinc-100 rounded-2xl flex-row items-center justify-center"
                >
                  <Share
                    color={isDark ? "#09090b" : "#ffffff"}
                    size={16}
                    style={{ marginRight: 6 }}
                  />
                  <Text className="text-white dark:text-zinc-950 font-bold text-xs">
                    {t("share", "Compartir")}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Persistent PDF History */}
          {pdfHistory.length > 0 && (
            <View className="mb-8">
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center">
                  <History color="#71717a" size={16} style={{ marginRight: 6 }} />
                  <Text className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    {t("history", "Historial")} ({pdfHistory.length})
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => persistHistory([])}
                >
                  <Text className="text-xs font-bold text-red-500">
                    {t("clear", "Limpiar")}
                  </Text>
                </TouchableOpacity>
              </View>

              {pdfHistory.map((item) => (
                <View
                  key={item.id}
                  className="bg-white dark:bg-zinc-900 p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 mb-2.5 shadow-sm"
                >
                  <TouchableOpacity
                    onPress={() => openPdfInApp(item.uri, item.name)}
                    className="mb-2.5"
                  >
                    <View className="flex-row items-center gap-1.5">
                      {item.protected && (
                        <View className="p-1 rounded-md bg-amber-500/15 border border-amber-500/30">
                          <Lock color="#f59e0b" size={12} />
                        </View>
                      )}
                      <Text
                        className="text-sm font-bold text-zinc-900 dark:text-white flex-1"
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                    </View>
                    <Text className="text-[11px] text-zinc-500 mt-0.5">
                      {new Date(item.createdAt).toLocaleString()}
                      {item.meta ? ` • ${item.meta}` : ""}
                    </Text>
                  </TouchableOpacity>

                  <View className="flex-row items-center gap-2">
                    <TouchableOpacity
                      onPress={() => openPdfInApp(item.uri, item.name)}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex-row items-center justify-center border border-blue-500/20"
                    >
                      <Eye color={accentHex} size={14} style={{ marginRight: 5 }} />
                      <Text className="text-blue-600 dark:text-blue-400 font-bold text-[11px]">
                        {t("pdf_read", "Ver")}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => savePdfToDevice(item.uri, item.name)}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex-row items-center justify-center"
                    >
                      <FolderDown color={accentHex} size={14} style={{ marginRight: 5 }} />
                      <Text className="text-zinc-800 dark:text-zinc-200 font-bold text-[11px]">
                        {t("save", "Guardar")}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => {
                        setRenameTarget(item);
                        setRenameInput(item.name.replace(/\.pdf$/i, ""));
                      }}
                      className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                    >
                      <Pencil color="#71717a" size={14} />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() =>
                        Sharing.shareAsync(item.uri).catch(() => {})
                      }
                      className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                    >
                      <Share color="#71717a" size={14} />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => deleteHistoryItem(item)}
                      className="p-2 rounded-xl bg-red-500/10"
                    >
                      <Trash2 color="#ef4444" size={14} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
          <View className="h-8" />
        </ScrollView>

        {/* RENAME PDF MODAL */}
        <Modal
          visible={renameTarget !== null}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setRenameTarget(null)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1 bg-black/60 items-center justify-center p-6"
          >
            <View className="bg-white dark:bg-zinc-900 w-full p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl">
              <View className="flex-row justify-between items-center mb-4">
                <Text className="text-lg font-black text-zinc-900 dark:text-white">
                  {t("edit", "Renombrar PDF")}
                </Text>
                <TouchableOpacity
                  onPress={() => setRenameTarget(null)}
                  className="p-2"
                >
                  <X color="#71717a" size={20} />
                </TouchableOpacity>
              </View>

              <TextInput
                value={renameInput}
                onChangeText={setRenameInput}
                placeholder="nombre_documento"
                placeholderTextColor="#a1a1aa"
                className="bg-zinc-100 dark:bg-zinc-800 p-3.5 rounded-2xl text-zinc-900 dark:text-white font-bold mb-4"
                autoFocus
              />

              <TouchableOpacity
                onPress={confirmRenamePdf}
                className="w-full py-3.5 rounded-2xl bg-blue-600 items-center justify-center shadow-sm"
              >
                <Text className="text-white font-bold text-sm">
                  {t("save", "Guardar")}
                </Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* SPLIT MODAL */}
        <Modal
          visible={showSplitModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowSplitModal(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1 bg-black/60 items-center justify-center p-6"
          >
            <View className="bg-white dark:bg-zinc-900 w-full p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl">
              <View className="flex-row justify-between items-center mb-4">
                <Text className="text-lg font-black text-zinc-900 dark:text-white">
                  {t("pdf_split", "Extraer Páginas")}
                </Text>
                <TouchableOpacity
                  onPress={() => setShowSplitModal(false)}
                  className="p-2"
                >
                  <X color="#71717a" size={20} />
                </TouchableOpacity>
              </View>

              <Text className="text-xs text-zinc-500 mb-2">
                {t("pdf_split_prompt", "Páginas a extraer (ej. 1, 3, 5-7)")}:
              </Text>

              <TextInput
                value={splitPages}
                onChangeText={setSplitPages}
                placeholder="1, 3, 5-7"
                placeholderTextColor="#a1a1aa"
                className="bg-zinc-100 dark:bg-zinc-800 p-3.5 rounded-2xl text-zinc-900 dark:text-white font-mono mb-4"
                autoFocus
              />

              <TouchableOpacity
                onPress={executeSplit}
                className="w-full py-3.5 rounded-2xl bg-blue-600 items-center justify-center shadow-sm"
              >
                <Text className="text-white font-bold text-sm">
                  {t("pdf_split_btn", "Extraer y Guardar")}
                </Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* WATERMARK MODAL */}
        <Modal
          visible={showWatermarkModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowWatermarkModal(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1 bg-black/60 items-center justify-center p-6"
          >
            <View className="bg-white dark:bg-zinc-900 w-full p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl">
              <View className="flex-row justify-between items-center mb-4">
                <Text className="text-lg font-black text-zinc-900 dark:text-white">
                  {t("pdf_watermark", "Marca de Agua")}
                </Text>
                <TouchableOpacity
                  onPress={() => setShowWatermarkModal(false)}
                  className="p-2"
                >
                  <X color="#71717a" size={20} />
                </TouchableOpacity>
              </View>

              <Text className="text-xs text-zinc-500 mb-2">
                {t("pdf_watermark_prompt", "Texto para estampar")}:
              </Text>

              <TextInput
                value={watermarkText}
                onChangeText={setWatermarkText}
                placeholder={t("pdf_watermark_ph", "Ej. CONFIDENCIAL")}
                placeholderTextColor="#a1a1aa"
                className="bg-zinc-100 dark:bg-zinc-800 p-3.5 rounded-2xl text-zinc-900 dark:text-white font-bold mb-4"
                autoFocus
              />

              <TouchableOpacity
                onPress={executeWatermark}
                className="w-full py-3.5 rounded-2xl bg-blue-600 items-center justify-center shadow-sm"
              >
                <Text className="text-white font-bold text-sm">
                  {t("pdf_watermark_btn", "Aplicar Marca de Agua")}
                </Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* ORGANIZE (REORDER / DELETE) MODAL */}
        <Modal
          visible={showOrganizeModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowOrganizeModal(false)}
        >
          <View className="flex-1 bg-black/60 justify-end">
            <View className="bg-white dark:bg-zinc-900 rounded-t-3xl px-6 pt-6 pb-14 max-h-[80%] border-t border-zinc-200 dark:border-zinc-800">
              <View className="flex-row justify-between items-center mb-4">
                <Text className="text-lg font-black text-zinc-900 dark:text-white">
                  {t("pdf_organize", "Organizar Páginas")}
                </Text>
                <TouchableOpacity
                  onPress={() => setShowOrganizeModal(false)}
                  className="p-2"
                >
                  <X color="#71717a" size={20} />
                </TouchableOpacity>
              </View>

              <FlatList
                data={organizePages}
                keyExtractor={(pageIdx, idx) => `${pageIdx}-${idx}`}
                className="mb-4"
                renderItem={({ item: origIdx, index }) => (
                  <View className="flex-row items-center justify-between bg-zinc-100 dark:bg-zinc-800 p-3 rounded-2xl mb-2">
                    <Text className="font-bold text-zinc-900 dark:text-white text-sm">
                      {t("pdf_page_label", `Página ${origIdx + 1}`, {
                        num: origIdx + 1,
                      })}
                    </Text>
                    <View className="flex-row items-center gap-1.5">
                      <TouchableOpacity
                        onPress={() => moveOrganizePage(index, -1)}
                        disabled={index === 0}
                        className="p-2 bg-white dark:bg-zinc-700 rounded-xl"
                      >
                        <ArrowUp
                          color={index === 0 ? "#a1a1aa" : accentHex}
                          size={16}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => moveOrganizePage(index, 1)}
                        disabled={index === organizePages.length - 1}
                        className="p-2 bg-white dark:bg-zinc-700 rounded-xl"
                      >
                        <ArrowDown
                          color={
                            index === organizePages.length - 1
                              ? "#a1a1aa"
                              : accentHex
                          }
                          size={16}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => removeOrganizePage(index)}
                        disabled={organizePages.length <= 1}
                        className="p-2 bg-red-500/10 rounded-xl"
                      >
                        <Trash2
                          color={
                            organizePages.length <= 1 ? "#a1a1aa" : "#ef4444"
                          }
                          size={16}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              />

              <TouchableOpacity
                onPress={executeOrganize}
                className="w-full py-3.5 rounded-2xl bg-blue-600 items-center justify-center shadow-sm"
              >
                <Text className="text-white font-bold text-sm">
                  {t("pdf_organize_save", "Guardar Nuevo Orden")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* In-App Native PDF Reader Modal */}
        <Modal
          visible={viewerVisible}
          animationType="slide"
          onRequestClose={() => setViewerVisible(false)}
        >
          <SafeAreaView
            edges={["top", "bottom"]}
            className="flex-1 bg-zinc-950"
          >
            <View className="flex-row items-center justify-between px-4 py-3 bg-zinc-900 border-b border-zinc-800">
              <View className="flex-1 mr-3">
                <Text
                  className="text-white font-bold text-sm"
                  numberOfLines={1}
                >
                  {viewerTitle}
                </Text>
                <Text className="text-zinc-400 text-xs">
                  {viewerPages.length} / {viewerTotalPages}{" "}
                  {t("pdf_pages_label", "páginas")}
                </Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <TouchableOpacity
                  onPress={() => updateViewerZoom(viewerZoom - 0.25)}
                  disabled={viewerZoom <= 1}
                  className="px-2.5 py-1.5 rounded-xl bg-zinc-800 border border-zinc-700"
                >
                  <Text className={`font-black text-xs ${viewerZoom <= 1 ? "text-zinc-600" : "text-white"}`}>
                    −
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    const next = viewerZoom < 1.4 ? 1.5 : viewerZoom < 1.9 ? 2 : 1;
                    updateViewerZoom(next);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-zinc-800 border border-zinc-700"
                >
                  <Text className="text-white font-bold text-xs">
                    {viewerZoom.toFixed(1).replace(/\.0$/, "")}x
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => updateViewerZoom(viewerZoom + 0.25)}
                  disabled={viewerZoom >= 3}
                  className="px-2.5 py-1.5 rounded-xl bg-zinc-800 border border-zinc-700"
                >
                  <Text className={`font-black text-xs ${viewerZoom >= 3 ? "text-zinc-600" : "text-white"}`}>
                    +
                  </Text>
                </TouchableOpacity>
                {viewerWasEncrypted && viewerUri && viewerPassword ? (
                  <TouchableOpacity
                    onPress={() => runUnlockPdf(viewerUri, viewerPassword, viewerTitle)}
                    accessibilityLabel={t("pdf_unlock", "Quitar Contraseña")}
                    className="p-2 rounded-xl bg-emerald-600"
                  >
                    <Unlock color="#fff" size={16} />
                  </TouchableOpacity>
                ) : null}
                {viewerUri && (
                  <TouchableOpacity
                    onPress={() => Sharing.shareAsync(viewerUri).catch(() => {})}
                    className="p-2 rounded-xl bg-blue-600"
                  >
                    <Share color="#fff" size={16} />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => {
                    setViewerVisible(false);
                    setViewerPassword("");
                    setViewerWasEncrypted(false);
                  }}
                  className="p-2 rounded-xl bg-zinc-800"
                >
                  <X color="#fff" size={18} />
                </TouchableOpacity>
              </View>
            </View>

            <View
              className="flex-1 overflow-hidden"
              onTouchStart={handlePdfTouchStart}
              onTouchMove={handlePdfTouchMove}
              onTouchEnd={handlePdfTouchEnd}
              onTouchCancel={handlePdfTouchEnd}
            >
              <AnimatedViewerContainer
                style={{ flex: 1, transform: [{ scale: livePinchScale }] }}
              >
              <FlatList
                ref={pdfListRef}
                data={viewerPages}
                extraData={viewerZoom}
                keyExtractor={(uri, idx) => `${uri}-${idx}`}
                scrollEnabled={!isPinching}
                onScroll={(e) => {
                  viewerScrollYRef.current = e.nativeEvent.contentOffset.y;
                }}
                scrollEventThrottle={32}
                getItemLayout={(_, index) => {
                  const stride = getPageStride(viewerZoom);
                  return { length: stride, offset: stride * index + 12, index };
                }}
                initialNumToRender={5}
                maxToRenderPerBatch={4}
                windowSize={9}
                removeClippedSubviews={false}
                contentContainerStyle={{ padding: 12, alignItems: "center" }}
                renderItem={({ item, index }) => {
                  const pageW = Math.round((screenWidth - 24) * viewerZoom);
                  const pageH = Math.round((screenWidth - 24) * 1.414 * viewerZoom);
                  const pageImg = (
                    <Image
                      source={{ uri: item }}
                      fadeDuration={0}
                      style={{
                        width: pageW,
                        height: pageH,
                        backgroundColor: "#ffffff",
                      }}
                      resizeMode="contain"
                    />
                  );
                  return (
                    <View
                      className="bg-white rounded-xl overflow-hidden shadow-md"
                      style={{ width: screenWidth - 24, marginBottom: 14 }}
                    >
                      {viewerZoom > 1.01 ? (
                        <ScrollView
                          horizontal
                          nestedScrollEnabled
                          scrollEnabled={!isPinching}
                          showsHorizontalScrollIndicator={true}
                        >
                          {pageImg}
                        </ScrollView>
                      ) : (
                        pageImg
                      )}
                      <View
                        style={{ height: 24 }}
                        className="bg-zinc-900/90 px-3 items-center justify-center"
                      >
                        <Text className="text-zinc-300 text-[11px] font-bold">
                          {index + 1} / {viewerTotalPages}
                        </Text>
                      </View>
                    </View>
                  );
                }}
              />
              </AnimatedViewerContainer>
            </View>
          </SafeAreaView>
        </Modal>

        {/* PASSWORD PROMPT & UNLOCK PDF MODAL */}
        <Modal
          visible={pwdModalMode !== null}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setPwdModalMode(null);
            setPwdInput("");
            setPwdError(null);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "padding"}
            className="flex-1 bg-black/65 justify-center px-5"
          >
            <View className="bg-white dark:bg-zinc-900 rounded-3xl px-6 pt-5 pb-6 border border-zinc-200 dark:border-zinc-800 shadow-2xl">
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center flex-1 mr-2">
                  {pwdModalMode === "unlock" ? (
                    <Unlock color={accentHex} size={20} style={{ marginRight: 8 }} />
                  ) : (
                    <Lock color={accentHex} size={20} style={{ marginRight: 8 }} />
                  )}
                  <Text
                    className="text-lg font-black text-zinc-900 dark:text-white flex-1"
                    numberOfLines={1}
                  >
                    {pwdModalMode === "unlock"
                      ? t("pdf_unlock_title", "Quitar contraseña al PDF")
                      : t("pdf_pwd_title", "PDF protegido con contraseña")}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    setPwdModalMode(null);
                    setPwdInput("");
                    setPwdError(null);
                  }}
                  className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-800"
                >
                  <X color="#71717a" size={18} />
                </TouchableOpacity>
              </View>

              <Text
                className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mb-3"
                numberOfLines={1}
              >
                {pwdTargetTitle}
              </Text>

              {pwdModalMode === "unlock" && (
                <View className="bg-blue-50 dark:bg-blue-950/40 border border-blue-500/25 rounded-2xl p-3 mb-4">
                  <Text className="text-xs text-blue-700 dark:text-blue-300 leading-4">
                    {t(
                      "pdf_unlock_disclaimer",
                      "Solo funciona si conoces la contraseña actual del documento. Esta herramienta no descifra ni rompe contraseñas desconocidas.",
                    )}
                  </Text>
                </View>
              )}

              <View className="flex-row items-center bg-zinc-100 dark:bg-zinc-800 rounded-2xl px-4 border border-zinc-200 dark:border-zinc-700 mb-2">
                <TextInput
                  value={pwdInput}
                  onChangeText={(txt) => {
                    setPwdInput(txt);
                    if (pwdError) setPwdError(null);
                  }}
                  placeholder={t("pdf_pwd_placeholder", "Escribe la contraseña...")}
                  placeholderTextColor="#71717a"
                  secureTextEntry={!pwdVisible}
                  autoCapitalize="none"
                  autoCorrect={false}
                  onSubmitEditing={handleSubmitPasswordModal}
                  className="flex-1 py-3.5 text-sm font-semibold text-zinc-900 dark:text-white"
                />
                <TouchableOpacity
                  onPress={() => setPwdVisible((v) => !v)}
                  className="p-2"
                >
                  {pwdVisible ? (
                    <EyeOff color="#71717a" size={18} />
                  ) : (
                    <Eye color="#71717a" size={18} />
                  )}
                </TouchableOpacity>
              </View>

              {pwdError && (
                <Text className="text-xs font-bold text-red-500 mb-3 px-1">
                  {pwdError}
                </Text>
              )}

              <TouchableOpacity
                disabled={isProcessing}
                onPress={handleSubmitPasswordModal}
                className="mt-2 py-3.5 rounded-2xl bg-blue-600 items-center justify-center flex-row"
              >
                {isProcessing ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text className="text-white font-bold text-sm">
                    {pwdModalMode === "unlock"
                      ? t("pdf_unlock_cta", "Desbloquear y crear copia")
                      : pwdModalMode === "export_images"
                        ? t("pdf_pdf2img", "PDF a Imágenes")
                        : t("pdf_pwd_open_cta", "Abrir documento")}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* PROTECT PDF (AES-256) MODAL */}
        <Modal
          visible={protectTarget !== null}
          transparent
          animationType="fade"
          onRequestClose={() => setProtectTarget(null)}
        >
          <KeyboardAvoidingView
            behavior="padding"
            className="flex-1 bg-black/65 justify-center px-5"
          >
            <View className="bg-white dark:bg-zinc-900 rounded-3xl px-6 pt-5 pb-6 border border-zinc-200 dark:border-zinc-800 shadow-2xl">
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center flex-1 mr-2">
                  <Lock color={accentHex} size={20} style={{ marginRight: 8 }} />
                  <Text
                    className="text-lg font-black text-zinc-900 dark:text-white flex-1"
                    numberOfLines={1}
                  >
                    {t("pdf_protect_title", "Proteger PDF (AES-256)")}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setProtectTarget(null)}
                  className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-800"
                >
                  <X color="#71717a" size={18} />
                </TouchableOpacity>
              </View>

              <Text
                className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mb-3"
                numberOfLines={1}
              >
                {protectTarget?.name}
              </Text>

              <View className="flex-row items-center bg-zinc-100 dark:bg-zinc-800 rounded-2xl px-4 border border-zinc-200 dark:border-zinc-700 mb-2.5">
                <TextInput
                  value={protectPwd}
                  onChangeText={(txt) => {
                    setProtectPwd(txt);
                    if (protectError) setProtectError(null);
                  }}
                  placeholder={t("pdf_protect_pwd_placeholder", "Nueva contraseña...")}
                  placeholderTextColor="#71717a"
                  secureTextEntry={!protectShowPwd}
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="flex-1 py-3.5 text-sm font-semibold text-zinc-900 dark:text-white"
                />
                <TouchableOpacity
                  onPress={() => setProtectShowPwd((v) => !v)}
                  className="p-2"
                >
                  {protectShowPwd ? (
                    <EyeOff color="#71717a" size={18} />
                  ) : (
                    <Eye color="#71717a" size={18} />
                  )}
                </TouchableOpacity>
              </View>

              <View className="flex-row items-center bg-zinc-100 dark:bg-zinc-800 rounded-2xl px-4 border border-zinc-200 dark:border-zinc-700 mb-2">
                <TextInput
                  value={protectConfirm}
                  onChangeText={(txt) => {
                    setProtectConfirm(txt);
                    if (protectError) setProtectError(null);
                  }}
                  placeholder={t("pdf_protect_confirm_placeholder", "Confirmar contraseña...")}
                  placeholderTextColor="#71717a"
                  secureTextEntry={!protectShowPwd}
                  autoCapitalize="none"
                  autoCorrect={false}
                  onSubmitEditing={executeProtectPdf}
                  className="flex-1 py-3.5 text-sm font-semibold text-zinc-900 dark:text-white"
                />
              </View>

              {protectError && (
                <Text className="text-xs font-bold text-red-500 mb-3 px-1">
                  {protectError}
                </Text>
              )}

              <TouchableOpacity
                disabled={isProcessing}
                onPress={executeProtectPdf}
                className="mt-2 py-3.5 rounded-2xl bg-blue-600 items-center justify-center"
              >
                {isProcessing ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text className="text-white font-bold text-sm">
                    {t("pdf_protect_cta", "Cifrar y guardar copia")}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* IMAGES TO PDF MODAL */}
        <Modal
          visible={showImagesModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowImagesModal(false)}
        >
          <View className="flex-1 bg-black/60 justify-end">
            <View className="bg-white dark:bg-zinc-900 rounded-t-3xl px-5 pt-5 pb-14 border-t border-zinc-200 dark:border-zinc-800 max-h-[80%]">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-lg font-black text-zinc-900 dark:text-white">
                  {t("pdf_img2pdf", "Fotos a PDF")} ({imagesToPdfList.length})
                </Text>
                <TouchableOpacity
                  onPress={() => setShowImagesModal(false)}
                  className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-800"
                >
                  <X color="#71717a" size={18} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} className="mb-4">
                {imagesToPdfList.map((img, idx) => (
                  <View
                    key={`${img.uri}_${idx}`}
                    className="flex-row items-center justify-between p-2.5 mb-2 rounded-2xl bg-zinc-100 dark:bg-zinc-800"
                  >
                    <Image
                      source={{ uri: img.uri }}
                      className="w-12 h-12 rounded-xl bg-zinc-300 mr-3"
                      resizeMode="cover"
                    />
                    <Text
                      className="flex-1 text-xs font-bold text-zinc-800 dark:text-zinc-200 mr-2"
                      numberOfLines={1}
                    >
                      {idx + 1}. {img.name}
                    </Text>
                    <View className="flex-row items-center gap-1">
                      <TouchableOpacity
                        disabled={idx === 0}
                        onPress={() => {
                          const next = [...imagesToPdfList];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          setImagesToPdfList(next);
                        }}
                        className={`p-1.5 rounded-lg bg-white dark:bg-zinc-700 ${
                          idx === 0 ? "opacity-35" : ""
                        }`}
                      >
                        <ChevronLeft color={accentHex} size={14} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        disabled={idx === imagesToPdfList.length - 1}
                        onPress={() => {
                          const next = [...imagesToPdfList];
                          [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                          setImagesToPdfList(next);
                        }}
                        className={`p-1.5 rounded-lg bg-white dark:bg-zinc-700 ${
                          idx === imagesToPdfList.length - 1 ? "opacity-35" : ""
                        }`}
                      >
                        <ChevronRight color={accentHex} size={14} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() =>
                          setImagesToPdfList(imagesToPdfList.filter((_, i) => i !== idx))
                        }
                        className="p-1.5 rounded-lg bg-red-500/15"
                      >
                        <Trash2 color="#ef4444" size={14} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </ScrollView>

              <TouchableOpacity
                disabled={imagesToPdfList.length === 0 || isProcessing}
                onPress={executeImagesToPdf}
                className="py-3.5 rounded-2xl bg-blue-600 items-center"
              >
                <Text className="text-white font-bold text-sm">
                  {t("pdf_img2pdf_cta", "Crear PDF")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* NUMBER PAGES MODAL */}
        <Modal
          visible={numberTarget !== null}
          transparent
          animationType="fade"
          onRequestClose={() => setNumberTarget(null)}
        >
          <View className="flex-1 bg-black/65 justify-center px-5">
            <View className="bg-white dark:bg-zinc-900 rounded-3xl px-6 pt-5 pb-6 border border-zinc-200 dark:border-zinc-800 shadow-2xl">
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center flex-1 mr-2">
                  <Hash color={accentHex} size={20} style={{ marginRight: 8 }} />
                  <Text className="text-lg font-black text-zinc-900 dark:text-white">
                    {t("pdf_number_pages", "Numerar Páginas")}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setNumberTarget(null)}
                  className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-800"
                >
                  <X color="#71717a" size={18} />
                </TouchableOpacity>
              </View>

              <Text
                className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mb-4"
                numberOfLines={1}
              >
                {numberTarget?.name}
              </Text>

              <Text className="text-xs font-bold text-zinc-600 dark:text-zinc-300 mb-1.5">
                {t("pdf_number_format", "Formato")}
              </Text>
              <View className="flex-row gap-2 mb-4">
                {(
                  [
                    { id: "simple", label: "1" },
                    { id: "slash", label: "1 / 10" },
                    { id: "label", label: `${t("pdf_page_short", "Pág.")} 1 / 10` },
                  ] as const
                ).map((opt) => (
                  <TouchableOpacity
                    key={opt.id}
                    onPress={() => setNumberFormat(opt.id)}
                    className={`flex-1 py-2.5 rounded-xl items-center border ${
                      numberFormat === opt.id
                        ? "bg-blue-600 border-blue-600"
                        : "bg-zinc-100 dark:bg-zinc-800 border-transparent"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        numberFormat === opt.id
                          ? "text-white"
                          : "text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text className="text-xs font-bold text-zinc-600 dark:text-zinc-300 mb-1.5">
                {t("pdf_position", "Posición inferior")}
              </Text>
              <View className="flex-row gap-2 mb-5">
                {(["left", "center", "right"] as const).map((p) => (
                  <TouchableOpacity
                    key={p}
                    onPress={() => setNumberPos(p)}
                    className={`flex-1 py-2.5 rounded-xl items-center border ${
                      numberPos === p
                        ? "bg-blue-600 border-blue-600"
                        : "bg-zinc-100 dark:bg-zinc-800 border-transparent"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        numberPos === p
                          ? "text-white"
                          : "text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {t(`pdf_pos_${p}`)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                disabled={isProcessing}
                onPress={executeNumberPages}
                className="py-3.5 rounded-2xl bg-blue-600 items-center"
              >
                <Text className="text-white font-bold text-sm">
                  {t("pdf_number_cta", "Aplicar numeración")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* HAND-DRAWN SIGNATURE PAD MODAL */}
        <SignaturePadModal
          visible={signTarget !== null}
          fileName={signTarget?.name || ""}
          pageCount={signTarget?.pageCount || 1}
          accentHex={accentHex}
          isProcessing={isProcessing}
          onClose={() => setSignTarget(null)}
          onConfirm={executeSignPdf}
        />

        <SettingsModal4All
          visible={settingsVisible}
          onClose={() => setSettingsVisible(false)}
          appName="PDF 4All"
          accentColor="#2563EB"
          i18nInstance={i18n}
        />
      </View>
    </SafeAreaView>
  );
}
