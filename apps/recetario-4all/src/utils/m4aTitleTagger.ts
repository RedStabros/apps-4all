import * as FileSystem from "expo-file-system/legacy";

/**
 * Copies a recipe audio file to a cleanly named cache path without altering the
 * AAC/M4A bitstream (ensuring 100% compatibility with WhatsApp's audio uploader).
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
  await FileSystem.copyAsync({ from: sourceUri, to: targetUri });
  return targetUri;
}
