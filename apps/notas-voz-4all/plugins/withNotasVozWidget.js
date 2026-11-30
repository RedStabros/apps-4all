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
    <color name="widget_voz_bg">#FFFFFF</color>
    <color name="widget_voz_border">#E4E4E7</color>
    <color name="widget_voz_title">#18181B</color>
    <color name="widget_voz_subtitle">#71717A</color>
    <color name="widget_voz_accent">#2563EB</color>
    <color name="widget_voz_rec_bg">#DC2626</color>
    <color name="widget_voz_rec_text">#FFFFFF</color>
</resources>
`;

const WIDGET_COLORS_DARK = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_voz_bg">#18181B</color>
    <color name="widget_voz_border">#27272A</color>
    <color name="widget_voz_title">#FAFAFA</color>
    <color name="widget_voz_subtitle">#A1A1AA</color>
    <color name="widget_voz_accent">#60A5FA</color>
    <color name="widget_voz_rec_bg">#EF4444</color>
    <color name="widget_voz_rec_text">#FFFFFF</color>
</resources>
`;

const WIDGET_BG_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_voz_bg" />
    <stroke
        android:width="1dp"
        android:color="@color/widget_voz_border" />
    <corners android:radius="20dp" />
</shape>
`;

const WIDGET_REC_BTN_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_voz_rec_bg" />
    <corners android:radius="14dp" />
</shape>
`;

const WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg_notas_voz"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:paddingLeft="16dp"
    android:paddingRight="12dp"
    android:paddingTop="10dp"
    android:paddingBottom="10dp">

    <LinearLayout
        android:id="@+id/widget_voz_info"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical"
        android:paddingEnd="10dp">

        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="NOTAS DE VOZ 4ALL"
            android:textAllCaps="true"
            android:textColor="@color/widget_voz_accent"
            android:textSize="10sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_voz_last"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Grabadora offline"
            android:textColor="@color/widget_voz_title"
            android:textSize="14sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_voz_count"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="1dp"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Toca Grabar para empezar"
            android:textColor="@color/widget_voz_subtitle"
            android:textSize="11sp" />
    </LinearLayout>

    <TextView
        android:id="@+id/widget_voz_record_btn"
        android:layout_width="wrap_content"
        android:layout_height="38dp"
        android:background="@drawable/widget_rec_btn_notas_voz"
        android:gravity="center"
        android:paddingLeft="14dp"
        android:paddingRight="14dp"
        android:text="● Grabar"
        android:textColor="@color/widget_voz_rec_text"
        android:textSize="12sp"
        android:textStyle="bold" />
</LinearLayout>
`;

const WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_notas_voz_4all"
    android:previewLayout="@layout/widget_notas_voz_4all"
    android:previewImage="@drawable/widget_preview_notas_voz"
    android:minWidth="250dp"
    android:minHeight="56dp"
    android:targetCellWidth="4"
    android:targetCellHeight="1"
    android:resizeMode="horizontal"
    android:updatePeriodMillis="0"
    android:widgetCategory="home_screen" />
`;

const WIDGET_PROVIDER_KT = `package com.apps4all.notasvoz4all

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

class NotasVozWidgetProvider : AppWidgetProvider() {

    companion object {
        const val PREFS_NAME = "notas_voz_4all_widget"
        const val KEY_LAST_TITLE = "last_title"
        const val KEY_COUNT_LABEL = "count_label"
        const val EXTRA_QUICK_RECORD = "notas_voz_quick_record"

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, NotasVozWidgetProvider::class.java)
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
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val lastTitle = prefs.getString(KEY_LAST_TITLE, "Grabadora offline") ?: "Grabadora offline"
            val countLabel = prefs.getString(KEY_COUNT_LABEL, "Toca Grabar para empezar") ?: ""

            val views = RemoteViews(context.packageName, R.layout.widget_notas_voz_4all)
            views.setTextViewText(R.id.widget_voz_last, lastTitle)
            views.setTextViewText(R.id.widget_voz_count, countLabel)

            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launchIntent != null) {
                val openPending = PendingIntent.getActivity(
                    context, 4601, launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_voz_info, openPending)

                val quickIntent = Intent(launchIntent).apply {
                    action = "com.apps4all.notasvoz4all.ACTION_QUICK_RECORD"
                    putExtra(EXTRA_QUICK_RECORD, true)
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
                }
                val quickPending = PendingIntent.getActivity(
                    context, 4602, quickIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_voz_record_btn, quickPending)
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

const WIDGET_MODULE_KT = `package com.apps4all.notasvoz4all

