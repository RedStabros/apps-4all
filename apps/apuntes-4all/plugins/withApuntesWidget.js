const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withMainApplication,
  withMainActivity,
  withAndroidManifest,
} = require("@expo/config-plugins");

const WIDGET_COLORS_LIGHT = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_apuntes_bg">#FFFFFF</color>
    <color name="widget_apuntes_border">#E4E4E7</color>
    <color name="widget_apuntes_card">#F4F4F5</color>
    <color name="widget_apuntes_title">#18181B</color>
    <color name="widget_apuntes_subtitle">#71717A</color>
    <color name="widget_apuntes_accent">#2563EB</color>
    <color name="widget_apuntes_btn_bg">#2563EB</color>
    <color name="widget_apuntes_btn_text">#FFFFFF</color>
</resources>
`;

const WIDGET_COLORS_DARK = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_apuntes_bg">#18181B</color>
    <color name="widget_apuntes_border">#27272A</color>
    <color name="widget_apuntes_card">#27272A</color>
    <color name="widget_apuntes_title">#FAFAFA</color>
    <color name="widget_apuntes_subtitle">#A1A1AA</color>
    <color name="widget_apuntes_accent">#60A5FA</color>
    <color name="widget_apuntes_btn_bg">#2563EB</color>
    <color name="widget_apuntes_btn_text">#FFFFFF</color>
</resources>
`;

const WIDGET_BG_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_apuntes_bg" />
    <stroke
        android:width="1dp"
        android:color="@color/widget_apuntes_border" />
    <corners android:radius="20dp" />
</shape>
`;

const WIDGET_ITEM_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_apuntes_card" />
    <corners android:radius="12dp" />
</shape>
`;

const WIDGET_BTN_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_apuntes_btn_bg" />
    <corners android:radius="12dp" />
</shape>
`;

const WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_apuntes_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg_apuntes"
    android:orientation="vertical"
    android:paddingLeft="14dp"
    android:paddingRight="14dp"
    android:paddingTop="12dp"
    android:paddingBottom="12dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:layout_marginBottom="8dp">

        <TextView
            android:id="@+id/widget_apuntes_header"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="APUNTES 4ALL"
            android:textAllCaps="true"
            android:textColor="@color/widget_apuntes_accent"
            android:textSize="11sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_apuntes_cta"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/widget_btn_apuntes"
            android:paddingLeft="12dp"
            android:paddingRight="12dp"
            android:paddingTop="5dp"
            android:paddingBottom="5dp"
            android:text="+ Nota Rápida"
            android:textColor="@color/widget_apuntes_btn_text"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/widget_apuntes_note1_box"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="@drawable/widget_item_apuntes"
        android:orientation="vertical"
        android:paddingLeft="12dp"
        android:paddingRight="12dp"
        android:paddingTop="7dp"
        android:paddingBottom="7dp"
        android:layout_marginBottom="6dp">

        <TextView
            android:id="@+id/widget_apuntes_title1"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Sin notas públicas"
            android:textColor="@color/widget_apuntes_title"
            android:textSize="13sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_apuntes_preview1"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Toca + Nota Rápida para escribir"
            android:textColor="@color/widget_apuntes_subtitle"
            android:textSize="11sp" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/widget_apuntes_note2_box"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="@drawable/widget_item_apuntes"
        android:orientation="vertical"
        android:paddingLeft="12dp"
        android:paddingRight="12dp"
        android:paddingTop="7dp"
        android:paddingBottom="7dp"
        android:visibility="gone">

        <TextView
            android:id="@+id/widget_apuntes_title2"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text=""
            android:textColor="@color/widget_apuntes_title"
            android:textSize="13sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_apuntes_preview2"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text=""
            android:textColor="@color/widget_apuntes_subtitle"
            android:textSize="11sp" />
    </LinearLayout>
</LinearLayout>
`;

const WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_apuntes_4all"
    android:previewLayout="@layout/widget_apuntes_4all"
    android:previewImage="@drawable/widget_preview_apuntes"
    android:minWidth="280dp"
    android:minHeight="110dp"
    android:targetCellWidth="4"
    android:targetCellHeight="2"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="0"
    android:widgetCategory="home_screen" />
