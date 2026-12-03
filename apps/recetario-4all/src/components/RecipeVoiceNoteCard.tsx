import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { useTranslation } from "react-i18next";
import {
  useAudioRecorder,
  useAudioPlayer,
  useAudioPlayerStatus,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
} from "expo-audio";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Mic, Square, Play, Pause, Share2, Trash2 } from "lucide-react-native";

interface RecipeVoiceNoteCardProps {
  voiceNoteUri?: string;
  recipeTitle?: string;
  accentColor: string;
  editable?: boolean;
  onChangeUri?: (uri: string | undefined) => void;
}

export function RecipeVoiceNoteCard({
  voiceNoteUri,
  recipeTitle,
  accentColor,
  editable = false,
  onChangeUri,
}: RecipeVoiceNoteCardProps) {
  const { t } = useTranslation();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const player = useAudioPlayer(voiceNoteUri || null);
  const playerStatus = useAudioPlayerStatus(player);

  useEffect(() => {
    if (!isRecording || isPaused) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [isRecording, isPaused]);

  const formatElapsed = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  const beginRecording = async () => {
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(t("rec_app_name"), t("rec_voice_perm_denied"));
        return;
      }
      if (playerStatus.playing) player.pause();
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setElapsedSec(0);
      setIsPaused(false);
      setIsRecording(true);
    } catch {
      setIsRecording(false);
      setIsPaused(false);
      Alert.alert(t("rec_app_name"), t("rec_voice_error"));
    }
  };

  const handlePauseResume = () => {
    try {
      if (isPaused) {
        recorder.record();
        setIsPaused(false);
      } else {
        recorder.pause();
        setIsPaused(true);
      }
    } catch {
      // Fallback if device refuses pause
    }
  };

  const handleStartRecording = () => {
    if (voiceNoteUri) {
      Alert.alert(t("rec_voice_overwrite_title"), t("rec_voice_overwrite_msg"), [
        { text: t("rec_cancel"), style: "cancel" },
        {
          text: t("rec_voice_record"),
          style: "destructive",
          onPress: () => {
            beginRecording();
          },
        },
      ]);
      return;
    }
    beginRecording();
  };

  const handleStopRecording = async () => {
    try {
      await recorder.stop();
      setIsRecording(false);
      setIsPaused(false);
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
      const tempUri = recorder.uri;
      if (!tempUri) return;
      const audioDir = `${FileSystem.documentDirectory}recipe-audio/`;
      const info = await FileSystem.getInfoAsync(audioDir);
      if (!info.exists) {
        await FileSystem.makeDirectoryAsync(audioDir, { intermediates: true });
      }
      const dest = `${audioDir}voice_${Date.now()}.m4a`;
      await FileSystem.copyAsync({ from: tempUri, to: dest });
      if (voiceNoteUri && voiceNoteUri !== dest) {
        FileSystem.deleteAsync(voiceNoteUri, { idempotent: true }).catch(() => {});
      }
      onChangeUri?.(dest);
    } catch {
      setIsRecording(false);
      Alert.alert(t("rec_app_name"), t("rec_voice_error"));
    }
  };

  const handleTogglePlay = () => {
    if (!voiceNoteUri) return;
    if (playerStatus.playing) {
      player.pause();
    } else {
      if (
        playerStatus.duration > 0 &&
        playerStatus.currentTime >= playerStatus.duration - 0.1
      ) {
        player.seekTo(0);
      }
      player.play();
    }
  };

  const handleShareAudio = async () => {
    if (!voiceNoteUri) return;
    try {
      const safeName = (recipeTitle || "Receta")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9_\-\s]/g, "")
        .trim()
        .replace(/\s+/g, "_") || "Receta";
      const namedTarget = `${FileSystem.cacheDirectory}${safeName}_Audio.m4a`;
      await FileSystem.deleteAsync(namedTarget, { idempotent: true });
      await FileSystem.copyAsync({ from: voiceNoteUri, to: namedTarget });
      await Sharing.shareAsync(namedTarget, {
        mimeType: "audio/mp4",
        dialogTitle: `${recipeTitle || t("rec_voice_title")} (Audio)`,
      });
    } catch {
      Alert.alert(t("rec_app_name"), t("rec_export_error"));
    }
  };

  const handleDelete = async () => {
    if (playerStatus.playing) player.pause();
    if (voiceNoteUri) {
      try {
        await FileSystem.deleteAsync(voiceNoteUri, { idempotent: true });
      } catch {
        // Ignore
      }
    }
    onChangeUri?.(undefined);
  };

  if (!editable && !voiceNoteUri) return null;

  return (
    <View className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 border border-zinc-200 dark:border-zinc-800 mb-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1 me-2">
          <View className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 items-center justify-center me-2.5">
            <Mic size={16} color={isRecording ? "#ef4444" : accentColor} />
          </View>
          <View className="flex-1">
            <Text className="text-xs font-bold text-zinc-900 dark:text-white text-start">
              {t("rec_voice_title")}
            </Text>
            <Text className="text-[11px] text-zinc-500 dark:text-zinc-400 text-start">
              {isRecording
                ? `${isPaused ? t("rec_voice_paused") : t("rec_voice_recording")} ${formatElapsed(elapsedSec)}`
                : voiceNoteUri
                  ? t("rec_voice_ready")
                  : t("rec_voice_hint")}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-1.5">
          {voiceNoteUri && !isRecording && (
            <>
              <TouchableOpacity
                onPress={handleTogglePlay}
                className="w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 items-center justify-center"
              >
                {playerStatus.playing ? (
                  <Pause size={15} color="#ffffff" />
                ) : (
                  <Play size={15} color="#ffffff" />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleShareAudio}
                className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
              >
                <Share2 size={15} color={accentColor} />
              </TouchableOpacity>
              {editable && (
                <TouchableOpacity
                  onPress={handleDelete}
                  className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 items-center justify-center"
                >
                  <Trash2 size={15} color="#ef4444" />
                </TouchableOpacity>
              )}
            </>
          )}

          {editable && isRecording && (
            <TouchableOpacity
              onPress={handlePauseResume}
              className="w-9 h-9 rounded-xl bg-amber-500 items-center justify-center"
            >
              {isPaused ? (
                <Play size={15} color="#ffffff" />
              ) : (
                <Pause size={15} color="#ffffff" />
              )}
            </TouchableOpacity>
          )}

          {editable && (
            <TouchableOpacity
              onPress={isRecording ? handleStopRecording : handleStartRecording}
              className={`px-3 py-2 rounded-xl flex-row items-center ${
                isRecording
                  ? "bg-rose-600"
                  : "bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
              }`}
            >
              {isRecording ? (
                <Square size={13} color="#ffffff" />
              ) : (
                <Mic size={14} color={accentColor} />
              )}
              <Text
                className={`text-xs font-bold ms-1.5 ${
                  isRecording
                    ? "text-white"
                    : "text-zinc-800 dark:text-zinc-200"
                }`}
              >
                {isRecording ? t("rec_voice_stop") : t("rec_voice_record")}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

