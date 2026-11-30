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
    <color name="widget_qr_bg">#FFFFFF</color>
    <color name="widget_qr_border">#E4E4E7</color>
    <color name="widget_qr_primary_bg">#0F766E</color>
    <color name="widget_qr_primary_text">#FFFFFF</color>
    <color name="widget_qr_sec_bg">#F4F4F5</color>
    <color name="widget_qr_sec_text">#18181B</color>
</resources>
`;

const WIDGET_COLORS_DARK = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_qr_bg">#18181B</color>
    <color name="widget_qr_border">#27272A</color>
    <color name="widget_qr_primary_bg">#2DD4BF</color>
    <color name="widget_qr_primary_text">#09090B</color>
    <color name="widget_qr_sec_bg">#27272A</color>
    <color name="widget_qr_sec_text">#FAFAFA</color>
</resources>
`;

const WIDGET_BG_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_qr_bg" />
    <stroke
        android:width="1dp"
        android:color="@color/widget_qr_border" />
    <corners android:radius="20dp" />
</shape>
`;

const WIDGET_PRIMARY_BTN = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_qr_primary_bg" />
    <corners android:radius="14dp" />
</shape>
`;

const WIDGET_SEC_BTN = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_qr_sec_bg" />
    <corners android:radius="14dp" />
</shape>
`;

const WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg_qr"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:padding="10dp">

    <TextView
        android:id="@+id/widget_qr_scan_btn"
        android:layout_width="0dp"
        android:layout_height="match_parent"
        android:layout_weight="1"
        android:layout_marginEnd="6dp"
        android:background="@drawable/widget_primary_btn_qr"
        android:gravity="center"
        android:paddingLeft="10dp"
        android:paddingRight="10dp"
        android:text="Escanear QR"
        android:textColor="@color/widget_qr_primary_text"
        android:textSize="13sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_qr_create_btn"
        android:layout_width="0dp"
        android:layout_height="match_parent"
        android:layout_weight="1"
        android:layout_marginStart="6dp"
        android:background="@drawable/widget_sec_btn_qr"
        android:gravity="center"
        android:paddingLeft="10dp"
        android:paddingRight="10dp"
        android:text="+ Crear QR"
        android:textColor="@color/widget_qr_sec_text"
        android:textSize="13sp"
        android:textStyle="bold" />
</LinearLayout>
`;

const WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_qr_4all"
    android:previewLayout="@layout/widget_qr_4all"
    android:previewImage="@drawable/widget_preview_qr"
    android:minWidth="250dp"
    android:minHeight="56dp"
    android:targetCellWidth="4"
    android:targetCellHeight="1"
    android:resizeMode="horizontal"
    android:updatePeriodMillis="0"
    android:widgetCategory="home_screen" />
`;

const WIDGET_PROVIDER_KT = `package com.apps4all.qr

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

class QrWidgetProvider : AppWidgetProvider() {

    companion object {
        const val EXTRA_QUICK_CREATE = "qr_quick_create"

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val views = RemoteViews(context.packageName, R.layout.widget_qr_4all)

            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launchIntent != null) {
                val scanPending = PendingIntent.getActivity(
                    context, 4610, launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_qr_scan_btn, scanPending)

                val createIntent = Intent(launchIntent).apply {
                    action = "com.apps4all.qr.ACTION_QUICK_CREATE"
                    putExtra(EXTRA_QUICK_CREATE, true)
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
                }
                val createPending = PendingIntent.getActivity(
                    context, 4611, createIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_qr_create_btn, createPending)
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

const WIDGET_MODULE_KT = `package com.apps4all.qr

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class QrWidgetModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "QrWidgetBridge"

    @ReactMethod
    fun consumeQuickCreateIntent(promise: Promise) {
        try {
            val activity = reactApplicationContext.currentActivity
            val intent = activity?.intent
            val isQuick = intent?.getBooleanExtra(QrWidgetProvider.EXTRA_QUICK_CREATE, false) == true
            if (isQuick) {
                intent?.removeExtra(QrWidgetProvider.EXTRA_QUICK_CREATE)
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

const WIDGET_PACKAGE_KT = `package com.apps4all.qr

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class QrWidgetPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
        listOf(QrWidgetModule(reactContext))

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
        emptyList()
}
`;

function writeFileEnsureDir(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

module.exports = function withQrWidget(config) {
  config = withDangerousMod(config, [
    "android",
    async (config) => {
      const mainDir = path.join(config.modRequest.platformProjectRoot, "app", "src", "main");
      const pkgDir = path.join(mainDir, "java", "com", "apps4all", "qr");
      const resDir = path.join(mainDir, "res");

      writeFileEnsureDir(path.join(pkgDir, "QrWidgetProvider.kt"), WIDGET_PROVIDER_KT);
      writeFileEnsureDir(path.join(pkgDir, "QrWidgetModule.kt"), WIDGET_MODULE_KT);
      writeFileEnsureDir(path.join(pkgDir, "QrWidgetPackage.kt"), WIDGET_PACKAGE_KT);

      writeFileEnsureDir(path.join(resDir, "values", "widget_qr_colors.xml"), WIDGET_COLORS_LIGHT);
      writeFileEnsureDir(path.join(resDir, "values-night", "widget_qr_colors.xml"), WIDGET_COLORS_DARK);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_bg_qr.xml"), WIDGET_BG_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_primary_btn_qr.xml"), WIDGET_PRIMARY_BTN);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_sec_btn_qr.xml"), WIDGET_SEC_BTN);
      writeFileEnsureDir(path.join(resDir, "layout", "widget_qr_4all.xml"), WIDGET_LAYOUT_XML);
      writeFileEnsureDir(path.join(resDir, "xml", "widget_qr_4all_info.xml"), WIDGET_INFO_XML);

      const previewSrc = path.join(config.modRequest.projectRoot, "assets", "widget_preview_qr.png");
      if (fs.existsSync(previewSrc)) {
        const nodpiDir = path.join(resDir, "drawable-nodpi");
        fs.mkdirSync(nodpiDir, { recursive: true });
        fs.copyFileSync(previewSrc, path.join(nodpiDir, "widget_preview_qr.png"));
      }

      return config;
    },
  ]);

  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("QrWidgetPackage()")) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(QrWidgetPackage())`,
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
        (r) => r.$?.["android:name"] === "com.apps4all.qr.QrWidgetProvider",
      );
      if (!exists) {
        mainApp.receiver.push({
          $: {
            "android:name": "com.apps4all.qr.QrWidgetProvider",
            "android:exported": "true",
            "android:label": "QR 4All",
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
                "android:resource": "@xml/widget_qr_4all_info",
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