`;

const PINNED_WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_pinned_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg_apuntes"
    android:orientation="vertical"
    android:padding="12dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:layout_marginBottom="6dp">

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="NOTA FIJADA"
            android:textAllCaps="true"
            android:textColor="@color/widget_apuntes_accent"
            android:textSize="10sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_pinned_add"
            android:layout_width="24dp"
            android:layout_height="24dp"
            android:background="@drawable/widget_btn_apuntes"
            android:gravity="center"
            android:text="+"
            android:textColor="@color/widget_apuntes_btn_text"
            android:textSize="14sp"
            android:textStyle="bold" />
    </LinearLayout>

    <TextView
        android:id="@+id/widget_pinned_title"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:ellipsize="end"
        android:maxLines="2"
        android:text="Sin notas públicas"
        android:textColor="@color/widget_apuntes_title"
        android:textSize="14sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_pinned_body"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:layout_marginTop="4dp"
        android:ellipsize="end"
        android:maxLines="5"
        android:text="Toca + para crear una nota rápida."
        android:textColor="@color/widget_apuntes_subtitle"
        android:textSize="12sp" />
</LinearLayout>
`;

const PINNED_WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_apuntes_pinned_2x2"
    android:previewLayout="@layout/widget_apuntes_pinned_2x2"
    android:previewImage="@drawable/widget_preview_apuntes_pinned"
    android:minWidth="120dp"
    android:minHeight="120dp"
    android:targetCellWidth="2"
    android:targetCellHeight="2"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="0"
    android:widgetCategory="home_screen" />
`;

const WIDGET_PROVIDER_KT = `package com.apps4all.apuntes4all

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.view.View
import android.widget.RemoteViews

class ApuntesWidgetProvider : AppWidgetProvider() {

    companion object {
        const val PREFS_NAME = "apuntes_4all_widget"
        const val KEY_HEADER = "header_label"
        const val KEY_TITLE1 = "note_title_1"
        const val KEY_PREVIEW1 = "note_preview_1"
        const val KEY_TITLE2 = "note_title_2"
        const val KEY_PREVIEW2 = "note_preview_2"
        const val KEY_CTA = "cta_label"
        const val EXTRA_QUICK_NOTE = "apuntes_quick_note"

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, ApuntesWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            for (id in ids) {
                updateWidget(context, manager, id)
            }
            ApuntesPinnedWidgetProvider.updateAllWidgets(context)
        }

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val header = prefs.getString(KEY_HEADER, "APUNTES 4ALL") ?: "APUNTES 4ALL"
            val title1 = prefs.getString(KEY_TITLE1, "Sin notas públicas") ?: "Sin notas públicas"
            val preview1 = prefs.getString(KEY_PREVIEW1, "Toca + Nota Rápida para escribir") ?: ""
            val title2 = prefs.getString(KEY_TITLE2, "") ?: ""
            val preview2 = prefs.getString(KEY_PREVIEW2, "") ?: ""
            val cta = prefs.getString(KEY_CTA, "+ Nota Rápida") ?: "+ Nota Rápida"

            val views = RemoteViews(context.packageName, R.layout.widget_apuntes_4all)
            views.setTextViewText(R.id.widget_apuntes_header, header)
            views.setTextViewText(R.id.widget_apuntes_title1, title1)
            views.setTextViewText(R.id.widget_apuntes_preview1, preview1)
            views.setTextViewText(R.id.widget_apuntes_cta, cta)

            if (title2.isNotBlank()) {
                views.setViewVisibility(R.id.widget_apuntes_note2_box, View.VISIBLE)
                views.setTextViewText(R.id.widget_apuntes_title2, title2)
                views.setTextViewText(R.id.widget_apuntes_preview2, preview2)
            } else {
                views.setViewVisibility(R.id.widget_apuntes_note2_box, View.GONE)
            }

            // Tap root/notes -> open app normally
            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launchIntent != null) {
                val openPending = PendingIntent.getActivity(
                    context, 4502, launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_apuntes_root, openPending)

                // Tap "+ Nota Rápida" -> launch directly into New Note Editor!
                val quickIntent = Intent(launchIntent).apply {
                    action = "com.apps4all.apuntes4all.ACTION_QUICK_NOTE"
                    putExtra(EXTRA_QUICK_NOTE, true)
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
                }
                val quickPending = PendingIntent.getActivity(
                    context, 4522, quickIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_apuntes_cta, quickPending)
            }

            manager.updateAppWidget(appWidgetId, views)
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

