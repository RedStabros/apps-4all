const fs = require("fs");
const path = require("path");
const {
    withDangerousMod,
    withMainApplication,
    withAndroidManifest,
} = require("@expo/config-plugins");

const WIDGET_COLORS_LIGHT = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_enfoque_bg">#FFFFFF</color>
    <color name="widget_enfoque_border">#E4E4E7</color>
    <color name="widget_enfoque_title">#18181B</color>
    <color name="widget_enfoque_subtitle">#71717A</color>
    <color name="widget_enfoque_accent">#B45309</color>
    <color name="widget_enfoque_btn_bg">#B45309</color>
    <color name="widget_enfoque_btn_text">#FFFFFF</color>
    <color name="widget_enfoque_sec_bg">#F4F4F5</color>
    <color name="widget_enfoque_sec_text">#52525B</color>
</resources>
`;

const WIDGET_COLORS_DARK = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_enfoque_bg">#18181B</color>
    <color name="widget_enfoque_border">#27272A</color>
    <color name="widget_enfoque_title">#FAFAFA</color>
    <color name="widget_enfoque_subtitle">#A1A1AA</color>
    <color name="widget_enfoque_accent">#FBBF24</color>
    <color name="widget_enfoque_btn_bg">#FBBF24</color>
    <color name="widget_enfoque_btn_text">#09090B</color>
    <color name="widget_enfoque_sec_bg">#27272A</color>
    <color name="widget_enfoque_sec_text">#E4E4E7</color>
</resources>
`;

const WIDGET_BG_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_enfoque_bg" />
    <stroke
        android:width="1dp"
        android:color="@color/widget_enfoque_border" />
    <corners android:radius="20dp" />
</shape>
`;

const WIDGET_BTN_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_enfoque_btn_bg" />
    <corners android:radius="14dp" />
</shape>
`;

const WIDGET_SEC_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_enfoque_sec_bg" />
    <corners android:radius="14dp" />
</shape>
`;

const WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg_enfoque"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:paddingLeft="16dp"
    android:paddingRight="12dp"
    android:paddingTop="10dp"
    android:paddingBottom="10dp">

    <LinearLayout
        android:id="@+id/widget_enfoque_info"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical"
        android:paddingEnd="8dp">

        <TextView
            android:id="@+id/widget_enfoque_header"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="ENFOQUE 4ALL"
            android:textAllCaps="true"
            android:textColor="@color/widget_enfoque_accent"
            android:textSize="10sp"
            android:textStyle="bold" />

        <Chronometer
            android:id="@+id/widget_enfoque_chronometer"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:countDown="true"
            android:textColor="@color/widget_enfoque_title"
            android:textSize="22sp"
            android:textStyle="bold"
            android:visibility="gone" />

        <TextView
            android:id="@+id/widget_enfoque_timer"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="25:00"
            android:textColor="@color/widget_enfoque_title"
            android:textSize="22sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_enfoque_streak"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Racha: 0d • Hoy: 0"
            android:textColor="@color/widget_enfoque_subtitle"
            android:textSize="11sp" />
    </LinearLayout>

    <TextView
        android:id="@+id/widget_enfoque_reset"
        android:layout_width="36dp"
        android:layout_height="36dp"
        android:layout_marginEnd="6dp"
        android:background="@drawable/widget_sec_enfoque"
        android:gravity="center"
        android:text="↺"
        android:textColor="@color/widget_enfoque_sec_text"
        android:textSize="16sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_enfoque_toggle"
        android:layout_width="wrap_content"
        android:layout_height="36dp"
        android:background="@drawable/widget_btn_enfoque"
        android:gravity="center"
        android:paddingLeft="14dp"
        android:paddingRight="14dp"
        android:text="Iniciar"
        android:textColor="@color/widget_enfoque_btn_text"
        android:textSize="12sp"
        android:textStyle="bold" />
</LinearLayout>
`;

const WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_enfoque_4all"
    android:previewLayout="@layout/widget_enfoque_4all"
    android:previewImage="@drawable/widget_preview_enfoque"
    android:minWidth="280dp"
    android:minHeight="60dp"
    android:targetCellWidth="4"
    android:targetCellHeight="1"
    android:resizeMode="horizontal"
    android:updatePeriodMillis="0"
    android:widgetCategory="home_screen" />
`;

const WIDGET_PROVIDER_KT = `package com.apps4all.enfoque4all

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews

class EnfoqueWidgetProvider : AppWidgetProvider() {

    companion object {
        const val PREFS_NAME = "enfoque_4all_widget"
        const val KEY_HEADER = "header_label"
        const val KEY_TIMER = "timer_text"
        const val KEY_STREAK = "streak_text"
        const val KEY_CTA = "cta_label"
        const val KEY_DURATION_MS = "duration_ms"
        const val KEY_REMAINING_MS = "remaining_ms"
        const val KEY_RUNNING = "is_running"
        const val KEY_END_ELAPSED = "end_elapsed_ms"

        const val ACTION_TOGGLE = "com.apps4all.enfoque4all.WIDGET_TOGGLE"
        const val ACTION_RESET = "com.apps4all.enfoque4all.WIDGET_RESET"

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, EnfoqueWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            for (id in ids) {
                updateWidget(context, manager, id)
            }
        }

        private fun formatMs(ms: Long): String {
            val totalSec = (ms.coerceAtLeast(0L) / 1000L).toInt()
            val mins = totalSec / 60
            val secs = totalSec % 60
            return String.format("%02d:%02d", mins, secs)
        }

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val header = prefs.getString(KEY_HEADER, "ENFOQUE 4ALL") ?: "ENFOQUE 4ALL"
            val streak = prefs.getString(KEY_STREAK, "Racha: 0d • Hoy: 0") ?: "Racha: 0d • Hoy: 0"
            val defaultDurMs = prefs.getLong(KEY_DURATION_MS, 25L * 60_000L)
            var isRunning = prefs.getBoolean(KEY_RUNNING, false)
            var remainingMs = prefs.getLong(KEY_REMAINING_MS, defaultDurMs)
            val endElapsed = prefs.getLong(KEY_END_ELAPSED, 0L)

            val now = SystemClock.elapsedRealtime()
            if (isRunning) {
                val left = endElapsed - now
                if (left <= 0L) {
                    isRunning = false
                    remainingMs = defaultDurMs
                    prefs.edit()
                        .putBoolean(KEY_RUNNING, false)
                        .putLong(KEY_REMAINING_MS, defaultDurMs)
                        .apply()
                }
            }

            val views = RemoteViews(context.packageName, R.layout.widget_enfoque_4all)
            views.setTextViewText(R.id.widget_enfoque_header, header)
            views.setTextViewText(R.id.widget_enfoque_streak, streak)

            if (isRunning) {
                views.setViewVisibility(R.id.widget_enfoque_timer, View.GONE)
                views.setViewVisibility(R.id.widget_enfoque_chronometer, View.VISIBLE)
                views.setChronometerCountDown(R.id.widget_enfoque_chronometer, true)
                views.setChronometer(R.id.widget_enfoque_chronometer, endElapsed, null, true)
                views.setTextViewText(R.id.widget_enfoque_toggle, "Pausar")
            } else {
                views.setViewVisibility(R.id.widget_enfoque_chronometer, View.GONE)
                views.setViewVisibility(R.id.widget_enfoque_timer, View.VISIBLE)
                views.setTextViewText(R.id.widget_enfoque_timer, formatMs(remainingMs))
                views.setTextViewText(R.id.widget_enfoque_toggle, "Iniciar")
            }

