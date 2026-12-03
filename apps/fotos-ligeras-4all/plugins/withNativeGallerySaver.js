const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withMainApplication,
} = require("@expo/config-plugins");

const GALLERY_SAVER_MODULE_KT = `package com.apps4all.fotosligeras4all

import android.content.ContentValues
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream

class NativeGallerySaverModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "NativeGallerySaver4All"

    @ReactMethod
    fun saveImage(sourceUri: String, mimeType: String, fileName: String, promise: Promise) {
        Thread {
            try {
                val ctx = reactApplicationContext
                val cleanPath = Uri.parse(sourceUri).path ?: Uri.decode(sourceUri.removePrefix("file://"))
                val srcFile = File(cleanPath)
                if (!srcFile.exists()) {
                    promise.reject("ERR_NOT_FOUND", "Compressed image file not found: $cleanPath")
                    return@Thread
                }

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    val values = ContentValues().apply {
                        put(MediaStore.Images.Media.DISPLAY_NAME, fileName)
                        put(MediaStore.Images.Media.MIME_TYPE, mimeType)
                        put(
                            MediaStore.Images.Media.RELATIVE_PATH,
                            Environment.DIRECTORY_PICTURES + "/Fotos Ligeras 4All"
                        )
                        put(MediaStore.Images.Media.IS_PENDING, 1)
                    }
                    val resolver = ctx.contentResolver
                    val collection = MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
                    val itemUri = resolver.insert(collection, values)
                        ?: throw IllegalStateException("MediaStore insert returned null")

                    try {
                        resolver.openOutputStream(itemUri)?.use { out ->
                            FileInputStream(srcFile).use { input ->
                                input.copyTo(out)
                            }
                        } ?: throw IllegalStateException("Could not open MediaStore output stream")

                        val doneValues = ContentValues().apply {
                            put(MediaStore.Images.Media.IS_PENDING, 0)
                        }
                        resolver.update(itemUri, doneValues, null, null)
                        promise.resolve(itemUri.toString())
                    } catch (e: Throwable) {
                        try { resolver.delete(itemUri, null, null) } catch (_: Throwable) {}
                        throw e
                    }
                } else {
                    @Suppress("DEPRECATION")
                    val picturesDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES)
                    val outDir = File(picturesDir, "Fotos Ligeras 4All")
                    outDir.mkdirs()
                    val destFile = File(outDir, fileName)
                    FileInputStream(srcFile).use { input ->
                        FileOutputStream(destFile).use { out ->
                            input.copyTo(out)
                        }
                    }
                    MediaScannerConnection.scanFile(ctx, arrayOf(destFile.absolutePath), arrayOf(mimeType), null)
                    promise.resolve("file://" + destFile.absolutePath)
                }
            } catch (e: Throwable) {
                promise.reject("ERR_GALLERY_SAVE", e.message ?: "Error saving image to gallery")
            }
        }.start()
    }

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}
}
`;

const GALLERY_SAVER_PACKAGE_KT = `package com.apps4all.fotosligeras4all

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class NativeGallerySaverPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
        listOf(NativeGallerySaverModule(reactContext))

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
        emptyList()
}
`;

module.exports = function withNativeGallerySaver(config) {
  config = withDangerousMod(config, [
    "android",
    async (config) => {
      const pkgDir = path.join(
        config.modRequest.platformProjectRoot,
        "app",
        "src",
        "main",
        "java",
        "com",
        "apps4all",
        "fotosligeras4all",
      );
      fs.mkdirSync(pkgDir, { recursive: true });
      fs.writeFileSync(path.join(pkgDir, "NativeGallerySaverModule.kt"), GALLERY_SAVER_MODULE_KT, "utf8");
      fs.writeFileSync(path.join(pkgDir, "NativeGallerySaverPackage.kt"), GALLERY_SAVER_PACKAGE_KT, "utf8");
      return config;
    },
  ]);

  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("NativeGallerySaverPackage()")) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(NativeGallerySaverPackage())`,
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  return config;
};

