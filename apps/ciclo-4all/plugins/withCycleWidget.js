const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withMainApplication,
  withAndroidManifest,
} = require("@expo/config-plugins");

const WIDGET_COLORS_LIGHT = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_ciclo_bg">#FFFFFF</color>
    <color name="widget_ciclo_border">#E4E4E7</color>
    <color name="widget_ciclo_pill_bg">#F0FDFA</color>
    <color name="widget_ciclo_title">#18181B</color>
    <color name="widget_ciclo_subtitle">#52525B</color>
    <color name="widget_ciclo_accent">#0F766E</color>
</resources>
`;

const WIDGET_COLORS_DARK = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_ciclo_bg">#18181B</color>
    <color name="widget_ciclo_border">#27272A</color>
    <color name="widget_ciclo_pill_bg">#042F2E</color>
    <color name="widget_ciclo_title">#FAFAFA</color>
    <color name="widget_ciclo_subtitle">#A1A1AA</color>
    <color name="widget_ciclo_accent">#2DD4BF</color>
</resources>
`;

const WIDGET_BG_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_ciclo_bg" />
    <stroke
        android:width="1dp"
        android:color="@color/widget_ciclo_border" />
    <corners android:radius="20dp" />
</shape>
`;

const WIDGET_PILL_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_ciclo_pill_bg" />
    <corners android:radius="12dp" />
</shape>
`;

const WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_ciclo_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg_ciclo"
    android:gravity="center"
    android:orientation="vertical"
    android:padding="12dp">

    <TextView
        android:id="@+id/widget_ciclo_header"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:ellipsize="end"
        android:maxLines="1"
        android:text="☾ CICLO"
        android:textAllCaps="true"
        android:textColor="@color/widget_ciclo_accent"
        android:textSize="11sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_ciclo_day"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:layout_marginBottom="6dp"
        android:text="--"
        android:textColor="@color/widget_ciclo_title"
        android:textSize="30sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_ciclo_sub"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:background="@drawable/widget_pill_ciclo"
        android:ellipsize="end"
        android:maxLines="1"
        android:paddingLeft="10dp"
        android:paddingRight="10dp"
        android:paddingTop="3dp"
        android:paddingBottom="3dp"
        android:text="•"
        android:textColor="@color/widget_ciclo_accent"
        android:textSize="11sp"
        android:textStyle="bold" />
</LinearLayout>
`;

const WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="110dp"
    android:minHeight="110dp"
    android:targetCellWidth="2"
    android:targetCellHeight="2"
    android:minResizeWidth="110dp"
    android:minResizeHeight="90dp"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="21600000"
    android:initialLayout="@layout/widget_ciclo"
    android:previewLayout="@layout/widget_ciclo"
    android:previewImage="@drawable/widget_preview_ciclo"
    android:widgetCategory="home_screen" />
`;

const PROVIDER_KT = `package com.apps4all.ciclo4all

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import org.json.JSONObject

class CicloWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId)
        }
    }

    companion object {
        const val PREFS_NAME = "ciclo4all_widget_prefs"
        const val KEY_PAYLOAD = "widget_payload"

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, CicloWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            if (ids.isNotEmpty()) {
                for (id in ids) {
                    updateWidget(context, manager, id)
                }
            }
        }

        private fun updateWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val views = RemoteViews(context.packageName, R.layout.widget_ciclo)
            val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
                ?: Intent(Intent.ACTION_MAIN).setPackage(context.packageName)
            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            val openPending = PendingIntent.getActivity(
                context,
                8001,
                launch,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_ciclo_root, openPending)

            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val raw = prefs.getString(KEY_PAYLOAD, null)
            if (!raw.isNullOrEmpty()) {
                try {
                    val obj = JSONObject(raw)
                    views.setTextViewText(R.id.widget_ciclo_header, obj.optString("header", "☾ CICLO"))
                    views.setTextViewText(R.id.widget_ciclo_day, obj.optString("dayLabel", "--"))
                    views.setTextViewText(R.id.widget_ciclo_sub, obj.optString("subLabel", "•"))
                } catch (_: Exception) {
                    // Fallback to XML defaults
                }
            }

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
`;