            // Tap info area -> open app
            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launchIntent != null) {
                val openPending = PendingIntent.getActivity(
                    context, 4503, launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_enfoque_info, openPending)
            }

            // Tap Toggle -> Start/Pause directly in widget without opening app!
            val toggleIntent = Intent(context, EnfoqueWidgetProvider::class.java).apply {
                action = ACTION_TOGGLE
            }
            views.setOnClickPendingIntent(
                R.id.widget_enfoque_toggle,
                PendingIntent.getBroadcast(
                    context, 4520, toggleIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            )

            // Tap Reset -> Reset timer directly in widget!
            val resetIntent = Intent(context, EnfoqueWidgetProvider::class.java).apply {
                action = ACTION_RESET
            }
            views.setOnClickPendingIntent(
                R.id.widget_enfoque_reset,
                PendingIntent.getBroadcast(
                    context, 4521, resetIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            )

            manager.updateAppWidget(appWidgetId, views)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val defaultDurMs = prefs.getLong(KEY_DURATION_MS, 25L * 60_000L)
        val now = SystemClock.elapsedRealtime()

        when (intent.action) {
            ACTION_TOGGLE -> {
                val running = prefs.getBoolean(KEY_RUNNING, false)
                if (running) {
                    val endElapsed = prefs.getLong(KEY_END_ELAPSED, now)
                    val left = (endElapsed - now).coerceAtLeast(1000L)
                    prefs.edit()
                        .putBoolean(KEY_RUNNING, false)
                        .putLong(KEY_REMAINING_MS, left)
                        .apply()
                } else {
                    val rem = prefs.getLong(KEY_REMAINING_MS, defaultDurMs).let {
                        if (it <= 1000L) defaultDurMs else it
                    }
                    prefs.edit()
                        .putBoolean(KEY_RUNNING, true)
                        .putLong(KEY_END_ELAPSED, now + rem)
                        .apply()
                }
                updateAllWidgets(context)
            }
            ACTION_RESET -> {
                prefs.edit()
                    .putBoolean(KEY_RUNNING, false)
                    .putLong(KEY_REMAINING_MS, defaultDurMs)
                    .apply()
                updateAllWidgets(context)
            }
        }
    }

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId)
        }
    }
}
`;

const WIDGET_MODULE_KT = `package com.apps4all.enfoque4all

