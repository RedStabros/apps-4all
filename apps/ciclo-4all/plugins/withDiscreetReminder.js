const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withMainApplication,
  withAndroidManifest,
} = require("@expo/config-plugins");

const RECEIVER_KT = `package com.apps4all.ciclo4all

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat

class CycleReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val title = intent.getStringExtra("title") ?: "Recordatorio"
        val body = intent.getStringExtra("body") ?: "Recordatorio de calendario"
        val channelId = "ciclo4all_discreet_reminders"

        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val ch = NotificationChannel(
                channelId,
                "Recordatorios",
                NotificationManager.IMPORTANCE_DEFAULT
            )
            manager.createNotificationChannel(ch)
        }

        val openIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
        val pending = PendingIntent.getActivity(
            context,
            401,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notif = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(context.applicationInfo.icon)
            .setContentTitle(title)
            .setContentText(body)
            .setAutoCancel(true)
            .setContentIntent(pending)
            .build()

        manager.notify(401, notif)
    }
}
`;

const MODULE_KT = `package com.apps4all.ciclo4all

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class CycleReminderModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "CycleReminder4All"

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}

    @ReactMethod
    fun scheduleReminder(triggerAtMs: Double, title: String, body: String) {
        try {
            val ctx = reactApplicationContext
            val alarmManager = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val intent = Intent(ctx, CycleReminderReceiver::class.java).apply {
                putExtra("title", title)
                putExtra("body", body)
            }
            val pending = PendingIntent.getBroadcast(
                ctx,
                401,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            val whenMs = triggerAtMs.toLong()
            if (whenMs <= System.currentTimeMillis()) return
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, whenMs, pending)
            } else {
                alarmManager.set(AlarmManager.RTC_WAKEUP, whenMs, pending)
            }
        } catch (_: Exception) {
            // Non-fatal
        }
    }

    @ReactMethod
    fun cancelReminder() {
        try {
            val ctx = reactApplicationContext
            val alarmManager = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val intent = Intent(ctx, CycleReminderReceiver::class.java)
            val pending = PendingIntent.getBroadcast(
                ctx,
                401,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            alarmManager.cancel(pending)
        } catch (_: Exception) {
            // Non-fatal
        }
    }
}
`;

const PACKAGE_KT = `package com.apps4all.ciclo4all

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class CycleReminderPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(CycleReminderModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
`;

module.exports = function withDiscreetReminder(config) {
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
        "ciclo4all"
      );
      fs.mkdirSync(pkgDir, { recursive: true });
      fs.writeFileSync(path.join(pkgDir, "CycleReminderReceiver.kt"), RECEIVER_KT, "utf8");
      fs.writeFileSync(path.join(pkgDir, "CycleReminderModule.kt"), MODULE_KT, "utf8");
      fs.writeFileSync(path.join(pkgDir, "CycleReminderPackage.kt"), PACKAGE_KT, "utf8");
      return config;
    },
  ]);

  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("CycleReminderPackage()")) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(CycleReminderPackage())`
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  config = withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    if (!manifest["uses-permission"]) manifest["uses-permission"] = [];
    const hasPost = manifest["uses-permission"].some(
      (p) => p.$?.["android:name"] === "android.permission.POST_NOTIFICATIONS"
    );
    if (!hasPost) {
      manifest["uses-permission"].push({
        $: { "android:name": "android.permission.POST_NOTIFICATIONS" },
      });
    }
    const app = manifest.application?.[0];
    if (app) {
      if (!app.receiver) app.receiver = [];
      const hasRec = app.receiver.some(
        (r) => r.$?.["android:name"] === ".CycleReminderReceiver"
      );
      if (!hasRec) {
        app.receiver.push({
          $: { "android:name": ".CycleReminderReceiver", "android:exported": "false" },
        });
      }
    }
    return config;
  });

  return config;
};

