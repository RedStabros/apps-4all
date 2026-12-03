const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withMainApplication,
  withAndroidManifest,
} = require("@expo/config-plugins");

const CV_SHARE_MODULE_KT = `package com.apps4all.cv4all

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.OpenableColumns
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File
import java.io.FileOutputStream

class CvShareModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "CvShare4All"

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}

    @Suppress("DEPRECATION")
    private fun extractUris(intent: Intent?): List<Uri> {
        if (intent == null) return emptyList()
        val action = intent.action
        val uris = mutableListOf<Uri>()
        if (action == Intent.ACTION_SEND) {
            val uri: Uri? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                intent.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java)
            } else {
                intent.getParcelableExtra(Intent.EXTRA_STREAM)
            }
            if (uri != null) uris.add(uri)
        } else if (action == Intent.ACTION_SEND_MULTIPLE) {
            val list: ArrayList<Uri>? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM, Uri::class.java)
            } else {
                intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM)
            }
            if (list != null) uris.addAll(list)
        }
        return uris
    }

    @ReactMethod
    fun getSharedFiles(promise: Promise) {
        Thread {
            try {
                val activity = reactApplicationContext.currentActivity
                val intent = activity?.intent
                val uris = extractUris(intent)
                if (uris.isEmpty()) {
                    promise.resolve(Arguments.createArray())
                    return@Thread
                }

                val fallbackMime = intent?.type ?: "application/pdf"
                val supportsDir = File(reactApplicationContext.filesDir, "cv-supports")
                if (!supportsDir.exists()) supportsDir.mkdirs()

                val results = Arguments.createArray()
                for (uri in uris) {
                    try {
                        var displayName = "Soporte_\${System.currentTimeMillis()}"
                        reactApplicationContext.contentResolver.query(uri, null, null, null, null)?.use { cursor ->
                            val idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                            if (idx >= 0 && cursor.moveToFirst()) {
                                val found = cursor.getString(idx)
                                if (!found.isNullOrBlank()) displayName = found
                            }
                        }
                        val mime = reactApplicationContext.contentResolver.getType(uri) ?: fallbackMime
                        val safeName = displayName.replace(Regex("[^a-zA-Z0-9._-]"), "_")
                        val outFile = File(supportsDir, "shared_\${System.currentTimeMillis()}_\$safeName")
                        reactApplicationContext.contentResolver.openInputStream(uri)?.use { input ->
                            FileOutputStream(outFile).use { output ->
                                input.copyTo(output)
                            }
                        } ?: continue

                        val map = Arguments.createMap().apply {
                            putString("uri", "file://" + outFile.absolutePath)
                            putString("name", displayName)
                            putString("mimeType", mime)
                            putDouble("size", outFile.length().toDouble())
                        }
                        results.pushMap(map)
                    } catch (_: Exception) {
                        // Skip unreadable attachment
                    }
                }

                activity?.runOnUiThread {
                    activity.intent = Intent(Intent.ACTION_MAIN)
                }

                promise.resolve(results)
            } catch (_: Exception) {
                promise.resolve(Arguments.createArray())
            }
        }.start()
    }
}
`;

const CV_SHARE_PACKAGE_KT = `package com.apps4all.cv4all

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class CvSharePackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(CvShareModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
`;

module.exports = function withCvShareSupport(config) {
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
        "cv4all"
      );
      fs.mkdirSync(pkgDir, { recursive: true });
      fs.writeFileSync(
        path.join(pkgDir, "CvShareModule.kt"),
        CV_SHARE_MODULE_KT,
        "utf8"
      );
      fs.writeFileSync(
        path.join(pkgDir, "CvSharePackage.kt"),
        CV_SHARE_PACKAGE_KT,
        "utf8"
      );
      return config;
    },
  ]);

  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("CvSharePackage()")) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(CvSharePackage())`
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  config = withAndroidManifest(config, (config) => {
    const app = config.modResults.manifest.application?.[0];
    const mainActivity = app?.activity?.find(
      (a) =>
        a.$?.["android:name"] === ".MainActivity" ||
        a.$?.["android:name"]?.endsWith(".MainActivity")
    );

    if (mainActivity) {
      if (!mainActivity["intent-filter"]) {
        mainActivity["intent-filter"] = [];
      }

      const alreadyHasShare = mainActivity["intent-filter"].some((filter) =>
        filter.action?.some(
          (a) => a.$?.["android:name"] === "android.intent.action.SEND"
        )
      );

      if (!alreadyHasShare) {
        const mimeData = [
          { $: { "android:mimeType": "application/pdf" } },
          { $: { "android:mimeType": "image/jpeg" } },
          { $: { "android:mimeType": "image/png" } },
        ];
        mainActivity["intent-filter"].push(
          {
            action: [{ $: { "android:name": "android.intent.action.SEND" } }],
            category: [
              { $: { "android:name": "android.intent.category.DEFAULT" } },
            ],
            data: mimeData,
          },
          {
            action: [
              { $: { "android:name": "android.intent.action.SEND_MULTIPLE" } },
            ],
            category: [
              { $: { "android:name": "android.intent.category.DEFAULT" } },
            ],
            data: mimeData,
          }
        );
      }
    }
    return config;
  });

  return config;
};