const PINNED_WIDGET_PROVIDER_KT = `package com.apps4all.apuntes4all

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

class ApuntesPinnedWidgetProvider : AppWidgetProvider() {

    companion object {
        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, ApuntesPinnedWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            for (id in ids) {
                updateWidget(context, manager, id)
            }
        }

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(ApuntesWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
            val title1 = prefs.getString(ApuntesWidgetProvider.KEY_TITLE1, "Sin notas públicas") ?: "Sin notas públicas"
            val preview1 = prefs.getString(ApuntesWidgetProvider.KEY_PREVIEW1, "Toca + para crear una nota rápida.") ?: ""

            val views = RemoteViews(context.packageName, R.layout.widget_apuntes_pinned_2x2)
            views.setTextViewText(R.id.widget_pinned_title, title1)
            views.setTextViewText(R.id.widget_pinned_body, preview1)

            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launchIntent != null) {
                val openPending = PendingIntent.getActivity(
                    context, 4525, launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_pinned_root, openPending)

                val quickIntent = Intent(launchIntent).apply {
                    action = "com.apps4all.apuntes4all.ACTION_QUICK_NOTE"
                    putExtra(ApuntesWidgetProvider.EXTRA_QUICK_NOTE, true)
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
                }
                val quickPending = PendingIntent.getActivity(
                    context, 4526, quickIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_pinned_add, quickPending)
            }

            manager.updateAppWidget(appWidgetId, views)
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

const WIDGET_MODULE_KT = `package com.apps4all.apuntes4all