import android.content.Context
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class EnfoqueWidgetModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "EnfoqueWidgetBridge"

    @ReactMethod
    fun updateWidget(
        headerLabel: String,
        timerText: String,
        streakText: String,
        ctaLabel: String
    ) {
        val ctx = reactApplicationContext
        val prefs = ctx.getSharedPreferences(EnfoqueWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
        val parsedMins = timerText.split(":").firstOrNull()?.toLongOrNull() ?: 25L
        val durMs = (parsedMins.coerceIn(1L, 180L)) * 60_000L
        val editor = prefs.edit()
            .putString(EnfoqueWidgetProvider.KEY_HEADER, headerLabel)
            .putString(EnfoqueWidgetProvider.KEY_TIMER, timerText)
            .putString(EnfoqueWidgetProvider.KEY_STREAK, streakText)
            .putString(EnfoqueWidgetProvider.KEY_CTA, ctaLabel)
            .putLong(EnfoqueWidgetProvider.KEY_DURATION_MS, durMs)
        if (!prefs.getBoolean(EnfoqueWidgetProvider.KEY_RUNNING, false)) {
            editor.putLong(EnfoqueWidgetProvider.KEY_REMAINING_MS, durMs)
        }
        editor.apply()
        EnfoqueWidgetProvider.updateAllWidgets(ctx)
    }

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}
}
`;

const WIDGET_PACKAGE_KT = `package com.apps4all.enfoque4all

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class EnfoqueWidgetPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
        listOf(EnfoqueWidgetModule(reactContext))

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
        emptyList()
}
`;

function writeFileEnsureDir(filePath, content) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, "utf8");
}

module.exports = function withEnfoqueWidget(config) {
    config = withDangerousMod(config, [
        "android",
        async (config) => {
            const mainDir = path.join(config.modRequest.platformProjectRoot, "app", "src", "main");
            const pkgDir = path.join(mainDir, "java", "com", "apps4all", "enfoque4all");
            const resDir = path.join(mainDir, "res");

            writeFileEnsureDir(path.join(pkgDir, "EnfoqueWidgetProvider.kt"), WIDGET_PROVIDER_KT);
            writeFileEnsureDir(path.join(pkgDir, "EnfoqueWidgetModule.kt"), WIDGET_MODULE_KT);
            writeFileEnsureDir(path.join(pkgDir, "EnfoqueWidgetPackage.kt"), WIDGET_PACKAGE_KT);

            writeFileEnsureDir(path.join(resDir, "values", "widget_enfoque_colors.xml"), WIDGET_COLORS_LIGHT);
            writeFileEnsureDir(path.join(resDir, "values-night", "widget_enfoque_colors.xml"), WIDGET_COLORS_DARK);
            writeFileEnsureDir(path.join(resDir, "drawable", "widget_bg_enfoque.xml"), WIDGET_BG_DRAWABLE);
            writeFileEnsureDir(path.join(resDir, "drawable", "widget_btn_enfoque.xml"), WIDGET_BTN_DRAWABLE);
            writeFileEnsureDir(path.join(resDir, "drawable", "widget_sec_enfoque.xml"), WIDGET_SEC_DRAWABLE);
            writeFileEnsureDir(path.join(resDir, "layout", "widget_enfoque_4all.xml"), WIDGET_LAYOUT_XML);
            writeFileEnsureDir(path.join(resDir, "xml", "widget_enfoque_4all_info.xml"), WIDGET_INFO_XML);

            const previewSrc = path.join(config.modRequest.projectRoot, "assets", "widget_preview_enfoque.png");
            if (fs.existsSync(previewSrc)) {
                const nodpiDir = path.join(resDir, "drawable-nodpi");
                fs.mkdirSync(nodpiDir, { recursive: true });
                fs.copyFileSync(previewSrc, path.join(nodpiDir, "widget_preview_enfoque.png"));
            }

            return config;
        },
    ]);

    config = withMainApplication(config, (config) => {
        let contents = config.modResults.contents;
        if (!contents.includes("EnfoqueWidgetPackage()")) {
            contents = contents.replace(
                /PackageList\(this\)\.packages\.apply\s*\{/,
                `PackageList(this).packages.apply {\n              add(EnfoqueWidgetPackage())`,
            );
        }
        config.modResults.contents = contents;
        return config;
    });

    config = withAndroidManifest(config, (config) => {
        const mainApp = config.modResults.manifest.application?.[0];
        if (mainApp) {
            if (!mainApp.receiver) mainApp.receiver = [];
            const exists = mainApp.receiver.some(
                (r) => r.$?.["android:name"] === "com.apps4all.enfoque4all.EnfoqueWidgetProvider",
            );
            if (!exists) {
                mainApp.receiver.push({
                    $: {
                        "android:name": "com.apps4all.enfoque4all.EnfoqueWidgetProvider",
                        "android:exported": "true",
                        "android:label": "Enfoque 4All",
                    },
                    "intent-filter": [
                        {
                            action: [
                                { $: { "android:name": "android.appwidget.action.APPWIDGET_UPDATE" } },
                                { $: { "android:name": "com.apps4all.enfoque4all.WIDGET_TOGGLE" } },
                                { $: { "android:name": "com.apps4all.enfoque4all.WIDGET_RESET" } },
                            ],
                        },
                    ],
                    "meta-data": [
                        {
                            $: {
                                "android:name": "android.appwidget.provider",
                                "android:resource": "@xml/widget_enfoque_4all_info",
                            },
                        },
                    ],
                });
            }
        }
        return config;
    });

    return config;
};