import android.content.Context
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class NotasVozWidgetModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "NotasVozWidgetBridge"

    @ReactMethod
    fun updateWidget(lastTitle: String, countLabel: String) {
        val ctx = reactApplicationContext
        val prefs = ctx.getSharedPreferences(NotasVozWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit()
            .putString(NotasVozWidgetProvider.KEY_LAST_TITLE, lastTitle)
            .putString(NotasVozWidgetProvider.KEY_COUNT_LABEL, countLabel)
            .apply()
        NotasVozWidgetProvider.updateAllWidgets(ctx)
    }

    @ReactMethod
    fun consumeQuickRecordIntent(promise: Promise) {
        try {
            val activity = reactApplicationContext.currentActivity
            val intent = activity?.intent
            val isQuick = intent?.getBooleanExtra(NotasVozWidgetProvider.EXTRA_QUICK_RECORD, false) == true
            if (isQuick) {
                intent?.removeExtra(NotasVozWidgetProvider.EXTRA_QUICK_RECORD)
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

const WIDGET_PACKAGE_KT = `package com.apps4all.notasvoz4all

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class NotasVozWidgetPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
        listOf(NotasVozWidgetModule(reactContext))

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
        emptyList()
}
`;

function writeFileEnsureDir(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

module.exports = function withNotasVozWidget(config) {
  config = withDangerousMod(config, [
    "android",
    async (config) => {
      const mainDir = path.join(config.modRequest.platformProjectRoot, "app", "src", "main");
      const pkgDir = path.join(mainDir, "java", "com", "apps4all", "notasvoz4all");
      const resDir = path.join(mainDir, "res");

      writeFileEnsureDir(path.join(pkgDir, "NotasVozWidgetProvider.kt"), WIDGET_PROVIDER_KT);
      writeFileEnsureDir(path.join(pkgDir, "NotasVozWidgetModule.kt"), WIDGET_MODULE_KT);
      writeFileEnsureDir(path.join(pkgDir, "NotasVozWidgetPackage.kt"), WIDGET_PACKAGE_KT);

      writeFileEnsureDir(path.join(resDir, "values", "widget_notas_voz_colors.xml"), WIDGET_COLORS_LIGHT);
      writeFileEnsureDir(path.join(resDir, "values-night", "widget_notas_voz_colors.xml"), WIDGET_COLORS_DARK);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_bg_notas_voz.xml"), WIDGET_BG_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_rec_btn_notas_voz.xml"), WIDGET_REC_BTN_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "layout", "widget_notas_voz_4all.xml"), WIDGET_LAYOUT_XML);
      writeFileEnsureDir(path.join(resDir, "xml", "widget_notas_voz_4all_info.xml"), WIDGET_INFO_XML);

      const previewSrc = path.join(config.modRequest.projectRoot, "assets", "widget_preview_notas_voz.png");
      if (fs.existsSync(previewSrc)) {
        const nodpiDir = path.join(resDir, "drawable-nodpi");
        fs.mkdirSync(nodpiDir, { recursive: true });
        fs.copyFileSync(previewSrc, path.join(nodpiDir, "widget_preview_notas_voz.png"));
      }

      return config;
    },
  ]);

  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("NotasVozWidgetPackage()")) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(NotasVozWidgetPackage())`,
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
        (r) => r.$?.["android:name"] === "com.apps4all.notasvoz4all.NotasVozWidgetProvider",
      );
      if (!exists) {
        mainApp.receiver.push({
          $: {
            "android:name": "com.apps4all.notasvoz4all.NotasVozWidgetProvider",
            "android:exported": "true",
            "android:label": "Notas de Voz 4All",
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
                "android:resource": "@xml/widget_notas_voz_4all_info",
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

