import React, { useState, ReactNode } from "react";
import {
  Modal,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import {
  Lock,
  Sun,
  Moon,
  Smartphone,
  Shield,
  FileText,
  Scale,
  RefreshCw,
  MessageSquarePlus,
  Code2,
  Terminal,
  X,
  Check,
  ChevronRight,
  ExternalLink,
} from "lucide-react-native";
import { useSharedSettingsStore, ThemeOption } from "./useSharedSettingsStore";
import { LegalModal4All } from "./LegalModal4All";
import { ECOSYSTEM_CONFIG } from "./ecosystemConfig";

// ─── Language catalogue (all 26, neutral ISO codes — no country flags) ───────
const LANGUAGES = [
  { code: "es", badge: "ES", name: "Español" },
  { code: "en", badge: "EN", name: "English" },
  { code: "pt", badge: "PT", name: "Português" },
  { code: "it", badge: "IT", name: "Italiano" },
  { code: "tr", badge: "TR", name: "Türkçe" },
  { code: "pl", badge: "PL", name: "Polski" },
  { code: "fr", badge: "FR", name: "Français" },
  { code: "de", badge: "DE", name: "Deutsch" },
  { code: "ru", badge: "RU", name: "Русский" },
  { code: "hi", badge: "HI", name: "हिन्दी" },
  { code: "id", badge: "ID", name: "Indonesia" },
  { code: "zh-CN", badge: "简", name: "中文(简体)" },
  { code: "zh-TW", badge: "繁", name: "中文(繁體)" },
  { code: "ko", badge: "KO", name: "한국어" },
  { code: "ja", badge: "JA", name: "日本語" },
  { code: "vi", badge: "VI", name: "Tiếng Việt" },
  { code: "th", badge: "TH", name: "ภาษาไทย" },
  // Phase 2 LTR Languages
  { code: "bn", badge: "BN", name: "বাংলা" },
  { code: "fil", badge: "FIL", name: "Filipino" },
  { code: "sw", badge: "SW", name: "Kiswahili" },
  { code: "ha", badge: "HA", name: "Hausa" },
  { code: "ms", badge: "MS", name: "Bahasa Melayu" },
  { code: "uk", badge: "UK", name: "Українська" },
  { code: "ta", badge: "TA", name: "தமிழ்" },
  { code: "te", badge: "TE", name: "తెలుగు" },
  { code: "mr", badge: "MR", name: "मराठी" },
];

// ─── Props ───────────────────────────────────────────────────────────────────
interface SettingsModal4AllProps {
  visible: boolean;
  onClose: () => void;
  appName: string;
  appSlug?: string;
  appVersion?: string;
  /** Hex color for active accents matching the app category */
  accentColor: string;
  /** Extra JSX for app-specific options – rendered in its own section */
  appSpecificSection?: ReactNode;
  /** i18n instance so we can call changeLanguage and translate from this shared component */
  i18nInstance?: any;
}

// ─── Section header helper ────────────────────────────────────────────────────
function SectionHeader({ title }: { title: string }) {
  return (
    <Text className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-3 px-1">
      {title}
    </Text>
  );
}

// ─── Settings row (simple touchable) ─────────────────────────────────────────
function SettingsRow({
  icon,
  label,
  sublabel,
  right,
  onPress,
  isLast = false,
}: {
  icon: ReactNode;
  label: string;
  sublabel?: string;
  right?: ReactNode;
  onPress?: () => void;
  isLast?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
      className={`flex-row items-center px-4 py-3.5 bg-white dark:bg-zinc-900 ${!isLast ? "border-b border-zinc-100 dark:border-zinc-800" : ""
        }`}
    >
      <View className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center me-3">
        {icon}
      </View>
      <View className="flex-1 me-2">
        <Text className="text-sm font-semibold text-zinc-900 dark:text-white">
          {label}
        </Text>
        {sublabel ? (
          <Text className="text-xs text-zinc-400 mt-0.5 leading-4">
            {sublabel}
          </Text>
        ) : null}
      </View>
      {right ?? null}
    </TouchableOpacity>
  );
}

const VALID_APP_SLUGS = new Set([
  "apuntes-4all",
  "seguridad-4all",
  "pdf-4all",
  "docs-4all",
  "notas-voz-4all",
  "qr-4all",
  "zip-4all",
  "fotos-ligeras-4all",
  "lupa-4all",
  "reproductor-4all",
  "enfoque-4all",
  "cuentas-4all",
  "medidas-4all",
  "azar-4all",
  "festivos-4all",
]);

// ─── Main component ───────────────────────────────────────────────────────────
export function SettingsModal4All({
  visible,
  onClose,
  appName,
  appSlug,
  appVersion,
  accentColor,
  appSpecificSection,
  i18nInstance,
}: SettingsModal4AllProps) {
  const { language, theme, setLanguage, setTheme } = useSharedSettingsStore();
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  const resolvedVersion =
    appVersion || Constants.expoConfig?.version || "1.0.4";

  const tr = (key: string, fallback: string) => {
    if (i18nInstance && typeof i18nInstance.t === "function") {
      return i18nInstance.t(key, fallback);
    }
    return fallback;
  };

  const resolveCandidateSlug = () => {
    const configSlug = (appSlug || Constants.expoConfig?.slug || "")
      .trim()
      .toLowerCase();
    const rawSlug = appName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "-");
    const SLUG_ALIASES: Record<string, string> = {
      "notas-de-voz-4all": "notas-voz-4all",
      "lupa-y-linterna-4all": "lupa-4all",
      "festivos-colombia-4all": "festivos-4all",
    };
    return VALID_APP_SLUGS.has(configSlug)
      ? configSlug
      : SLUG_ALIASES[rawSlug] || rawSlug;
  };

  const handleCheckUpdates = async () => {
    setCheckingUpdate(true);
    try {
      const candidateSlug = resolveCandidateSlug();
      const activeLang = language || "en";
      const portalBase = ECOSYSTEM_CONFIG.PORTAL_BASE_URL.replace(/\/+$/, "");
      const candidateUrl = VALID_APP_SLUGS.has(candidateSlug)
        ? `${portalBase}/${activeLang}/apps/${candidateSlug}/?installed=${encodeURIComponent(resolvedVersion)}`
        : ECOSYSTEM_CONFIG.GITHUB_RELEASES_URL;
      const isTrustedUrl =
        candidateUrl.startsWith("https://apps-4all.pages.dev/") ||
        candidateUrl.startsWith("https://apps4all.mauriciosg.com/") ||
        candidateUrl.startsWith("https://github.com/RedStabros/apps-4all/");
      const targetUrl = isTrustedUrl
        ? candidateUrl
        : ECOSYSTEM_CONFIG.GITHUB_RELEASES_URL;

      await Linking.openURL(targetUrl);
    } catch {
      Alert.alert(
        appName,
        tr(
          "settings_update_offline",
          "Sin conexión a internet. La app sigue funcionando 100% offline.",
        ),
      );
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleOpenFeedback = async () => {
    try {
      const candidateSlug = resolveCandidateSlug();
      const activeLang = language || "en";
      const portalBase = ECOSYSTEM_CONFIG.PORTAL_BASE_URL.replace(/\/+$/, "");
      const appParam = VALID_APP_SLUGS.has(candidateSlug) ? candidateSlug : "ecosystem";
      const url = `${portalBase}/${activeLang}/feedback/?app=${encodeURIComponent(appParam)}&v=${encodeURIComponent(resolvedVersion)}`;
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        appName,
        tr(
          "settings_update_offline",
          "Sin conexión a internet. La app sigue funcionando 100% offline.",
        ),
      );
    }
  };

  const handleLanguageSelect = (code: string) => {
    setLanguage(code);
    if (i18nInstance && typeof i18nInstance.changeLanguage === "function") {
      i18nInstance.changeLanguage(code);
    }
  };

  const themeOptions: {
    value: ThemeOption;
    label: string;
    Icon: React.ComponentType<{ size?: number; color?: string }>;
  }[] = [
      { value: "light", label: tr("settings_theme_light", "Claro"), Icon: Sun },
      { value: "dark", label: tr("settings_theme_dark", "Oscuro"), Icon: Moon },
      {
        value: "system",
        label: tr("settings_theme_system", "Sistema"),
        Icon: Smartphone,
      },
    ];

  return (
    <>
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}
      >
        <SafeAreaView
          edges={["top", "bottom"]}
          className="flex-1 bg-zinc-100 dark:bg-zinc-950"
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1"
          >
            {/* ── Header ── */}
            <View className="pt-4 pb-4 px-6 flex-row items-center justify-between bg-zinc-100 dark:bg-zinc-950">
              <View>
                <Text className="text-2xl font-black text-zinc-900 dark:text-white">
                  {tr("settings", "Ajustes")}
                </Text>
                <Text className="text-xs text-zinc-400 font-bold uppercase tracking-wider mt-0.5">
                  {appName}
                </Text>
              </View>
              <TouchableOpacity
                onPress={onClose}
                className="w-9 h-9 rounded-full bg-zinc-200 dark:bg-zinc-800 items-center justify-center"
              >
                <X size={18} color="#71717a" />
              </TouchableOpacity>
            </View>

            <ScrollView
              className="flex-1"
              contentContainerStyle={{ paddingBottom: 48, paddingTop: 8 }}
              showsVerticalScrollIndicator={false}
            >
              {/* ─── 1. PRIVACIDAD LOCAL-FIRST ─────────────────────────────── */}
              <View className="px-5 mb-6">
                <View className="px-4 py-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex-row items-center">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: accentColor + "22" }}
                  >
                    <Lock size={19} color={accentColor} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-zinc-900 dark:text-white">
                      {tr("settings_offline_badge", "100% Offline • Sin Cuentas")}
                    </Text>
                    <Text className="text-[11px] text-zinc-400 mt-0.5 leading-4">
                      {tr(
                        "settings_offline_desc",
                        "Tus datos nunca salen de este dispositivo. Cero telemetría, cero rastreadores.",
                      )}
                    </Text>
                  </View>
                </View>
              </View>

              {/* ─── 2. APARIENCIA ─────────────────────────────────────────── */}
              <View className="px-5 mb-6">
                <SectionHeader title={tr("settings_appearance", "Apariencia")} />
                <View className="flex-row bg-white dark:bg-zinc-900 rounded-2xl p-1.5 border border-zinc-200 dark:border-zinc-800">
                  {themeOptions.map((opt) => {
                    const IconComp = opt.Icon;
                    const active = theme === opt.value;
                    return (
                      <TouchableOpacity
                        key={opt.value}
                        onPress={() => setTheme(opt.value)}
                        className="flex-1 py-2.5 rounded-xl items-center justify-center"
                        style={active ? { backgroundColor: accentColor } : {}}
                      >
                        <IconComp
                          size={17}
                          color={active ? "#ffffff" : "#71717a"}
                        />
                        <Text
                          className={`text-[10px] font-bold mt-1 ${active ? "text-white" : "text-zinc-500"
                            }`}
                        >
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* ─── 3. IDIOMA ─────────────────────────────────────────────── */}
              <View className="px-5 mb-6">
                <SectionHeader title={tr("settings_language", "Idioma")} />
                <View className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                  {LANGUAGES.map((lang, idx) => (
                    <TouchableOpacity
                      key={lang.code}
                      onPress={() => handleLanguageSelect(lang.code)}
                      className={`flex-row items-center px-4 py-3 bg-white dark:bg-zinc-900 ${idx < LANGUAGES.length - 1
                          ? "border-b border-zinc-100 dark:border-zinc-800"
                          : ""
                        }`}
                    >
                      <View className="w-8 h-6 rounded-md bg-zinc-100 dark:bg-zinc-800 items-center justify-center mr-3 border border-zinc-200 dark:border-zinc-700">
                        <Text className="text-[10px] font-black text-zinc-600 dark:text-zinc-300">
                          {lang.badge}
                        </Text>
                      </View>
                      <Text
                        className={`flex-1 text-sm ${language === lang.code
                            ? "font-bold text-zinc-900 dark:text-white"
                            : "font-medium text-zinc-500 dark:text-zinc-400"
                          }`}
                      >
                        {lang.name}
                      </Text>
                      {language === lang.code && (
                        <Check size={17} color={accentColor} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* ─── 4. OPCIONES DE LA APP (custom) ───────────────────────── */}
              {appSpecificSection != null && (
                <View className="px-5 mb-6">
                  <SectionHeader
                    title={
                      i18nInstance && typeof i18nInstance.t === "function"
                        ? i18nInstance.t("settings_app_options_named", {
                          appName,
                          defaultValue: `Opciones de ${appName}`,
                        })
                        : `Opciones de ${appName}`
                    }
                  />
                  <View className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                    {appSpecificSection}
                  </View>
                </View>
              )}

              {/* ─── 5. LEGAL Y PRIVACIDAD ─────────────────────────────────── */}
              <View className="px-5 mb-6">
                <SectionHeader title={tr("settings_legal", "Legal y Privacidad")} />
                <View className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                  <SettingsRow
                    icon={<Shield size={16} color={accentColor} />}
                    label={tr("settings_privacy_policy", "Política de Privacidad")}
                    sublabel={tr(
                      "settings_privacy_sub",
                      "100% Offline, sin rastreadores ni telemetría",
                    )}
                    onPress={() => setShowLegalModal(true)}
                    right={<ChevronRight size={16} color="#a1a1aa" />}
                  />
                  <SettingsRow
                    icon={<FileText size={16} color={accentColor} />}
                    label={tr("settings_terms", "Términos y Condiciones")}
                    sublabel={tr(
                      "settings_terms_sub",
                      "Uso no comercial y arquitectura Local-First",
                    )}
                    onPress={() => setShowLegalModal(true)}
                    right={<ChevronRight size={16} color="#a1a1aa" />}
                  />
                  <SettingsRow
                    icon={<Scale size={16} color={accentColor} />}
                    label={tr("settings_license", "Licencia del Software")}
                    sublabel="PolyForm Noncommercial 1.0.0"
                    onPress={() => setShowLegalModal(true)}
                    right={<ChevronRight size={16} color="#a1a1aa" />}
                    isLast
                  />
                </View>
              </View>

              {/* ─── 6. ACERCA DE ──────────────────────────────────────────── */}
              <View className="px-5 mb-2">
                <SectionHeader title={tr("settings_about", "Acerca de")} />
                <View className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                  <SettingsRow
                    icon={<Smartphone size={16} color={accentColor} />}
                    label={appName}
                    sublabel={`v${resolvedVersion} • Para Todos (4All)`}
                  />
                  {Platform.OS !== "ios" && (
                    <SettingsRow
                      icon={<RefreshCw size={16} color={accentColor} />}
                      label={tr("settings_check_updates", "Buscar actualizaciones")}
                      sublabel={tr(
                        "settings_check_updates_sub",
                        "Verificación manual en el portal oficial (sin rastreo)",
                      )}
                      onPress={checkingUpdate ? undefined : handleCheckUpdates}
                      right={
                        checkingUpdate ? (
                          <ActivityIndicator size="small" color={accentColor} />
                        ) : (
                          <ChevronRight size={16} color="#a1a1aa" />
                        )
                      }
                    />
                  )}
                  <SettingsRow
                    icon={<MessageSquarePlus size={16} color={accentColor} />}
                    label={tr("settings_feedback", "Reportar error o sugerir mejora")}
                    sublabel={tr(
                      "settings_feedback_sub",
                      "Sin cuenta · Abre el formulario oficial en tu navegador",
                    )}
                    onPress={handleOpenFeedback}
                    right={<ExternalLink size={15} color="#a1a1aa" />}
                  />
                  <SettingsRow
                    icon={<Code2 size={16} color={accentColor} />}
                    label={tr("settings_source_code", "Código Fuente Público")}
                    sublabel={tr(
                      "settings_source_code_sub",
                      "Audita en GitHub que no hay rastreadores",
                    )}
                    onPress={() =>
                      Linking.openURL(ECOSYSTEM_CONFIG.GITHUB_REPO_URL)
                    }
                    right={<ExternalLink size={15} color="#a1a1aa" />}
                  />
                  <SettingsRow
                    icon={<Terminal size={16} color={accentColor} />}
                    label={ECOSYSTEM_CONFIG.AUTHOR_BRAND_NAME}
                    sublabel={tr(
                      "settings_made_by",
                      "Hecho con amor por RedStabros — Mauricio Saldarriaga",
                    )}
                    onPress={() =>
                      Linking.openURL(ECOSYSTEM_CONFIG.PORTFOLIO_URL)
                    }
                    right={<ExternalLink size={15} color="#a1a1aa" />}
                    isLast
                  />
                </View>
              </View>

              {/* Copyright */}
              <Text className="text-center text-[10px] text-zinc-400 mt-6 px-10 leading-4">
                © 2026 Mauricio Saldarriaga · Para Todos (4All).{"\n"}
                {tr(
                  "settings_footer_tagline",
                  "Sin publicidad • Sin cuentas • Sin telemetría",
                )}
              </Text>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      {/* Nested Legal / Privacy / Terms Modal */}
      <LegalModal4All
        visible={showLegalModal}
        onClose={() => setShowLegalModal(false)}
        appName={appName}
        lang={language}
      />
    </>
  );
}