import android.content.Context
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class ApuntesWidgetModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "ApuntesWidgetBridge"

    @ReactMethod
    fun updateWidget(
        headerLabel: String,
        title1: String,
        preview1: String,
        title2: String,
        preview2: String,
        ctaLabel: String
    ) {
        val ctx = reactApplicationContext
        val prefs = ctx.getSharedPreferences(ApuntesWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit()
            .putString(ApuntesWidgetProvider.KEY_HEADER, headerLabel)
            .putString(ApuntesWidgetProvider.KEY_TITLE1, title1)
            .putString(ApuntesWidgetProvider.KEY_PREVIEW1, preview1)
            .putString(ApuntesWidgetProvider.KEY_TITLE2, title2)
            .putString(ApuntesWidgetProvider.KEY_PREVIEW2, preview2)
            .putString(ApuntesWidgetProvider.KEY_CTA, ctaLabel)
            .apply()
        ApuntesWidgetProvider.updateAllWidgets(ctx)
    }

    @ReactMethod
    fun consumeQuickNoteIntent(promise: Promise) {
        try {
            val activity = reactApplicationContext.currentActivity
            val intent = activity?.intent
            val isQuick = intent?.getBooleanExtra(ApuntesWidgetProvider.EXTRA_QUICK_NOTE, false) == true
            if (isQuick) {
                intent?.removeExtra(ApuntesWidgetProvider.EXTRA_QUICK_NOTE)
            }
            promise.resolve(isQuick)
        } catch (_: Throwable) {
            promise.resolve(false)
        }
    }

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}
}
`;

const WIDGET_PACKAGE_KT = `package com.apps4all.apuntes4all

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class ApuntesWidgetPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
        listOf(ApuntesWidgetModule(reactContext))

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
        emptyList()
}
`;

function writeFileEnsureDir(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

module.exports = function withApuntesWidget(config) {
  config = withDangerousMod(config, [
    "android",
    async (config) => {
      const mainDir = path.join(config.modRequest.platformProjectRoot, "app", "src", "main");
      const pkgDir = path.join(mainDir, "java", "com", "apps4all", "apuntes4all");
      const resDir = path.join(mainDir, "res");

      writeFileEnsureDir(path.join(pkgDir, "ApuntesWidgetProvider.kt"), WIDGET_PROVIDER_KT);
      writeFileEnsureDir(path.join(pkgDir, "ApuntesPinnedWidgetProvider.kt"), PINNED_WIDGET_PROVIDER_KT);
      writeFileEnsureDir(path.join(pkgDir, "ApuntesWidgetModule.kt"), WIDGET_MODULE_KT);
      writeFileEnsureDir(path.join(pkgDir, "ApuntesWidgetPackage.kt"), WIDGET_PACKAGE_KT);

      writeFileEnsureDir(path.join(resDir, "values", "widget_apuntes_colors.xml"), WIDGET_COLORS_LIGHT);
      writeFileEnsureDir(path.join(resDir, "values-night", "widget_apuntes_colors.xml"), WIDGET_COLORS_DARK);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_bg_apuntes.xml"), WIDGET_BG_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_item_apuntes.xml"), WIDGET_ITEM_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_btn_apuntes.xml"), WIDGET_BTN_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "layout", "widget_apuntes_4all.xml"), WIDGET_LAYOUT_XML);
      writeFileEnsureDir(path.join(resDir, "xml", "widget_apuntes_4all_info.xml"), WIDGET_INFO_XML);
      writeFileEnsureDir(path.join(resDir, "layout", "widget_apuntes_pinned_2x2.xml"), PINNED_WIDGET_LAYOUT_XML);
      writeFileEnsureDir(path.join(resDir, "xml", "widget_apuntes_pinned_2x2_info.xml"), PINNED_WIDGET_INFO_XML);

      const assetsDir = path.join(config.modRequest.projectRoot, "assets");
      const nodpiDir = path.join(resDir, "drawable-nodpi");
      fs.mkdirSync(nodpiDir, { recursive: true });
      for (const png of ["widget_preview_apuntes.png", "widget_preview_apuntes_pinned.png"]) {
        const src = path.join(assetsDir, png);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(nodpiDir, png));
        }
      }

      return config;
    },
  ]);

  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("ApuntesWidgetPackage()")) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(ApuntesWidgetPackage())`,
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  config = withMainActivity(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("setIntent(intent)")) {
      if (!contents.includes("import android.content.Intent")) {
        contents = contents.replace(
          /import android\.os\.Bundle/,
          `import android.content.Intent\nimport android.os.Bundle`,
        );
      }
      if (contents.includes("override fun onNewIntent(")) {
        contents = contents.replace(
          /super\.onNewIntent\(intent\)/,
          `super.onNewIntent(intent)\n    setIntent(intent)`,
        );
      } else {
        contents = contents.replace(
          /override fun getMainComponentName\(\)/,
          `override fun onNewIntent(intent: Intent) {\n    super.onNewIntent(intent)\n    setIntent(intent)\n  }\n\n  override fun getMainComponentName()`,
        );
      }
    }
    config.modResults.contents = contents;
    return config;
  });

  config = withAndroidManifest(config, (config) => {
    const mainApp = config.modResults.manifest.application?.[0];
    if (mainApp) {
      if (!mainApp.receiver) mainApp.receiver = [];
      const exists = mainApp.receiver.some(
        (r) => r.$?.["android:name"] === "com.apps4all.apuntes4all.ApuntesWidgetProvider",
      );
      if (!exists) {
        mainApp.receiver.push({
          $: {
            "android:name": "com.apps4all.apuntes4all.ApuntesWidgetProvider",
            "android:exported": "true",
            "android:label": "Apuntes 4All",
          },
          "intent-filter": [
            {
              action: [{ $: { "android:name": "android.appwidget.action.APPWIDGET_UPDATE" } }],
            },
          ],
          "meta-data": [
            {
              $: {
                "android:name": "android.appwidget.provider",
                "android:resource": "@xml/widget_apuntes_4all_info",
              },
            },
          ],
        });
      }
      const existsPinned = mainApp.receiver.some(
        (r) => r.$?.["android:name"] === "com.apps4all.apuntes4all.ApuntesPinnedWidgetProvider",
      );
      if (!existsPinned) {
        mainApp.receiver.push({
          $: {
            "android:name": "com.apps4all.apuntes4all.ApuntesPinnedWidgetProvider",
            "android:exported": "true",
            "android:label": "Nota Fijada 4All (2x2)",
          },
          "intent-filter": [
            {
              action: [{ $: { "android:name": "android.appwidget.action.APPWIDGET_UPDATE" } }],
            },
          ],
          "meta-data": [
            {
              $: {
                "android:name": "android.appwidget.provider",
                "android:resource": "@xml/widget_apuntes_pinned_2x2_info",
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
