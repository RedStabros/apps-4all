const { withAppBuildGradle, withDangerousMod } = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

const MEDIA3_VERSION = "1.11.1";

const VIDEO_COMPRESSOR_MODULE_KT = `package com.apps4all.videosligeros4all

import android.content.ContentValues
import android.content.Intent
import android.graphics.Bitmap
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.os.StatFs
import android.provider.MediaStore
import android.provider.OpenableColumns
import android.view.WindowManager
import androidx.annotation.OptIn
import androidx.media3.common.Effect
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.util.UnstableApi
import androidx.media3.effect.Presentation
import androidx.media3.transformer.Composition
import androidx.media3.transformer.DefaultEncoderFactory
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.Effects
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.ProgressHolder
import androidx.media3.transformer.Transformer
import androidx.media3.transformer.VideoEncoderSettings
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.util.concurrent.Executors

@OptIn(UnstableApi::class)
class VideoCompressorModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val mainHandler = Handler(Looper.getMainLooper())
    private val ioExecutor = Executors.newSingleThreadExecutor()
    private var activeTransformer: Transformer? = null
    private var activeOutputFile: File? = null
    private var progressRunnable: Runnable? = null

    override fun getName(): String = "VideoCompressor4All"

    @ReactMethod
    fun addListener(eventName: String) {
        // Required for RN 0.86 NativeEventEmitter
    }

    @ReactMethod
    fun removeListeners(count: Int) {
        // Required for RN 0.86 NativeEventEmitter
    }

    private fun parseUri(raw: String): Uri {
        return if (raw.startsWith("content://") || raw.startsWith("file://")) {
            Uri.parse(raw)
        } else {
            Uri.fromFile(File(raw))
        }
    }

    private fun resolveFileSize(uri: Uri): Long {
        return try {
            if (uri.scheme == "content") {
                var size = 0L
                reactContext.contentResolver.query(uri, arrayOf(OpenableColumns.SIZE), null, null, null)?.use { c ->
                    if (c.moveToFirst()) {
                        val idx = c.getColumnIndex(OpenableColumns.SIZE)
                        if (idx >= 0) size = c.getLong(idx)
                    }
                }
                if (size > 0L) size else {
                    reactContext.contentResolver.openAssetFileDescriptor(uri, "r")?.use { it.length } ?: 0L
                }
            } else {
                val p = uri.path ?: return 0L
                File(p).length()
            }
        } catch (_: Exception) {
            0L
        }
    }

    private fun setKeepScreenOn(enabled: Boolean) {
        mainHandler.post {
            try {
                val window = reactContext.currentActivity?.window ?: return@post
                if (enabled) {
                    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                } else {
                    window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                }
            } catch (_: Exception) {}
        }
    }

    private fun emitProgress(progress: Int, state: String) {
        try {
            val map = Arguments.createMap().apply {
                putInt("progress", progress.coerceIn(0, 100))
                putString("state", state)
            }
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit("VIDEO_COMPRESS_PROGRESS", map)
        } catch (_: Exception) {}
    }

    private fun stopProgressPolling() {
        progressRunnable?.let { mainHandler.removeCallbacks(it) }
        progressRunnable = null
    }

    @ReactMethod
    fun probeVideo(uriString: String, promise: Promise) {
        ioExecutor.execute {
            val retriever = MediaMetadataRetriever()
            try {
                val uri = parseUri(uriString)
                if (uri.scheme == "content") {
                    retriever.setDataSource(reactContext, uri)
                } else {
                    retriever.setDataSource(uri.path)
                }

                val durMs = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)?.toLongOrNull() ?: 0L
                val rawW = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH)?.toIntOrNull() ?: 1080
                val rawH = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT)?.toIntOrNull() ?: 1920
                val rot = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION)?.toIntOrNull() ?: 0
                val hasAudio = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_HAS_AUDIO) == "yes"
                val isPortraitRot = rot == 90 || rot == 270
                val width = if (isPortraitRot) rawH else rawW
                val height = if (isPortraitRot) rawW else rawH
                val fileSizeBytes = resolveFileSize(uri)

                // Extract 1 crisp thumbnail
                var thumbUri = ""
                try {
                    val bmp = retriever.getFrameAtTime(
                        (durMs * 1000L / 10L).coerceAtLeast(0L),
                        MediaMetadataRetriever.OPTION_CLOSEST_SYNC
                    )
                    if (bmp != null) {
                        val maxSide = 360f
                        val scale = minOf(maxSide / bmp.width.coerceAtLeast(1), maxSide / bmp.height.coerceAtLeast(1), 1f)
                        val scaled = if (scale < 1f) {
                            Bitmap.createScaledBitmap(
                                bmp,
                                (bmp.width * scale).toInt().coerceAtLeast(2),
                                (bmp.height * scale).toInt().coerceAtLeast(2),
                                true
                            )
                        } else bmp
                        val dir = File(reactContext.cacheDir, "vlig_thumbs").apply { mkdirs() }
                        val thumbFile = File(dir, "thumb_\${System.currentTimeMillis()}.jpg")
                        FileOutputStream(thumbFile).use { fos ->
                            scaled.compress(Bitmap.CompressFormat.JPEG, 82, fos)
                        }
                        if (scaled !== bmp) scaled.recycle()
                        bmp.recycle()
                        thumbUri = Uri.fromFile(thumbFile).toString()
                    }
                } catch (_: Exception) {}

                val res = JSONObject().apply {
                    put("durationMs", durMs)
                    put("width", width)
                    put("height", height)
                    put("fileSizeBytes", fileSizeBytes)
                    put("hasAudio", hasAudio)
                    put("thumbnailUri", thumbUri)
                }
                promise.resolve(res.toString())
            } catch (e: Exception) {
                promise.reject("PROBE_ERROR", e.message ?: "Could not inspect video", e)
            } finally {
                try { retriever.release() } catch (_: Exception) {}
            }
        }
    }

    @ReactMethod
    fun compressVideo(specJson: String, promise: Promise) {
        mainHandler.post {
            try {
                stopProgressPolling()
                activeTransformer?.cancel()
                activeTransformer = null

                val spec = JSONObject(specJson)
                val uri = parseUri(spec.getString("uri"))
                val trimStartMs = spec.optDouble("trimStartMs", 0.0).toLong().coerceAtLeast(0L)
                val trimEndMs = spec.optDouble("trimEndMs", 0.0).toLong().coerceAtLeast(0L)
                val resolution = spec.optString("resolution", "720p")
                val quality = spec.optString("quality", "balanced")
                val format = spec.optString("format", "mp4_h264")
                val muteAudio = spec.optBoolean("muteAudio", false)
                val srcWidth = spec.optInt("srcWidth", 1080).coerceAtLeast(16)
                val srcHeight = spec.optInt("srcHeight", 1920).coerceAtLeast(16)
                val isAudioOnly = format == "m4a_audio"

                val exportDir = File(reactContext.cacheDir, "vlig_exports").apply { mkdirs() }
                val freeBytes = try {
                    StatFs(exportDir.absolutePath).availableBytes
                } catch (_: Exception) {
                    Long.MAX_VALUE
                }
                if (freeBytes < 80L * 1024L * 1024L) {
                    promise.reject("ERR_INSUFFICIENT_STORAGE", "Not enough free storage space")
                    return@post
                }

                val mediaItemBuilder = MediaItem.Builder().setUri(uri)
                if (trimEndMs > trimStartMs + 200L) {
                    mediaItemBuilder.setClippingConfiguration(
                        MediaItem.ClippingConfiguration.Builder()
                            .setStartPositionMs(trimStartMs)
                            .setEndPositionMs(trimEndMs)
                            .build()
                    )
                }

                val editedBuilder = EditedMediaItem.Builder(mediaItemBuilder.build())
                if (isAudioOnly) {
                    editedBuilder.setRemoveVideo(true)
                } else {
                    if (muteAudio) {
                        editedBuilder.setRemoveAudio(true)
                    }
                    val targetShortSide = when (resolution) {
                        "480p" -> 480
                        "720p" -> 720
                        "1080p" -> 1080
                        else -> minOf(srcWidth, srcHeight)
                    }
                    val srcShortSide = minOf(srcWidth, srcHeight)
                    val videoEffects = ArrayList<Effect>()
                    if (targetShortSide < srcShortSide) {
                        // Scale proportionally preserving original aspect ratio and even dimensions
                        val ratio = targetShortSide.toFloat() / srcShortSide.toFloat()
                        val outW = (((srcWidth * ratio) / 2f).toInt() * 2).coerceAtLeast(16)
                        val outH = (((srcHeight * ratio) / 2f).toInt() * 2).coerceAtLeast(16)
                        videoEffects.add(
                            Presentation.createForWidthAndHeight(
                                outW,
                                outH,
                                Presentation.LAYOUT_SCALE_TO_FIT
                            )
                        )
                    }
                    if (videoEffects.isNotEmpty()) {
                        editedBuilder.setEffects(Effects(emptyList(), videoEffects))
                    }
                }

                val ext = if (isAudioOnly) "m4a" else "mp4"
                val outFile = File(exportDir, "vlig_\${System.currentTimeMillis()}.\$ext")
                activeOutputFile = outFile

                val transformerBuilder = Transformer.Builder(reactContext)
                    .setAudioMimeType(MimeTypes.AUDIO_AAC)

                if (!isAudioOnly) {
                    val effectiveShort = when (resolution) {
                        "480p" -> 480
                        "720p" -> 720
                        "1080p" -> 1080
                        else -> minOf(srcWidth, srcHeight)
                    }
                    val baseBitrate = when {
                        effectiveShort <= 540 -> when (quality) {
                            "light" -> 850_000
                            "balanced" -> 1_400_000
                            else -> 2_400_000
                        }
                        effectiveShort <= 800 -> when (quality) {
                            "light" -> 1_600_000
                            "balanced" -> 3_000_000
                            else -> 5_500_000
                        }
                        else -> when (quality) {
                            "light" -> 3_200_000
                            "balanced" -> 5_500_000
                            else -> 10_000_000
                        }
                    }
                    val codecMult = if (format == "mp4_hevc") 0.65 else 1.0
                    val targetBitrate = (baseBitrate * codecMult).toInt().coerceAtLeast(450_000)

                    val encoderFactory = DefaultEncoderFactory.Builder(reactContext)
                        .setRequestedVideoEncoderSettings(
                            VideoEncoderSettings.Builder()
                                .setBitrate(targetBitrate)
                                .build()
                        )
                        .build()

                    transformerBuilder
                        .setVideoMimeType(if (format == "mp4_hevc") MimeTypes.VIDEO_H265 else MimeTypes.VIDEO_H264)
                        .setEncoderFactory(encoderFactory)
                }

                var settled = false
                val transformer = transformerBuilder
                    .addListener(object : Transformer.Listener {
                        override fun onCompleted(composition: Composition, result: ExportResult) {
                            stopProgressPolling()
                            setKeepScreenOn(false)
                            activeTransformer = null
                            activeOutputFile = null
                            emitProgress(100, "completed")
                            if (!settled) {
                                settled = true
                                val res = JSONObject().apply {
                                    put("outputUri", Uri.fromFile(outFile).toString())
                                    put("filePath", outFile.absolutePath)
                                    put("fileSizeBytes", outFile.length())
                                    put("durationMs", result.durationMs)
                                }
                                promise.resolve(res.toString())
                            }
                        }

                        override fun onError(
                            composition: Composition,
                            result: ExportResult,
                            exception: ExportException
                        ) {
                            stopProgressPolling()
                            setKeepScreenOn(false)
                            activeTransformer = null
                            try { outFile.delete() } catch (_: Exception) {}
                            activeOutputFile = null
                            emitProgress(0, "error")
                            if (!settled) {
                                settled = true
                                promise.reject("COMPRESS_ERROR", exception.message ?: "Compression failed", exception)
                            }
                        }
                    })
                    .build()

                activeTransformer = transformer
                setKeepScreenOn(true)
                emitProgress(0, "running")
                transformer.start(editedBuilder.build(), outFile.absolutePath)

                val holder = ProgressHolder()
                val poll = object : Runnable {
                    override fun run() {
                        val t = activeTransformer ?: return
                        val state = t.getProgress(holder)
                        if (state == Transformer.PROGRESS_STATE_AVAILABLE) {
                            emitProgress(holder.progress, "running")
                        }
                        mainHandler.postDelayed(this, 150L)
                    }
                }
                progressRunnable = poll
                mainHandler.postDelayed(poll, 150L)
            } catch (e: Exception) {
                stopProgressPolling()
                setKeepScreenOn(false)
                activeTransformer = null
                try { activeOutputFile?.delete() } catch (_: Exception) {}
                activeOutputFile = null
                promise.reject("COMPRESS_INIT_ERROR", e.message ?: "Failed to start compression", e)
            }
        }
    }

    @ReactMethod
    fun cancelCompress(promise: Promise) {
        mainHandler.post {
            try {
                stopProgressPolling()
                setKeepScreenOn(false)
                activeTransformer?.cancel()
                activeTransformer = null
                try { activeOutputFile?.delete() } catch (_: Exception) {}
                activeOutputFile = null
                emitProgress(0, "cancelled")
                promise.resolve(true)
            } catch (e: Exception) {
                promise.reject("CANCEL_ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun getAvailableStorageBytes(promise: Promise) {
        ioExecutor.execute {
            try {
                val stat = StatFs(reactContext.cacheDir.absolutePath)
                promise.resolve(stat.availableBytes.toDouble())
            } catch (_: Exception) {
                promise.resolve(-1.0)
            }
        }
    }

    @ReactMethod
    fun saveToGallery(fileUri: String, displayName: String, promise: Promise) {
        ioExecutor.execute {
            try {
                val srcPath = if (fileUri.startsWith("file://")) Uri.parse(fileUri).path else fileUri
                val srcFile = File(srcPath ?: throw IllegalArgumentException("Invalid file URI"))
                if (!srcFile.exists()) {
                    promise.reject("SAVE_NOT_FOUND", "Compressed file not found")
                    return@execute
                }

                val isAudio = srcFile.name.endsWith(".m4a", ignoreCase = true) ||
                    displayName.endsWith(".m4a", ignoreCase = true)
                val ext = if (isAudio) ".m4a" else ".mp4"
                val safeName = if (displayName.endsWith(ext, ignoreCase = true)) displayName else "\$displayName\$ext"

                val values = ContentValues().apply {
                    if (isAudio) {
                        put(MediaStore.Audio.Media.DISPLAY_NAME, safeName)
                        put(MediaStore.Audio.Media.MIME_TYPE, "audio/mp4")
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                            put(MediaStore.Audio.Media.RELATIVE_PATH, Environment.DIRECTORY_MUSIC + "/Videos Ligeros 4All")
                            put(MediaStore.Audio.Media.IS_PENDING, 1)
                        }
                    } else {
                        put(MediaStore.Video.Media.DISPLAY_NAME, safeName)
                        put(MediaStore.Video.Media.MIME_TYPE, "video/mp4")
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                            put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/Videos Ligeros 4All")
                            put(MediaStore.Video.Media.IS_PENDING, 1)
                        }
                    }
                }

                val resolver = reactContext.contentResolver
                val collectionUri = if (isAudio) {
                    MediaStore.Audio.Media.EXTERNAL_CONTENT_URI
                } else {
                    MediaStore.Video.Media.EXTERNAL_CONTENT_URI
                }
                val destUri = resolver.insert(collectionUri, values)
                    ?: throw IllegalStateException("Could not create MediaStore entry")

                resolver.openOutputStream(destUri)?.use { out ->
                    FileInputStream(srcFile).use { input ->
                        input.copyTo(out)
                    }
                } ?: throw IllegalStateException("Could not open output stream")

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    val finishValues = ContentValues().apply {
                        put(MediaStore.Video.Media.IS_PENDING, 0)
                    }
                    resolver.update(destUri, finishValues, null, null)
                }

                promise.resolve(destUri.toString())
            } catch (e: Exception) {
                promise.reject("SAVE_GALLERY_ERROR", e.message ?: "Failed to save file", e)
            }
        }
    }

    @ReactMethod
    fun checkUrisExist(urisJson: String, promise: Promise) {
        ioExecutor.execute {
            try {
                val arr = JSONArray(urisJson)
                val missing = JSONArray()
                for (i in 0 until arr.length()) {
                    val uriStr = arr.optString(i, "")
                    if (uriStr.isBlank()) continue
                    val exists = try {
                        if (uriStr.startsWith("content://")) {
                            val afd = reactContext.contentResolver.openAssetFileDescriptor(Uri.parse(uriStr), "r")
                            if (afd != null) {
                                afd.close()
                                true
                            } else {
                                false
                            }
                        } else {
                            val p = if (uriStr.startsWith("file://")) Uri.parse(uriStr).path else uriStr
                            p != null && File(p).exists()
                        }
                    } catch (_: Exception) {
                        false
                    }
                    if (!exists) missing.put(uriStr)
                }
                promise.resolve(missing.toString())
            } catch (_: Exception) {
                promise.resolve("[]")
            }
        }
    }

    @ReactMethod
    fun openMediaUri(uriString: String, mimeType: String, promise: Promise) {
        mainHandler.post {
            try {
                val uri = parseUri(uriString)
                val intent = Intent(Intent.ACTION_VIEW).apply {
                    setDataAndType(uri, mimeType)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                reactContext.startActivity(intent)
                promise.resolve(true)
            } catch (e: Exception) {
                promise.reject("OPEN_MEDIA_ERROR", e.message ?: "Could not open media", e)
            }
        }
    }

    @ReactMethod
    fun shareMediaUri(uriString: String, mimeType: String, title: String, promise: Promise) {
        mainHandler.post {
            try {
                val uri = parseUri(uriString)
                val sendIntent = Intent(Intent.ACTION_SEND).apply {
                    type = mimeType
                    putExtra(Intent.EXTRA_STREAM, uri)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                val chooser = Intent.createChooser(sendIntent, title).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                reactContext.startActivity(chooser)
                promise.resolve(true)
            } catch (e: Exception) {
                promise.reject("SHARE_MEDIA_ERROR", e.message ?: "Could not share media", e)
            }
        }
    }

    @ReactMethod
    fun clearTempCache(promise: Promise) {
        ioExecutor.execute {
            try {
                File(reactContext.cacheDir, "vlig_thumbs").deleteRecursively()
                File(reactContext.cacheDir, "vlig_exports").deleteRecursively()
                promise.resolve(true)
            } catch (e: Exception) {
                promise.reject("CACHE_ERROR", e.message, e)
            }
        }
    }
}
`;

