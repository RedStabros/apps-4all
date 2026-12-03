const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withMainApplication,
  withAndroidManifest,
} = require("@expo/config-plugins");

const RECEIVER_KT = `package com.apps4all.medicinas4all

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat

class MedAlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val alarmId = intent.getIntExtra("alarmId", 500)
        val title = intent.getStringExtra("title") ?: "Medicinas 4All"
        val body = intent.getStringExtra("body") ?: "Es hora de tu medicina"
        val channelId = "medicinas4all_high_priority"

        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val ch = NotificationChannel(
                channelId,
                "Recordatorios de Medicinas y Citas",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                enableVibration(true)
                description = "Alertas locales de tomas de medicamentos y citas médicas"
            }
            manager.createNotificationChannel(ch)
        }

        val openIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
        val pending = PendingIntent.getActivity(
            context,
            alarmId,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notif = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(context.applicationInfo.icon)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setAutoCancel(true)
            .setContentIntent(pending)
            .build()

        manager.notify(alarmId, notif)
    }
}
`;

const MODULE_KT = `package com.apps4all.medicinas4all

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.OpenableColumns
import android.view.WindowManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File
import java.io.FileOutputStream

class MedNativeModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "MedNative4All"

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}

    @ReactMethod
    fun setFlagSecure(enabled: Boolean) {
        val activity = reactApplicationContext.currentActivity ?: return
        activity.runOnUiThread {
            if (enabled) {
                activity.window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
            } else {
                activity.window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
            }
        }
    }

    @ReactMethod
    fun scheduleAlarm(alarmId: Int, triggerAtMs: Double, title: String, body: String) {
        try {
            val ctx = reactApplicationContext
            val alarmManager = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val intent = Intent(ctx, MedAlarmReceiver::class.java).apply {
                putExtra("alarmId", alarmId)
                putExtra("title", title)
                putExtra("body", body)
            }
            val pending = PendingIntent.getBroadcast(
                ctx,
                alarmId,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            val whenMs = triggerAtMs.toLong()
            if (whenMs <= System.currentTimeMillis()) return

            val canExact = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                alarmManager.canScheduleExactAlarms()
            } else {
                true
            }
            if (canExact && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, whenMs, pending)
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, whenMs, pending)
            } else {
                alarmManager.set(AlarmManager.RTC_WAKEUP, whenMs, pending)
            }
        } catch (_: Exception) {
            // Non-fatal
        }
    }

    @ReactMethod
    fun cancelAlarm(alarmId: Int) {
        try {
            val ctx = reactApplicationContext
            val alarmManager = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val intent = Intent(ctx, MedAlarmReceiver::class.java)
            val pending = PendingIntent.getBroadcast(
                ctx,
                alarmId,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            alarmManager.cancel(pending)
        } catch (_: Exception) {
            // Non-fatal
        }
    }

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
    fun getSharedMedicalFiles(promise: Promise) {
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
                val docsDir = File(reactApplicationContext.filesDir, "med-docs")
                if (!docsDir.exists()) docsDir.mkdirs()

                val results = Arguments.createArray()
                for (uri in uris) {
                    try {
                        var displayName = "DocMedico_\${System.currentTimeMillis()}"
                        reactApplicationContext.contentResolver.query(uri, null, null, null, null)?.use { cursor ->
                            val idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                            if (idx >= 0 && cursor.moveToFirst()) {
                                val found = cursor.getString(idx)
                                if (!found.isNullOrBlank()) displayName = found
                            }
                        }
                        val mime = reactApplicationContext.contentResolver.getType(uri) ?: fallbackMime
                        val safeName = displayName.replace(Regex("[^a-zA-Z0-9._-]"), "_")
                        val outFile = File(docsDir, "shared_\${System.currentTimeMillis()}_\$safeName")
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
                        // Skip unreadable file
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

const PACKAGE_KT = `package com.apps4all.medicinas4all

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class MedNativePackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(MedNativeModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
`;

module.exports = function withMedAlarmsAndShare(config) {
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
        "medicinas4all"
      );
      fs.mkdirSync(pkgDir, { recursive: true });
      fs.writeFileSync(path.join(pkgDir, "MedAlarmReceiver.kt"), RECEIVER_KT, "utf8");
      fs.writeFileSync(path.join(pkgDir, "MedNativeModule.kt"), MODULE_KT, "utf8");
      fs.writeFileSync(path.join(pkgDir, "MedNativePackage.kt"), PACKAGE_KT, "utf8");
      return config;
    },
  ]);

  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("MedNativePackage()")) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(MedNativePackage())`
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  config = withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    if (!manifest["uses-permission"]) manifest["uses-permission"] = [];
    for (const perm of [
      "android.permission.POST_NOTIFICATIONS",
      "android.permission.SCHEDULE_EXACT_ALARM",
    ]) {
      if (!manifest["uses-permission"].some((p) => p.$?.["android:name"] === perm)) {
        manifest["uses-permission"].push({ $: { "android:name": perm } });
      }
    }

    const app = manifest.application?.[0];
    if (app) {
      if (!app.receiver) app.receiver = [];
      if (!app.receiver.some((r) => r.$?.["android:name"] === ".MedAlarmReceiver")) {
        app.receiver.push({
          $: { "android:name": ".MedAlarmReceiver", "android:exported": "false" },
        });
      }

      const mainActivity = app.activity?.find(
        (a) =>
          a.$?.["android:name"] === ".MainActivity" ||
          a.$?.["android:name"]?.endsWith(".MainActivity")
      );
      if (mainActivity) {
        if (!mainActivity["intent-filter"]) mainActivity["intent-filter"] = [];
        const hasShare = mainActivity["intent-filter"].some((f) =>
          f.action?.some((a) => a.$?.["android:name"] === "android.intent.action.SEND")
        );
        if (!hasShare) {
          const mimeData = [
            { $: { "android:mimeType": "application/pdf" } },
            { $: { "android:mimeType": "image/jpeg" } },
            { $: { "android:mimeType": "image/png" } },
          ];
          mainActivity["intent-filter"].push(
            {
              action: [{ $: { "android:name": "android.intent.action.SEND" } }],
              category: [{ $: { "android:name": "android.intent.category.DEFAULT" } }],
              data: mimeData,
            },
            {
              action: [{ $: { "android:name": "android.intent.action.SEND_MULTIPLE" } }],
              category: [{ $: { "android:name": "android.intent.category.DEFAULT" } }],
              data: mimeData,
            }
          );
        }
      }
    }
    return config;
  });

  return config;
};

