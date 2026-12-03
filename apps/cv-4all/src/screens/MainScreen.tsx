import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Switch,
  KeyboardAvoidingView,
  Platform,
  Image,
  useColorScheme,
  AppState,
  NativeModules,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import i18n from "@apps4all/i18n";
import { SettingsModal4All } from "@apps4all/ui-components";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import {
  FileText,
  Settings,
  Plus,
  Trash2,
  Copy,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  Download,
  Upload,
  ShieldCheck,
  Palette,
  Eye,
  Check,
  X,
  Camera,
  User,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderKanban,
  Award,
  Globe,
  ListOrdered,
} from "lucide-react-native";
import {
  useCvStore,
  CvTemplateId,
  CvSectionKey,
  VISUAL_ACCENT_PRESETS,
  DEFAULT_SECTION_ORDER,
} from "../store/useCvStore";
import {
  generateCvHtml,
  analyzeAtsReadiness,
  isAtsVerifiedTemplate,
  CvPdfLabels,
} from "../utils/cvPdfGenerator";
import { AtsPreviewModal } from "../components/AtsPreviewModal";
import { CoverLetterTab } from "../components/CoverLetterTab";
import { SupportsTab } from "../components/SupportsTab";

type ActiveTab = "editor" | "cover" | "supports" | "templates" | "export";

const TEMPLATE_META: {
  id: CvTemplateId;
  ats: boolean;
  nameKey: string;
  descKey: string;
}[] = [
    {
      id: "ats-harvard",
      ats: true,
      nameKey: "cv_tpl_ats_harvard",
      descKey: "cv_tpl_ats_harvard_desc",
    },
    {
      id: "ats-tech",
      ats: true,
      nameKey: "cv_tpl_ats_tech",
      descKey: "cv_tpl_ats_tech_desc",
    },
    {
      id: "ats-executive",
      ats: true,
      nameKey: "cv_tpl_ats_executive",
      descKey: "cv_tpl_ats_executive_desc",
    },
    {
      id: "visual-modern",
      ats: false,
      nameKey: "cv_tpl_visual_modern",
      descKey: "cv_tpl_visual_modern_desc",
    },
    {
      id: "visual-editorial",
      ats: false,
      nameKey: "cv_tpl_visual_editorial",
      descKey: "cv_tpl_visual_editorial_desc",
    },
    {
      id: "visual-sidebar",
      ats: false,
      nameKey: "cv_tpl_visual_sidebar",
      descKey: "cv_tpl_visual_sidebar_desc",
    },
  ];