const MODULE_KT = `package com.apps4all.ciclo4all

import android.content.Context
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class CicloWidgetModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "CicloWidget4All"

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}

    @ReactMethod
    fun updateWidgetData(jsonPayload: String) {
        try {
            val ctx = reactApplicationContext
            val prefs = ctx.getSharedPreferences(CicloWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
            prefs.edit().putString(CicloWidgetProvider.KEY_PAYLOAD, jsonPayload).apply()
            CicloWidgetProvider.updateAllWidgets(ctx)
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

class CicloWidgetPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(CicloWidgetModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
`;

module.exports = function withCycleWidget(config) {
  config = withDangerousMod(config, [
    "android",
    async (config) => {
      const root = config.modRequest.platformProjectRoot;
      const resDir = path.join(root, "app", "src", "main", "res");
      const pkgDir = path.join(
        root,
        "app",
        "src",
        "main",
        "java",
        "com",
        "apps4all",
        "ciclo4all"
      );

      for (const dir of [
        pkgDir,
        path.join(resDir, "values"),
        path.join(resDir, "values-night"),
        path.join(resDir, "drawable"),
        path.join(resDir, "layout"),
        path.join(resDir, "xml"),
      ]) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(path.join(resDir, "values", "widget_ciclo_colors.xml"), WIDGET_COLORS_LIGHT, "utf8");
      fs.writeFileSync(path.join(resDir, "values-night", "widget_ciclo_colors.xml"), WIDGET_COLORS_DARK, "utf8");
      fs.writeFileSync(path.join(resDir, "drawable", "widget_bg_ciclo.xml"), WIDGET_BG_DRAWABLE, "utf8");
      fs.writeFileSync(path.join(resDir, "drawable", "widget_pill_ciclo.xml"), WIDGET_PILL_DRAWABLE, "utf8");
      fs.writeFileSync(path.join(resDir, "layout", "widget_ciclo.xml"), WIDGET_LAYOUT_XML, "utf8");
      fs.writeFileSync(path.join(resDir, "xml", "widget_ciclo_info.xml"), WIDGET_INFO_XML, "utf8");

      const nodpiDir = path.join(resDir, "drawable-nodpi");
      fs.mkdirSync(nodpiDir, { recursive: true });
      const previewSrc = path.join(
        config.modRequest.projectRoot,
        "assets",
        "widget_preview_ciclo.png"
      );
      if (fs.existsSync(previewSrc)) {
        fs.copyFileSync(previewSrc, path.join(nodpiDir, "widget_preview_ciclo.png"));
      }

      fs.writeFileSync(path.join(pkgDir, "CicloWidgetProvider.kt"), PROVIDER_KT, "utf8");
      fs.writeFileSync(path.join(pkgDir, "CicloWidgetModule.kt"), MODULE_KT, "utf8");
      fs.writeFileSync(path.join(pkgDir, "CicloWidgetPackage.kt"), PACKAGE_KT, "utf8");
      return config;
    },
  ]);

  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("CicloWidgetPackage()")) {
      contents = contents.replace(
        "PackageList(this).packages.apply {",
        "PackageList(this).packages.apply {\n              add(CicloWidgetPackage())"
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  config = withAndroidManifest(config, (config) => {
    const app = config.modResults.manifest.application?.[0];
    if (!app) return config;
    app.receiver = app.receiver || [];
    const exists = app.receiver.some(
      (r) => r.$?.["android:name"] === ".CicloWidgetProvider"
    );
    if (!exists) {
      app.receiver.push({
        $: {
          "android:name": ".CicloWidgetProvider",
          "android:exported": "true",
          "android:label": "Ciclo 4All",
        },
        "intent-filter": [
          {
            action: [
              { $: { "android:name": "android.appwidget.action.APPWIDGET_UPDATE" } },
            ],
          },
        ],
        "meta-data": [
          {
            $: {
              "android:name": "android.appwidget.provider",
              "android:resource": "@xml/widget_ciclo_info",
            },
          },
        ],
      });
    }
    return config;
  });

  return config;
};
