const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withMainApplication,
} = require("@expo/config-plugins");

const SHARE_MODULE_KT = `package com.apps4all.recetario4all

import android.content.ClipData
import android.content.Intent
import android.net.Uri
import androidx.core.content.FileProvider
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import java.io.File

class RecetarioShareModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "RecetarioShare4All"

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}

    @ReactMethod
    fun shareMultiple(fileUris: ReadableArray, title: String, promise: Promise) {
        try {
            val activity = reactApplicationContext.currentActivity
            if (activity == null) {
                promise.reject("NO_ACTIVITY", "No active activity")
                return
            }
            val authority = reactApplicationContext.packageName + ".FileSystemFileProvider"
            val uris = ArrayList<Uri>()
            for (i in 0 until fileUris.size()) {
                val raw = fileUris.getString(i) ?: continue
                val cleanPath = raw.removePrefix("file://")
                val file = File(cleanPath)
                if (file.exists()) {
                    val contentUri = FileProvider.getUriForFile(reactApplicationContext, authority, file)
                    uris.add(contentUri)
                }
            }
            if (uris.isEmpty()) {
                promise.reject("NO_FILES", "No files to share")
                return
            }
            val intent = Intent(Intent.ACTION_SEND_MULTIPLE).apply {
                type = "*/*"
                putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            val clipData = ClipData.newRawUri(title, uris[0])
            for (j in 1 until uris.size) {
                clipData.addItem(ClipData.Item(uris[j]))
            }
            intent.clipData = clipData
            val chooser = Intent.createChooser(intent, title).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            activity.startActivity(chooser)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("SHARE_ERROR", e.message)
        }
    }
}
`;

const SHARE_PACKAGE_KT = `package com.apps4all.recetario4all

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class RecetarioSharePackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(RecetarioShareModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
`;

module.exports = function withMultiFileShare(config) {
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
        "recetario4all"
      );
      fs.mkdirSync(pkgDir, { recursive: true });
      fs.writeFileSync(
        path.join(pkgDir, "RecetarioShareModule.kt"),
        SHARE_MODULE_KT,
        "utf8"
      );
      fs.writeFileSync(
        path.join(pkgDir, "RecetarioSharePackage.kt"),
        SHARE_PACKAGE_KT,
        "utf8"
      );
      return config;
    },
  ]);

  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("RecetarioSharePackage()")) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(RecetarioSharePackage())`
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  return config;
};