export default function MainScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const accentColor = colorScheme === "dark" ? "#60A5FA" : "#2563EB";

  const {
    profiles,
    activeProfileId,
    hydrated,
    hydrate,
    selectProfile,
    createProfile,
    duplicateProfile,
    deleteProfile,
    updateActiveProfile,
    moveSection,
    moveSupportDoc,
    importProfilesJson,
  } = useCvStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>("editor");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profilesModalOpen, setProfilesModalOpen] = useState(false);
  const [atsModalOpen, setAtsModalOpen] = useState(false);
  const [newProfileName, setNewProfileName] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [exporting, setExporting] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    personal: true,
    summary: true,
    experience: true,
  });

  useEffect(() => {
    hydrate(t("cv_default_profile_name"));
  }, [hydrate, t]);

  useEffect(() => {
    if (!hydrated || Platform.OS !== "android") return;
    const checkShared = async () => {
      try {
        const mod = NativeModules.CvShare4All;
        if (!mod?.getSharedFiles) return;
        const incoming: {
          uri: string;
          name: string;
          mimeType: string;
          size: number;
        }[] = await mod.getSharedFiles();
        if (!Array.isArray(incoming) || incoming.length === 0) return;
        const newDocs = incoming.map((f) => ({
          id: `sup_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: f.name || "Soporte.pdf",
          category: "other" as const,
          localUri: f.uri,
          mimeType: f.mimeType || "application/pdf",
          sizeBytes: f.size || 0,
          addedAt: Date.now(),
          includeInMerge: true,
        }));
        updateActiveProfile((p) => ({
          ...p,
          supportDocs: [...(p.supportDocs || []), ...newDocs],
        }));
        setActiveTab("supports");
        Alert.alert(
          t("cv_app_name"),
          t("cv_sup_shared_added", { count: newDocs.length })
        );
      } catch {
        // Non-fatal share check
      }
    };
    checkShared();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") checkShared();
    });
    return () => sub.remove();
  }, [hydrated, t, updateActiveProfile]);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || profiles[0],
    [profiles, activeProfileId]
  );

  const pdfLabels: CvPdfLabels = useMemo(
    () => ({
      summary: t("cv_section_summary"),
      experience: t("cv_section_experience"),
      education: t("cv_section_education"),
      skills: t("cv_section_skills"),
      projects: t("cv_section_projects"),
      certifications: t("cv_section_certifications"),
      languages: t("cv_section_languages"),
      present: t("cv_present"),
      email: t("cv_email"),
      phone: t("cv_phone"),
      location: t("cv_location"),
      website: t("cv_website"),
      linkedin: "LinkedIn",
      github: "GitHub",
    }),
    [t]
  );

  const atsResult = useMemo(() => {
    if (!activeProfile) {
      return { score: 0, isAtsTemplate: true, checks: [], plainText: "" };
    }
    return analyzeAtsReadiness(activeProfile, pdfLabels);
  }, [activeProfile, pdfLabels]);

  const toggleSection = (key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.65,
      base64: true,
    });
    if (!res.canceled && res.assets[0]?.base64) {
      const mime = res.assets[0].mimeType || "image/jpeg";
      const dataUri = `data:${mime};base64,${res.assets[0].base64}`;
      updateActiveProfile((p) => ({
        ...p,
        personal: { ...p.personal, photoDataUri: dataUri },
      }));
    }
  };

  const handleExportPdf = async () => {
    if (!activeProfile) return;
    if (!activeProfile.personal.fullName.trim()) {
      Alert.alert(t("cv_app_name"), t("cv_name_required"));
      return;
    }
    setExporting(true);
    try {
      const html = generateCvHtml(activeProfile, pdfLabels, i18n.language);
      const { uri } = await Print.printToFileAsync({ html });
      const safeName = (
        activeProfile.personal.fullName ||
        activeProfile.profileName ||
        "CV_4All"
      )
        .replace(/[^a-zA-Z0-9_\-\s]/g, "")
        .trim()
        .replace(/\s+/g, "_");
      const targetUri = `${FileSystem.cacheDirectory}${safeName || "CV_4All"}.pdf`;
      await FileSystem.copyAsync({ from: uri, to: targetUri });
      await Sharing.shareAsync(targetUri, {
        mimeType: "application/pdf",
        dialogTitle: t("cv_export_pdf"),
        UTI: "com.adobe.pdf",
      });
    } catch {
      Alert.alert(t("cv_app_name"), t("cv_export_error"));
    } finally {
      setExporting(false);
    }
  };

  const handleBackupJson = async () => {
    try {
      const json = JSON.stringify({ profiles }, null, 2);
      const path = `${FileSystem.cacheDirectory}cv-4all-backup.json`;
      await FileSystem.writeAsStringAsync(path, json, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      await Sharing.shareAsync(path, {
        mimeType: "application/json",
        dialogTitle: t("cv_backup_json"),
      });
    } catch {
      Alert.alert(t("cv_app_name"), t("cv_export_error"));
    }
  };

  const handleRestoreJson = async () => {
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["application/json", "text/plain"],
        copyToCacheDirectory: true,
      });
      if (picked.canceled || !picked.assets[0]?.uri) return;
      const content = await FileSystem.readAsStringAsync(picked.assets[0].uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      const res = importProfilesJson(content);
      if (res.ok) {
        Alert.alert(
          t("cv_app_name"),
          t("cv_restore_success", { count: res.count })
        );
      } else {
        Alert.alert(t("cv_app_name"), t("cv_restore_invalid"));
      }
    } catch {
      Alert.alert(t("cv_app_name"), t("cv_restore_invalid"));
    }
  };

  const handleAddSkills = () => {
    const tokens = skillInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;
    updateActiveProfile((p) => {
      const existing = new Set(p.skills.map((x) => x.toLowerCase()));
      const merged = [...p.skills];
      for (const tk of tokens) {
        if (!existing.has(tk.toLowerCase())) {
          merged.push(tk);
          existing.add(tk.toLowerCase());
        }
      }
      return { ...p, skills: merged };
    });
    setSkillInput("");
  };

  if (!hydrated || !activeProfile) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-zinc-50 dark:bg-zinc-950 items-center justify-center"
      >
        <FileText size={32} color={accentColor} />
      </SafeAreaView>
    );
  }

  const isVisual = !isAtsVerifiedTemplate(activeProfile.templateId);

  const renderAccordionHeader = (
    key: string,
    title: string,
    icon: React.ReactNode,
    badge?: number
  ) => (
    <TouchableOpacity
      onPress={() => toggleSection(key)}
      activeOpacity={0.7}
      className="flex-row items-center justify-between px-4 py-3.5"
    >
      <View className="flex-row items-center flex-1 me-2">
        <View className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 items-center justify-center me-3">
          {icon}
        </View>
        <Text className="text-sm font-bold text-zinc-900 dark:text-white text-start flex-1">
          {title}
        </Text>
        {typeof badge === "number" && badge > 0 && (
          <View className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/50 me-2">
            <Text className="text-xs font-bold text-blue-700 dark:text-blue-300">
              {badge}
            </Text>
          </View>
        )}
      </View>
      {expanded[key] ? (
        <ChevronUp size={18} color="#71717a" />
      ) : (
        <ChevronDown size={18} color="#71717a" />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1 bg-zinc-50 dark:bg-zinc-950"
    >
      {/* Top Header */}
      <View className="px-4 pt-2 pb-3 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center flex-1 me-2">
            <View className="w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 items-center justify-center me-3">
              <FileText size={19} color="#ffffff" />
            </View>
            <View className="flex-1">
              <Text className="text-base font-black text-zinc-900 dark:text-white text-start">
                {t("cv_app_name")}
              </Text>
              <TouchableOpacity
                onPress={() => setProfilesModalOpen(true)}
                className="flex-row items-center mt-0.5"
              >
                <Text
                  numberOfLines={1}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 text-start"
                >
                  {activeProfile.profileName}
                </Text>
                <ChevronDown size={13} color={accentColor} />
              </TouchableOpacity>
            </View>
          </View>

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => setAtsModalOpen(true)}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex-row items-center"
            >
              <ShieldCheck size={14} color="#10b981" />
              <Text className="text-xs font-bold text-emerald-700 dark:text-emerald-300 ms-1">
                ATS {atsResult.score}%
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSettingsOpen(true)}
              className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
            >
              <Settings size={18} color="#71717a" />
            </TouchableOpacity>
          </View>
        </View>

        {/* 5 Main Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          {(
            [
              { id: "editor", label: t("cv_tab_editor") },
              { id: "cover", label: t("cv_tab_cover") },
              { id: "supports", label: t("cv_tab_supports") },
              { id: "templates", label: t("cv_tab_templates") },
              { id: "export", label: t("cv_tab_export") },
            ] as { id: ActiveTab; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                className={`flex-1 px-3 py-2 rounded-lg items-center ${active
                    ? "bg-white dark:bg-zinc-900 shadow-sm"
                    : "bg-transparent"
                  }`}
              >
                <Text
                  numberOfLines={1}
                  className={`text-xs font-bold ${active
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-zinc-500 dark:text-zinc-400"
                    }`}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* TAB 1: EDITOR */}
        {activeTab === "editor" && (
          <ScrollView
            className="flex-1 px-4 pt-4"
            contentContainerStyle={{ paddingBottom: 48 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Personal Info */}
            <View className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 mb-3 overflow-hidden">
              {renderAccordionHeader(
                "personal",
                t("cv_section_personal"),
                <User size={16} color={accentColor} />
              )}
              {expanded.personal && (
                <View className="px-4 pb-4 gap-2.5 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                  <TextInput
                    value={activeProfile.personal.fullName}
                    onChangeText={(v) =>
                      updateActiveProfile((p) => ({
                        ...p,
                        personal: { ...p.personal, fullName: v },
                      }))
                    }
                    placeholder={t("cv_full_name")}
                    placeholderTextColor="#a1a1aa"
                    className="bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                  />
                  <TextInput
                    value={activeProfile.personal.headline}
                    onChangeText={(v) =>
                      updateActiveProfile((p) => ({
                        ...p,
                        personal: { ...p.personal, headline: v },
                      }))
                    }
                    placeholder={t("cv_headline")}
                    placeholderTextColor="#a1a1aa"
                    className="bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                  />
                  <View className="flex-row gap-2">
                    <TextInput
                      value={activeProfile.personal.email}
                      onChangeText={(v) =>
                        updateActiveProfile((p) => ({
                          ...p,
                          personal: { ...p.personal, email: v },
                        }))
                      }
                      placeholder={t("cv_email")}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      placeholderTextColor="#a1a1aa"
                      className="flex-1 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                    />
                    <TextInput
                      value={activeProfile.personal.phone}
                      onChangeText={(v) =>
                        updateActiveProfile((p) => ({
                          ...p,
                          personal: { ...p.personal, phone: v },
                        }))
                      }
                      placeholder={t("cv_phone")}
                      keyboardType="phone-pad"
                      placeholderTextColor="#a1a1aa"
                      className="flex-1 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                    />
                  </View>
                  <TextInput
                    value={activeProfile.personal.location}
                    onChangeText={(v) =>
                      updateActiveProfile((p) => ({
                        ...p,
                        personal: { ...p.personal, location: v },
                      }))
                    }
                    placeholder={t("cv_location")}
                    placeholderTextColor="#a1a1aa"
                    className="bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                  />
                  <View className="flex-row gap-2">
                    <TextInput
                      value={activeProfile.personal.linkedin}
                      onChangeText={(v) =>
                        updateActiveProfile((p) => ({
                          ...p,
                          personal: { ...p.personal, linkedin: v },
                        }))
                      }
                      placeholder="LinkedIn (linkedin.com/in/...)"
                      autoCapitalize="none"
                      placeholderTextColor="#a1a1aa"
                      className="flex-1 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                    />
                    <TextInput
                      value={activeProfile.personal.github}
                      onChangeText={(v) =>
                        updateActiveProfile((p) => ({
                          ...p,
                          personal: { ...p.personal, github: v },
                        }))
                      }
                      placeholder="GitHub (github.com/...)"
                      autoCapitalize="none"
                      placeholderTextColor="#a1a1aa"
                      className="flex-1 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                    />
                  </View>
                  <TextInput
                    value={activeProfile.personal.website}
                    onChangeText={(v) =>
                      updateActiveProfile((p) => ({
                        ...p,
                        personal: { ...p.personal, website: v },
                      }))
                    }
                    placeholder={t("cv_website")}
                    autoCapitalize="none"
                    placeholderTextColor="#a1a1aa"
                    className="bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                  />

                  {/* Optional photo (used only on Visual templates) */}
                  <View className="flex-row items-center justify-between pt-2">
                    <View className="flex-row items-center flex-1 me-2">
                      {activeProfile.personal.photoDataUri ? (
                        <Image
                          source={{ uri: activeProfile.personal.photoDataUri }}
                          className="w-11 h-11 rounded-full me-3"
                        />
                      ) : (
                        <View className="w-11 h-11 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center me-3">
                          <Camera size={18} color="#71717a" />
                        </View>
                      )}
                      <View className="flex-1">
                        <Text className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 text-start">
                          {t("cv_optional_photo")}
                        </Text>
                        <Text className="text-[11px] text-zinc-500 dark:text-zinc-400 text-start">
                          {t("cv_photo_visual_only")}
                        </Text>
                      </View>
                    </View>
                    <View className="flex-row gap-2">
                      <TouchableOpacity
                        onPress={handlePickPhoto}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 dark:bg-blue-500"
                      >
                        <Text className="text-xs font-bold text-white">
                          {t("cv_choose_photo")}
                        </Text>
                      </TouchableOpacity>
                      {activeProfile.personal.photoDataUri && (
                        <TouchableOpacity
                          onPress={() =>
                            updateActiveProfile((p) => ({
                              ...p,
                              personal: {
                                ...p.personal,
                                photoDataUri: undefined,
                              },
                            }))
                          }
                          className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800"
                        >
                          <Trash2 size={15} color="#ef4444" />
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </View>
              )}
            </View>

            {/* Summary */}
            <View className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 mb-3 overflow-hidden">
              {renderAccordionHeader(
                "summary",
                t("cv_section_summary"),
                <FileText size={16} color={accentColor} />
              )}
              {expanded.summary && (
                <View className="px-4 pb-4 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                  <TextInput
                    value={activeProfile.summary}
                    onChangeText={(v) =>
                      updateActiveProfile((p) => ({ ...p, summary: v }))
                    }
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    placeholder={t("cv_summary_placeholder")}
                    placeholderTextColor="#a1a1aa"
                    className="bg-zinc-50 dark:bg-zinc-800/80 rounded-xl p-3 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 min-h-[96px] text-start"
                  />
                </View>
              )}
            </View>

            {/* Experience */}
            <View className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 mb-3 overflow-hidden">
              {renderAccordionHeader(
                "experience",
                t("cv_section_experience"),
                <Briefcase size={16} color={accentColor} />,
                activeProfile.experience.length
              )}
              {expanded.experience && (
                <View className="px-4 pb-4 border-t border-zinc-100 dark:border-zinc-800 pt-3 gap-3">
                  {activeProfile.experience.map((exp, idx) => (
                    <View
                      key={exp.id}
                      className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 gap-2"
                    >
                      <View className="flex-row items-center justify-between">
                        <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                          #{idx + 1}
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            updateActiveProfile((p) => ({
                              ...p,
                              experience: p.experience.filter(
                                (item) => item.id !== exp.id
                              ),
                            }))
                          }
                        >
                          <Trash2 size={16} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                      <TextInput
                        value={exp.role}
                        onChangeText={(v) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            experience: p.experience.map((item) =>
                              item.id === exp.id ? { ...item, role: v } : item
                            ),
                          }))
                        }
                        placeholder={t("cv_role_placeholder")}
                        placeholderTextColor="#a1a1aa"
                        className="bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                      />
                      <View className="flex-row gap-2">
                        <TextInput
                          value={exp.company}
                          onChangeText={(v) =>
                            updateActiveProfile((p) => ({
                              ...p,
                              experience: p.experience.map((item) =>
                                item.id === exp.id
                                  ? { ...item, company: v }
                                  : item
                              ),
                            }))
                          }
                          placeholder={t("cv_company_placeholder")}
                          placeholderTextColor="#a1a1aa"
                          className="flex-1 bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                        />
                        <TextInput
                          value={exp.location}
                          onChangeText={(v) =>
                            updateActiveProfile((p) => ({
                              ...p,
                              experience: p.experience.map((item) =>
                                item.id === exp.id
                                  ? { ...item, location: v }
                                  : item
                              ),
                            }))
                          }
                          placeholder={t("cv_location")}
                          placeholderTextColor="#a1a1aa"
                          className="flex-1 bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                        />
                      </View>
                      <View className="flex-row gap-2">
                        <TextInput
                          value={exp.startDate}
                          onChangeText={(v) =>
                            updateActiveProfile((p) => ({
                              ...p,
                              experience: p.experience.map((item) =>
                                item.id === exp.id
                                  ? { ...item, startDate: v }
                                  : item
                              ),
                            }))
                          }
                          placeholder={t("cv_start_date")}
                          placeholderTextColor="#a1a1aa"
                          className="flex-1 bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                        />
                        {!exp.current && (
                          <TextInput
                            value={exp.endDate}
                            onChangeText={(v) =>
                              updateActiveProfile((p) => ({
                                ...p,
                                experience: p.experience.map((item) =>
                                  item.id === exp.id
                                    ? { ...item, endDate: v }
                                    : item
                                ),
                              }))
                            }
                            placeholder={t("cv_end_date")}
                            placeholderTextColor="#a1a1aa"
                            className="flex-1 bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                          />
                        )}
                      </View>
                      <View className="flex-row items-center justify-between px-1">
                        <Text className="text-xs text-zinc-600 dark:text-zinc-300">
                          {t("cv_current_role")}
                        </Text>
                        <Switch
                          value={exp.current}
                          onValueChange={(v) =>
                            updateActiveProfile((p) => ({
                              ...p,
                              experience: p.experience.map((item) =>
                                item.id === exp.id
                                  ? { ...item, current: v }
                                  : item
                              ),
                            }))
                          }
                          trackColor={{ false: "#d4d4d8", true: accentColor }}
                        />
                      </View>
                      <TextInput
                        value={exp.bullets}
                        onChangeText={(v) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            experience: p.experience.map((item) =>
                              item.id === exp.id
                                ? { ...item, bullets: v }
                                : item
                            ),
                          }))
                        }
                        multiline
                        numberOfLines={3}
                        textAlignVertical="top"
                        placeholder={t("cv_bullets_placeholder")}
                        placeholderTextColor="#a1a1aa"
                        className="bg-white dark:bg-zinc-900 rounded-lg p-2.5 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 min-h-[76px] text-start"
                      />
                    </View>
                  ))}
                  <TouchableOpacity
                    onPress={() =>
                      updateActiveProfile((p) => ({
                        ...p,
                        experience: [
                          ...p.experience,
                          {
                            id: `exp_${Date.now()}`,
                            role: "",
                            company: "",
                            location: "",
                            startDate: "",
                            endDate: "",
                            current: false,
                            bullets: "",
                          },
                        ],
                      }))
                    }
                    className="flex-row items-center justify-center py-2.5 rounded-xl border border-dashed border-blue-400 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/30"
                  >
                    <Plus size={16} color={accentColor} />
                    <Text className="text-xs font-bold text-blue-600 dark:text-blue-400 ms-1.5">
                      {t("cv_add_experience")}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Education */}
            <View className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 mb-3 overflow-hidden">
              {renderAccordionHeader(
                "education",
                t("cv_section_education"),
                <GraduationCap size={16} color={accentColor} />,
                activeProfile.education.length
              )}
              {expanded.education && (
                <View className="px-4 pb-4 border-t border-zinc-100 dark:border-zinc-800 pt-3 gap-3">
                  {activeProfile.education.map((edu, idx) => (
                    <View
                      key={edu.id}
                      className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 gap-2"
                    >
                      <View className="flex-row items-center justify-between">
                        <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                          #{idx + 1}
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            updateActiveProfile((p) => ({
                              ...p,
                              education: p.education.filter(
                                (item) => item.id !== edu.id
                              ),
                            }))
                          }
                        >
                          <Trash2 size={16} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                      <TextInput
                        value={edu.degree}
                        onChangeText={(v) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            education: p.education.map((item) =>
                              item.id === edu.id ? { ...item, degree: v } : item
                            ),
                          }))
                        }
                        placeholder={t("cv_degree_placeholder")}
                        placeholderTextColor="#a1a1aa"
                        className="bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                      />
                      <TextInput
                        value={edu.institution}
                        onChangeText={(v) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            education: p.education.map((item) =>
                              item.id === edu.id
                                ? { ...item, institution: v }
                                : item
                            ),
                          }))
                        }
                        placeholder={t("cv_institution_placeholder")}
                        placeholderTextColor="#a1a1aa"
                        className="bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                      />
                      <View className="flex-row gap-2">
                        <TextInput
                          value={edu.startDate}
                          onChangeText={(v) =>
                            updateActiveProfile((p) => ({
                              ...p,
                              education: p.education.map((item) =>
                                item.id === edu.id
                                  ? { ...item, startDate: v }
                                  : item
                              ),
                            }))
                          }
                          placeholder={t("cv_start_date")}
                          placeholderTextColor="#a1a1aa"
                          className="flex-1 bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                        />
                        <TextInput
                          value={edu.endDate}
                          onChangeText={(v) =>
                            updateActiveProfile((p) => ({
                              ...p,
                              education: p.education.map((item) =>
                                item.id === edu.id
                                  ? { ...item, endDate: v }
                                  : item
                              ),
                            }))
                          }
                          placeholder={t("cv_end_date")}
                          placeholderTextColor="#a1a1aa"
                          className="flex-1 bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                        />
                      </View>
                    </View>
                  ))}
                  <TouchableOpacity
                    onPress={() =>
                      updateActiveProfile((p) => ({
                        ...p,
                        education: [
                          ...p.education,
                          {
                            id: `edu_${Date.now()}`,
                            degree: "",
                            institution: "",
                            location: "",
                            startDate: "",
                            endDate: "",
                            details: "",
                          },
                        ],
                      }))
                    }
                    className="flex-row items-center justify-center py-2.5 rounded-xl border border-dashed border-blue-400 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/30"
                  >
                    <Plus size={16} color={accentColor} />
                    <Text className="text-xs font-bold text-blue-600 dark:text-blue-400 ms-1.5">
                      {t("cv_add_education")}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Skills */}
            <View className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 mb-3 overflow-hidden">
              {renderAccordionHeader(
                "skills",
                t("cv_section_skills"),
                <Wrench size={16} color={accentColor} />,
                activeProfile.skills.length
              )}
              {expanded.skills && (
                <View className="px-4 pb-4 border-t border-zinc-100 dark:border-zinc-800 pt-3 gap-3">
                  <View className="flex-row gap-2">
                    <TextInput
                      value={skillInput}
                      onChangeText={setSkillInput}
                      onSubmitEditing={handleAddSkills}
                      placeholder={t("cv_skills_placeholder")}
                      placeholderTextColor="#a1a1aa"
                      className="flex-1 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                    />
                    <TouchableOpacity
                      onPress={handleAddSkills}
                      className="px-4 rounded-xl bg-blue-600 dark:bg-blue-500 items-center justify-center"
                    >
                      <Plus size={18} color="#ffffff" />
                    </TouchableOpacity>
                  </View>
                  {activeProfile.skills.length > 0 && (
                    <View className="flex-row flex-wrap gap-2">
                      {activeProfile.skills.map((skill) => (
                        <TouchableOpacity
                          key={skill}
                          onPress={() =>
                            updateActiveProfile((p) => ({
                              ...p,
                              skills: p.skills.filter((s) => s !== skill),
                            }))
                          }
                          className="flex-row items-center px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
                        >
                          <Text className="text-xs font-medium text-zinc-800 dark:text-zinc-200 me-1.5">
                            {skill}
                          </Text>
                          <X size={12} color="#71717a" />
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </View>

            {/* Projects */}
            <View className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 mb-3 overflow-hidden">
              {renderAccordionHeader(
                "projects",
                t("cv_section_projects"),
                <FolderKanban size={16} color={accentColor} />,
                activeProfile.projects.length
              )}
              {expanded.projects && (
                <View className="px-4 pb-4 border-t border-zinc-100 dark:border-zinc-800 pt-3 gap-3">
                  {activeProfile.projects.map((proj, idx) => (
                    <View
                      key={proj.id}
                      className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 gap-2"
                    >
                      <View className="flex-row items-center justify-between">
                        <Text className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                          #{idx + 1}
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            updateActiveProfile((p) => ({
                              ...p,
                              projects: p.projects.filter(
                                (item) => item.id !== proj.id
                              ),
                            }))
                          }
                        >
                          <Trash2 size={16} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                      <TextInput
                        value={proj.name}
                        onChangeText={(v) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            projects: p.projects.map((item) =>
                              item.id === proj.id ? { ...item, name: v } : item
                            ),
                          }))
                        }
                        placeholder={t("cv_project_name")}
                        placeholderTextColor="#a1a1aa"
                        className="bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                      />
                      <TextInput
                        value={proj.url}
                        onChangeText={(v) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            projects: p.projects.map((item) =>
                              item.id === proj.id ? { ...item, url: v } : item
                            ),
                          }))
                        }
                        placeholder="URL (https://...)"
                        autoCapitalize="none"
                        placeholderTextColor="#a1a1aa"
                        className="bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                      />
                      <TextInput
                        value={proj.description}
                        onChangeText={(v) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            projects: p.projects.map((item) =>
                              item.id === proj.id
                                ? { ...item, description: v }
                                : item
                            ),
                          }))
                        }
                        multiline
                        placeholder={t("cv_project_desc")}
                        placeholderTextColor="#a1a1aa"
                        className="bg-white dark:bg-zinc-900 rounded-lg p-2.5 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 min-h-[60px] text-start"
                      />
                    </View>
                  ))}
                  <TouchableOpacity
                    onPress={() =>
                      updateActiveProfile((p) => ({
                        ...p,
                        projects: [
                          ...p.projects,
                          {
                            id: `proj_${Date.now()}`,
                            name: "",
                            role: "",
                            url: "",
                            description: "",
                          },
                        ],
                      }))
                    }
                    className="flex-row items-center justify-center py-2.5 rounded-xl border border-dashed border-blue-400 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/30"
                  >
                    <Plus size={16} color={accentColor} />
                    <Text className="text-xs font-bold text-blue-600 dark:text-blue-400 ms-1.5">
                      {t("cv_add_project")}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Certifications */}
            <View className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 mb-3 overflow-hidden">
              {renderAccordionHeader(
                "certifications",
                t("cv_section_certifications"),
                <Award size={16} color={accentColor} />,
                activeProfile.certifications.length
              )}
              {expanded.certifications && (
                <View className="px-4 pb-4 border-t border-zinc-100 dark:border-zinc-800 pt-3 gap-2.5">
                  {activeProfile.certifications.map((cert) => (
                    <View
                      key={cert.id}
                      className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 gap-2"
                    >
                      <View className="flex-row items-center gap-2">
                        <TextInput
                          value={cert.name}
                          onChangeText={(v) =>
                            updateActiveProfile((p) => ({
                              ...p,
                              certifications: p.certifications.map((c) =>
                                c.id === cert.id ? { ...c, name: v } : c
                              ),
                            }))
                          }
                          placeholder={t("cv_cert_name")}
                          placeholderTextColor="#a1a1aa"
                          className="flex-1 bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                        />
                        <TouchableOpacity
                          onPress={() =>
                            updateActiveProfile((p) => ({
                              ...p,
                              certifications: p.certifications.filter(
                                (c) => c.id !== cert.id
                              ),
                            }))
                          }
                        >
                          <Trash2 size={16} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                      <View className="flex-row gap-2">
                        <TextInput
                          value={cert.issuer}
                          onChangeText={(v) =>
                            updateActiveProfile((p) => ({
                              ...p,
                              certifications: p.certifications.map((c) =>
                                c.id === cert.id ? { ...c, issuer: v } : c
                              ),
                            }))
                          }
                          placeholder={t("cv_cert_issuer")}
                          placeholderTextColor="#a1a1aa"
                          className="flex-1 bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                        />
                        <TextInput
                          value={cert.date}
                          onChangeText={(v) =>
                            updateActiveProfile((p) => ({
                              ...p,
                              certifications: p.certifications.map((c) =>
                                c.id === cert.id ? { ...c, date: v } : c
                              ),
                            }))
                          }
                          placeholder="2026"
                          placeholderTextColor="#a1a1aa"
                          className="w-24 bg-white dark:bg-zinc-900 rounded-lg px-3 py-2 text-xs text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                        />
                      </View>
                    </View>
                  ))}
                  <TouchableOpacity
                    onPress={() =>
                      updateActiveProfile((p) => ({
                        ...p,
                        certifications: [
                          ...p.certifications,
                          {
                            id: `cert_${Date.now()}`,
                            name: "",
                            issuer: "",
                            date: "",
                          },
                        ],
                      }))
                    }
                    className="flex-row items-center justify-center py-2.5 rounded-xl border border-dashed border-blue-400 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/30"
                  >
                    <Plus size={16} color={accentColor} />
                    <Text className="text-xs font-bold text-blue-600 dark:text-blue-400 ms-1.5">
                      {t("cv_add_certification")}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Languages */}
            <View className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 mb-3 overflow-hidden">
              {renderAccordionHeader(
                "languages",
                t("cv_section_languages"),
                <Globe size={16} color={accentColor} />,
                activeProfile.languages.length
              )}
              {expanded.languages && (
                <View className="px-4 pb-4 border-t border-zinc-100 dark:border-zinc-800 pt-3 gap-2.5">
                  {activeProfile.languages.map((lang) => (
                    <View key={lang.id} className="flex-row items-center gap-2">
                      <TextInput
                        value={lang.name}
                        onChangeText={(v) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            languages: p.languages.map((l) =>
                              l.id === lang.id ? { ...l, name: v } : l
                            ),
                          }))
                        }
                        placeholder={t("cv_language_name")}
                        placeholderTextColor="#a1a1aa"
                        className="flex-1 bg-zinc-50 dark:bg-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                      />
                      <TextInput
                        value={lang.level}
                        onChangeText={(v) =>
                          updateActiveProfile((p) => ({
                            ...p,
                            languages: p.languages.map((l) =>
                              l.id === lang.id ? { ...l, level: v } : l
                            ),
                          }))
                        }
                        placeholder={t("cv_language_level")}
                        placeholderTextColor="#a1a1aa"
                        className="flex-1 bg-zinc-50 dark:bg-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
                      />
                      <TouchableOpacity
                        onPress={() =>
                          updateActiveProfile((p) => ({
                            ...p,
                            languages: p.languages.filter(
                              (l) => l.id !== lang.id
                            ),
                          }))
                        }
                      >
                        <Trash2 size={16} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  ))}
                  <TouchableOpacity
                    onPress={() =>
                      updateActiveProfile((p) => ({
                        ...p,
                        languages: [
                          ...p.languages,
                          { id: `lang_${Date.now()}`, name: "", level: "" },
                        ],
                      }))
                    }
                    className="flex-row items-center justify-center py-2.5 rounded-xl border border-dashed border-blue-400 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/30"
                  >
                    <Plus size={16} color={accentColor} />
                    <Text className="text-xs font-bold text-blue-600 dark:text-blue-400 ms-1.5">
                      {t("cv_add_language")}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Section Order & Custom Titles */}
            <View className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 mb-3 overflow-hidden">
              {renderAccordionHeader(
                "order",
                t("cv_reorder_sections"),
                <ListOrdered size={16} color={accentColor} />
              )}
              {expanded.order && (
                <View className="px-4 pb-4 border-t border-zinc-100 dark:border-zinc-800 pt-3 gap-2">
                  {(activeProfile.sectionOrder || DEFAULT_SECTION_ORDER).map(
                    (key: CvSectionKey, idx: number, arr: CvSectionKey[]) => (
                      <View
                        key={key}
                        className="flex-row items-center bg-zinc-50 dark:bg-zinc-800/70 rounded-xl px-3 py-2 border border-zinc-200 dark:border-zinc-700"
                      >
                        <TextInput
                          value={
                            activeProfile.sectionTitles?.[key] ?? pdfLabels[key]
                          }
                          onChangeText={(v) =>
                            updateActiveProfile((p) => ({
                              ...p,
                              sectionTitles: {
                                ...p.sectionTitles,
                                [key]: v,
                              },
                            }))
                          }
                          className="flex-1 text-xs font-semibold text-zinc-900 dark:text-white me-2 text-start"
                        />
                        <TouchableOpacity
                          disabled={idx === 0}
                          onPress={() => moveSection(key, -1)}
                          className="p-1.5"
                          style={{ opacity: idx === 0 ? 0.3 : 1 }}
                        >
                          <ArrowUp size={15} color="#71717a" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          disabled={idx === arr.length - 1}
                          onPress={() => moveSection(key, 1)}
                          className="p-1.5"
                          style={{ opacity: idx === arr.length - 1 ? 0.3 : 1 }}
                        >
                          <ArrowDown size={15} color="#71717a" />
                        </TouchableOpacity>
                      </View>
                    )
                  )}
                </View>
              )}
            </View>
          </ScrollView>
        )}

        {/* TAB: COVER LETTER */}
        {activeTab === "cover" && (
          <CoverLetterTab
            profile={activeProfile}
            accentColor={accentColor}
            pdfLabels={pdfLabels}
            onUpdate={updateActiveProfile}
          />
        )}

        {/* TAB: SUPPORTS */}
        {activeTab === "supports" && (
          <SupportsTab
            profile={activeProfile}
            accentColor={accentColor}
            pdfLabels={pdfLabels}
            onUpdate={updateActiveProfile}
            onMoveDoc={moveSupportDoc}
          />
        )}

        {/* TAB 2: TEMPLATES */}
        {activeTab === "templates" && (
          <ScrollView
            className="flex-1 px-4 pt-4"
            contentContainerStyle={{ paddingBottom: 48 }}
          >
            <View className="flex-row items-center mb-2 px-1">
              <ShieldCheck size={16} color="#10b981" />
              <Text className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 ms-1.5">
                {t("cv_group_ats")}
              </Text>
            </View>
            <View className="gap-2.5 mb-5">
              {TEMPLATE_META.filter((m) => m.ats).map((tpl) => {
                const selected = activeProfile.templateId === tpl.id;
                return (
                  <TouchableOpacity
                    key={tpl.id}
                    onPress={() =>
                      updateActiveProfile((p) => ({ ...p, templateId: tpl.id }))
                    }
                    className={`p-4 rounded-2xl border ${selected
                        ? "bg-blue-50/70 dark:bg-blue-950/40 border-blue-600 dark:border-blue-400"
                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                      }`}
                  >
                    <View className="flex-row items-center justify-between mb-1">
                      <Text className="text-sm font-bold text-zinc-900 dark:text-white text-start">
                        {t(tpl.nameKey)}
                      </Text>
                      {selected && <Check size={18} color={accentColor} />}
                    </View>
                    <Text className="text-xs text-zinc-600 dark:text-zinc-400 text-start">
                      {t(tpl.descKey)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View className="flex-row items-center mb-2 px-1">
              <Palette size={16} color={accentColor} />
              <Text className="text-xs font-black uppercase tracking-wider text-blue-700 dark:text-blue-400 ms-1.5">
                {t("cv_group_visual")}
              </Text>
            </View>
            <View className="gap-2.5 mb-4">
              {TEMPLATE_META.filter((m) => !m.ats).map((tpl) => {
                const selected = activeProfile.templateId === tpl.id;
                return (
                  <TouchableOpacity
                    key={tpl.id}
                    onPress={() =>
                      updateActiveProfile((p) => ({ ...p, templateId: tpl.id }))
                    }
                    className={`p-4 rounded-2xl border ${selected
                        ? "bg-blue-50/70 dark:bg-blue-950/40 border-blue-600 dark:border-blue-400"
                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                      }`}
                  >
                    <View className="flex-row items-center justify-between mb-1">
                      <Text className="text-sm font-bold text-zinc-900 dark:text-white text-start">
                        {t(tpl.nameKey)}
                      </Text>
                      {selected && <Check size={18} color={accentColor} />}
                    </View>
                    <Text className="text-xs text-zinc-600 dark:text-zinc-400 text-start">
                      {t(tpl.descKey)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {isVisual && (
              <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800">
                <Text className="text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-3 text-start">
                  {t("cv_accent_color")}
                </Text>
                <View className="flex-row gap-3">
                  {VISUAL_ACCENT_PRESETS.map((hex) => {
                    const active = activeProfile.accentColor === hex;
                    return (
                      <TouchableOpacity
                        key={hex}
                        onPress={() =>
                          updateActiveProfile((p) => ({
                            ...p,
                            accentColor: hex,
                          }))
                        }
                        style={{ backgroundColor: hex }}
                        className="w-9 h-9 rounded-full items-center justify-center"
                      >
                        {active && <Check size={16} color="#ffffff" />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}
          </ScrollView>
        )}

        {/* TAB 3: EXPORT & ATS */}
        {activeTab === "export" && (
          <ScrollView
            className="flex-1 px-4 pt-4"
            contentContainerStyle={{ paddingBottom: 48 }}
          >
            <View className="bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-zinc-200 dark:border-zinc-800 mb-4">
              <Text className="text-base font-black text-zinc-900 dark:text-white mb-1 text-start">
                {activeProfile.personal.fullName.trim() ||
                  activeProfile.profileName}
              </Text>
              <Text className="text-xs text-zinc-500 dark:text-zinc-400 mb-4 text-start">
                {isVisual ? t("cv_badge_visual") : t("cv_badge_ats")} ·{" "}
                {t("cv_free_no_watermark")}
              </Text>

              <TouchableOpacity
                disabled={exporting}
                onPress={handleExportPdf}
                className="flex-row items-center justify-center py-3.5 rounded-xl bg-blue-600 dark:bg-blue-500 mb-3"
                style={{ opacity: exporting ? 0.6 : 1 }}
              >
                <Download size={18} color="#ffffff" />
                <Text className="text-sm font-bold text-white ms-2">
                  {exporting ? t("cv_generating_pdf") : t("cv_export_pdf")}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setAtsModalOpen(true)}
                className="flex-row items-center justify-center py-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
              >
                <Eye size={17} color={accentColor} />
                <Text className="text-sm font-bold text-zinc-900 dark:text-white ms-2">
                  {t("cv_ats_preview_btn")} ({atsResult.score}%)
                </Text>
              </TouchableOpacity>
            </View>

            <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 gap-2.5">
              <Text className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 text-start">
                {t("cv_backup_section")}
              </Text>
              <TouchableOpacity
                onPress={handleBackupJson}
                className="flex-row items-center py-3 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
              >
                <Download size={17} color={accentColor} />
                <Text className="text-sm font-semibold text-zinc-900 dark:text-white ms-3">
                  {t("cv_backup_json")}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleRestoreJson}
                className="flex-row items-center py-3 px-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
              >
                <Upload size={17} color={accentColor} />
                <Text className="text-sm font-semibold text-zinc-900 dark:text-white ms-3">
                  {t("cv_restore_json")}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>

      {/* Profiles Manager Modal */}
      <Modal
        visible={profilesModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setProfilesModalOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 justify-end bg-black/50"
        >
          <View className="bg-white dark:bg-zinc-900 rounded-t-3xl p-5 pb-14 max-h-[85%]">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-base font-black text-zinc-900 dark:text-white">
                {t("cv_my_profiles")}
              </Text>
              <TouchableOpacity
                onPress={() => setProfilesModalOpen(false)}
                className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
              >
                <X size={16} color="#71717a" />
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-2 mb-4">
              <TextInput
                value={newProfileName}
                onChangeText={setNewProfileName}
                placeholder={t("cv_new_profile_placeholder")}
                placeholderTextColor="#a1a1aa"
                returnKeyType="done"
                onSubmitEditing={() => {
                  if (!newProfileName.trim()) return;
                  createProfile(newProfileName);
                  setNewProfileName("");
                  setProfilesModalOpen(false);
                }}
                className="flex-1 bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-start"
              />
              <TouchableOpacity
                onPress={() => {
                  if (!newProfileName.trim()) return;
                  createProfile(newProfileName);
                  setNewProfileName("");
                  setProfilesModalOpen(false);
                }}
                className="px-4 rounded-xl bg-blue-600 dark:bg-blue-500 items-center justify-center"
              >
                <Plus size={18} color="#ffffff" />
              </TouchableOpacity>
            </View>

            <ScrollView className="max-h-72" keyboardShouldPersistTaps="handled">
              {profiles.map((p) => {
                const isCurrent = p.id === activeProfile.id;
                return (
                  <View
                    key={p.id}
                    className={`flex-row items-center justify-between p-3 rounded-xl mb-2 border ${isCurrent
                        ? "bg-blue-50 dark:bg-blue-950/40 border-blue-500"
                        : "bg-zinc-50 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700"
                      }`}
                  >
                    <TouchableOpacity
                      onPress={() => {
                        selectProfile(p.id);
                        setProfilesModalOpen(false);
                      }}
                      className="flex-1 me-2"
                    >
                      <Text className="text-sm font-bold text-zinc-900 dark:text-white text-start">
                        {p.profileName}
                      </Text>
                      {Boolean(p.personal.fullName) && (
                        <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-start">
                          {p.personal.fullName}
                        </Text>
                      )}
                    </TouchableOpacity>
                    <View className="flex-row items-center gap-2">
                      <TouchableOpacity
                        onPress={() => duplicateProfile(p.id, t("cv_copy"))}
                        className="p-2 rounded-lg bg-white dark:bg-zinc-900"
                      >
                        <Copy size={15} color="#71717a" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={t("cv_delete_confirm_title")}
                        onPress={() =>
                          Alert.alert(
                            t("cv_delete_confirm_title"),
                            t("cv_delete_confirm_msg", { name: p.profileName }),
                            [
                              { text: t("cv_cancel"), style: "cancel" },
                              {
                                text: t("cv_delete_btn"),
                                style: "destructive",
                                onPress: () =>
                                  deleteProfile(
                                    p.id,
                                    t("cv_default_profile_name")
                                  ),
                              },
                            ]
                          )
                        }
                        className="p-2 rounded-lg bg-white dark:bg-zinc-900"
                      >
                        <Trash2 size={15} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ATS Preview Modal */}
      <AtsPreviewModal
        visible={atsModalOpen}
        onClose={() => setAtsModalOpen(false)}
        result={atsResult}
      />

      {/* Shared Settings Modal */}
      <SettingsModal4All
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        appName={t("cv_app_name")}
        appSlug="cv-4all"
        appVersion="1.0.0"
        accentColor={accentColor}
        i18nInstance={i18n}
      />
    </SafeAreaView>
  );
}