const VIDEO_COMPRESSOR_PACKAGE_KT = `package com.apps4all.videosligeros4all

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class VideoCompressorPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(VideoCompressorModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
`;

function withVideoCompressor(config) {
  config = withAppBuildGradle(config, (cfg) => {
    let contents = cfg.modResults.contents;
    if (!contents.includes("buildStagingDirectory")) {
      contents = contents.replace(
        /android\s*\{/,
        `android {
    externalNativeBuild {
        cmake {
            buildStagingDirectory = new File(System.getProperty("java.io.tmpdir"), "vl4_cxx")
        }
    }`
      );
    }
    if (!contents.includes("androidx.media3:media3-transformer")) {
      contents = contents.replace(
        /dependencies\s*\{/,
        `dependencies {
    implementation("androidx.media3:media3-transformer:${MEDIA3_VERSION}")
    implementation("androidx.media3:media3-effect:${MEDIA3_VERSION}")
    implementation("androidx.media3:media3-common:${MEDIA3_VERSION}")`
      );
      cfg.modResults.contents = contents;
    }
    return cfg;
  });

  config = withDangerousMod(config, [
    "android",
    async (cfg) => {
      const pkgDir = path.join(
        cfg.modRequest.platformProjectRoot,
        "app",
        "src",
        "main",
        "java",
        "com",
        "apps4all",
        "videosligeros4all"
      );
      fs.mkdirSync(pkgDir, { recursive: true });
      fs.writeFileSync(
        path.join(pkgDir, "VideoCompressorModule.kt"),
        VIDEO_COMPRESSOR_MODULE_KT,
        "utf8"
      );
      fs.writeFileSync(
        path.join(pkgDir, "VideoCompressorPackage.kt"),
        VIDEO_COMPRESSOR_PACKAGE_KT,
        "utf8"
      );

      const mainAppPath = path.join(pkgDir, "MainApplication.kt");
      if (fs.existsSync(mainAppPath)) {
        let appKt = fs.readFileSync(mainAppPath, "utf8");
        if (!appKt.includes("VideoCompressorPackage()")) {
          appKt = appKt.replace(
            /PackageList\(this\)\.packages\.apply\s*\{/,
            `PackageList(this).packages.apply {\n              add(VideoCompressorPackage())`
          );
          fs.writeFileSync(mainAppPath, appKt, "utf8");
        }
      }
      return cfg;
    },
  ]);

  return config;
}

module.exports = withVideoCompressor;

