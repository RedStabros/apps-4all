const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withAndroidManifest,
} = require("@expo/config-plugins");

const WIDGET_COLORS_LIGHT = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_lupa_bg">#FFFFFF</color>
    <color name="widget_lupa_border">#E4E4E7</color>
    <color name="widget_lupa_title">#18181B</color>
    <color name="widget_lupa_subtitle">#71717A</color>
    <color name="widget_lupa_accent">#0F766E</color>
    <color name="widget_lupa_icon_bg">#CCFBF1</color>
    <color name="widget_lupa_torch_off_bg">#F4F4F5</color>
    <color name="widget_lupa_torch_off_text">#52525B</color>
    <color name="widget_lupa_torch_on_bg">#0F766E</color>
    <color name="widget_lupa_torch_on_text">#FFFFFF</color>
</resources>
`;

const WIDGET_COLORS_DARK = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_lupa_bg">#18181B</color>
    <color name="widget_lupa_border">#27272A</color>
    <color name="widget_lupa_title">#FAFAFA</color>
    <color name="widget_lupa_subtitle">#A1A1AA</color>
    <color name="widget_lupa_accent">#2DD4BF</color>
    <color name="widget_lupa_icon_bg">#1A2DD4BF</color>
    <color name="widget_lupa_torch_off_bg">#27272A</color>
    <color name="widget_lupa_torch_off_text">#E4E4E7</color>
    <color name="widget_lupa_torch_on_bg">#2DD4BF</color>
    <color name="widget_lupa_torch_on_text">#09090B</color>
</resources>
`;

const WIDGET_BG_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_lupa_bg" />
    <stroke
        android:width="1dp"
        android:color="@color/widget_lupa_border" />
    <corners android:radius="20dp" />
</shape>
`;

const WIDGET_ICON_BG_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="@color/widget_lupa_icon_bg" />
</shape>
`;

const WIDGET_TORCH_OFF_BG = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_lupa_torch_off_bg" />
    <corners android:radius="14dp" />
</shape>
`;

const WIDGET_TORCH_ON_BG = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_lupa_torch_on_bg" />
    <corners android:radius="14dp" />
</shape>
`;

const WIDGET_ICON_VECTOR = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="@android:color/transparent"
        android:pathData="M11,11m-7,0a7,7 0,1 1,14 0a7,7 0,1 1,-14 0"
        android:strokeWidth="2"
        android:strokeColor="@color/widget_lupa_accent"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:fillColor="@android:color/transparent"
        android:pathData="M21,21l-4.35,-4.35"
        android:strokeWidth="2"
        android:strokeColor="@color/widget_lupa_accent"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`;

const WIDGET_TORCH_ICON_VECTOR = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="@android:color/transparent"
        android:pathData="M18,6c0,2 -2,2 -2,4v10a2,2 0,0 1,-2 2h-4a2,2 0,0 1,-2 -2V10c0,-2 -2,-2 -2,-4V2h12zM6,6h12M12,12h0.01"
        android:strokeWidth="2"
        android:strokeColor="#FFFFFF"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`;

const TORCH_WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_torch_1x1_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_torch_off_lupa"
    android:gravity="center"
    android:orientation="vertical"
    android:padding="6dp">

    <ImageView
        android:id="@+id/widget_torch_1x1_icon"
        android:layout_width="24dp"
        android:layout_height="24dp"
        android:contentDescription="Linterna"
        android:src="@drawable/ic_widget_torch" />

    <TextView
        android:id="@+id/widget_torch_1x1_label"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="2dp"
        android:text="OFF"
        android:textColor="@color/widget_lupa_torch_off_text"
        android:textSize="10sp"
        android:textStyle="bold" />
</LinearLayout>
`;

const TORCH_WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_lupa_torch_1x1"
    android:previewLayout="@layout/widget_lupa_torch_1x1"
    android:previewImage="@drawable/widget_preview_lupa_torch"
    android:minWidth="56dp"
    android:minHeight="56dp"
    android:targetCellWidth="1"
    android:targetCellHeight="1"
    android:resizeMode="none"
    android:updatePeriodMillis="0"
    android:widgetCategory="home_screen" />
`;

const WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg_lupa"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:paddingLeft="12dp"
    android:paddingRight="12dp"
    android:paddingTop="10dp"
    android:paddingBottom="10dp">

    <LinearLayout
        android:id="@+id/widget_lupa_open"
        android:layout_width="0dp"
        android:layout_height="match_parent"
        android:layout_weight="1"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingEnd="8dp">

        <ImageView
            android:layout_width="38dp"
            android:layout_height="38dp"
            android:background="@drawable/widget_icon_bg_lupa"
            android:contentDescription="Lupa 4All"
            android:padding="8dp"
            android:src="@drawable/ic_widget_lupa" />

        <LinearLayout
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="10dp"
            android:layout_weight="1"
            android:orientation="vertical">

            <TextView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:ellipsize="end"
                android:maxLines="1"
                android:text="Lupa 4All"
                android:textColor="@color/widget_lupa_title"
                android:textSize="14sp"
                android:textStyle="bold" />

            <TextView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:ellipsize="end"
                android:maxLines="1"
                android:text="Abrir lupa"
                android:textColor="@color/widget_lupa_subtitle"
                android:textSize="11sp" />
        </LinearLayout>
    </LinearLayout>

    <TextView
        android:id="@+id/widget_lupa_torch_btn"
        android:layout_width="wrap_content"
        android:layout_height="38dp"
        android:background="@drawable/widget_torch_off_lupa"
        android:gravity="center"
        android:paddingLeft="14dp"
        android:paddingRight="14dp"
        android:text="Linterna OFF"
        android:textColor="@color/widget_lupa_torch_off_text"
        android:textSize="12sp"
        android:textStyle="bold" />
</LinearLayout>
`;

const WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_lupa_4all"
    android:previewLayout="@layout/widget_lupa_4all"
    android:previewImage="@drawable/widget_preview_lupa"
    android:minWidth="250dp"
    android:minHeight="56dp"
    android:targetCellWidth="4"
    android:targetCellHeight="1"
    android:resizeMode="horizontal"
    android:updatePeriodMillis="0"
    android:widgetCategory="home_screen" />
`;

const WIDGET_PROVIDER_KT = `package com.apps4all.lupa4all

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.widget.RemoteViews

class LupaWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_TOGGLE_TORCH = "com.apps4all.lupa4all.WIDGET_TOGGLE_TORCH"
        const val PREFS_NAME = "lupa_4all_widget"
        const val KEY_TORCH_ON = "torch_on"

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, LupaWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            for (id in ids) {
                updateWidget(context, manager, id)
            }
            LupaTorchWidgetProvider.updateAllWidgets(context)
        }

        fun toggleHardwareTorch(context: Context): Boolean {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val nextState = !prefs.getBoolean(KEY_TORCH_ON, false)
            return try {
                val cm = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
                val backCameraId = cm.cameraIdList.firstOrNull { id ->
                    val chars = cm.getCameraCharacteristics(id)
                    val hasFlash = chars.get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
                    val facing = chars.get(CameraCharacteristics.LENS_FACING)
                    hasFlash && facing == CameraCharacteristics.LENS_FACING_BACK
                } ?: cm.cameraIdList.firstOrNull { id ->
                    cm.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
                }

                if (backCameraId != null) {
                    cm.setTorchMode(backCameraId, nextState)
                    prefs.edit().putBoolean(KEY_TORCH_ON, nextState).apply()
                    nextState
                } else {
                    false
                }
            } catch (_: Throwable) {
                false
            }
        }

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val isOn = prefs.getBoolean(KEY_TORCH_ON, false)

            val views = RemoteViews(context.packageName, R.layout.widget_lupa_4all)
            views.setTextViewText(R.id.widget_lupa_torch_btn, if (isOn) "Linterna ON" else "Linterna OFF")
            views.setInt(
                R.id.widget_lupa_torch_btn,
                "setBackgroundResource",
                if (isOn) R.drawable.widget_torch_on_lupa else R.drawable.widget_torch_off_lupa
            )
            views.setTextColor(
                R.id.widget_lupa_torch_btn,
                context.getColor(
                    if (isOn) R.color.widget_lupa_torch_on_text else R.color.widget_lupa_torch_off_text
                )
            )

            // Left area: open Lupa 4All
            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launchIntent != null) {
                val openPending = PendingIntent.getActivity(
                    context,
                    4504,
                    launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_lupa_open, openPending)
            }

            // Right button: direct Flashlight ON/OFF without opening app
            val torchIntent = Intent(context, LupaWidgetProvider::class.java).apply {
                action = ACTION_TOGGLE_TORCH
            }
            val torchPending = PendingIntent.getBroadcast(
                context,
                4505,
                torchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_lupa_torch_btn, torchPending)

            manager.updateAppWidget(appWidgetId, views)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_TOGGLE_TORCH) {
            toggleHardwareTorch(context)
            updateAllWidgets(context)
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

const TORCH_WIDGET_PROVIDER_KT = `package com.apps4all.lupa4all

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

class LupaTorchWidgetProvider : AppWidgetProvider() {

    companion object {
        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, LupaTorchWidgetProvider::class.java)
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
            val prefs = context.getSharedPreferences(LupaWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
            val isOn = prefs.getBoolean(LupaWidgetProvider.KEY_TORCH_ON, false)
            val tintColor = context.getColor(
                if (isOn) R.color.widget_lupa_torch_on_text else R.color.widget_lupa_torch_off_text
            )

            val views = RemoteViews(context.packageName, R.layout.widget_lupa_torch_1x1)
            views.setInt(
                R.id.widget_torch_1x1_root,
                "setBackgroundResource",
                if (isOn) R.drawable.widget_torch_on_lupa else R.drawable.widget_torch_off_lupa
            )
            views.setInt(R.id.widget_torch_1x1_icon, "setColorFilter", tintColor)
            views.setTextViewText(R.id.widget_torch_1x1_label, if (isOn) "ON" else "OFF")
            views.setTextColor(R.id.widget_torch_1x1_label, tintColor)

            val torchIntent = Intent(context, LupaTorchWidgetProvider::class.java).apply {
                action = LupaWidgetProvider.ACTION_TOGGLE_TORCH
            }
            val torchPending = PendingIntent.getBroadcast(
                context,
                4506,
                torchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_torch_1x1_root, torchPending)

            manager.updateAppWidget(appWidgetId, views)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == LupaWidgetProvider.ACTION_TOGGLE_TORCH) {
            LupaWidgetProvider.toggleHardwareTorch(context)
            LupaWidgetProvider.updateAllWidgets(context)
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

function writeFileEnsureDir(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

module.exports = function withLupaWidget(config) {
  config = withDangerousMod(config, [
    "android",
    async (config) => {
      const mainDir = path.join(config.modRequest.platformProjectRoot, "app", "src", "main");
      const pkgDir = path.join(mainDir, "java", "com", "apps4all", "lupa4all");
      const resDir = path.join(mainDir, "res");

      writeFileEnsureDir(path.join(pkgDir, "LupaWidgetProvider.kt"), WIDGET_PROVIDER_KT);
      writeFileEnsureDir(path.join(pkgDir, "LupaTorchWidgetProvider.kt"), TORCH_WIDGET_PROVIDER_KT);
      writeFileEnsureDir(path.join(resDir, "values", "widget_lupa_colors.xml"), WIDGET_COLORS_LIGHT);
      writeFileEnsureDir(path.join(resDir, "values-night", "widget_lupa_colors.xml"), WIDGET_COLORS_DARK);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_bg_lupa.xml"), WIDGET_BG_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_icon_bg_lupa.xml"), WIDGET_ICON_BG_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_torch_off_lupa.xml"), WIDGET_TORCH_OFF_BG);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_torch_on_lupa.xml"), WIDGET_TORCH_ON_BG);
      writeFileEnsureDir(path.join(resDir, "drawable", "ic_widget_lupa.xml"), WIDGET_ICON_VECTOR);
      writeFileEnsureDir(path.join(resDir, "drawable", "ic_widget_torch.xml"), WIDGET_TORCH_ICON_VECTOR);
      writeFileEnsureDir(path.join(resDir, "layout", "widget_lupa_4all.xml"), WIDGET_LAYOUT_XML);
      writeFileEnsureDir(path.join(resDir, "xml", "widget_lupa_4all_info.xml"), WIDGET_INFO_XML);
      writeFileEnsureDir(path.join(resDir, "layout", "widget_lupa_torch_1x1.xml"), TORCH_WIDGET_LAYOUT_XML);
      writeFileEnsureDir(path.join(resDir, "xml", "widget_lupa_torch_1x1_info.xml"), TORCH_WIDGET_INFO_XML);

      const assetsDir = path.join(config.modRequest.projectRoot, "assets");
      const nodpiDir = path.join(resDir, "drawable-nodpi");
      fs.mkdirSync(nodpiDir, { recursive: true });
      for (const png of ["widget_preview_lupa.png", "widget_preview_lupa_torch.png"]) {
        const src = path.join(assetsDir, png);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(nodpiDir, png));
        }
      }

      return config;
    },
  ]);

  config = withAndroidManifest(config, (config) => {
    const mainApp = config.modResults.manifest.application?.[0];
    if (mainApp) {
      if (!mainApp.receiver) mainApp.receiver = [];
      const exists = mainApp.receiver.some(
        (r) => r.$?.["android:name"] === "com.apps4all.lupa4all.LupaWidgetProvider",
      );
      if (!exists) {
        mainApp.receiver.push({
          $: {
            "android:name": "com.apps4all.lupa4all.LupaWidgetProvider",
            "android:exported": "true",
            "android:label": "Lupa y Linterna 4All",
          },
          "intent-filter": [
            {
              action: [
                { $: { "android:name": "android.appwidget.action.APPWIDGET_UPDATE" } },
                { $: { "android:name": "com.apps4all.lupa4all.WIDGET_TOGGLE_TORCH" } },
              ],
            },
          ],
          "meta-data": [
            {
              $: {
                "android:name": "android.appwidget.provider",
                "android:resource": "@xml/widget_lupa_4all_info",
              },
            },
          ],
        });
      }
      const existsTorch = mainApp.receiver.some(
        (r) => r.$?.["android:name"] === "com.apps4all.lupa4all.LupaTorchWidgetProvider",
      );
      if (!existsTorch) {
        mainApp.receiver.push({
          $: {
            "android:name": "com.apps4all.lupa4all.LupaTorchWidgetProvider",
            "android:exported": "true",
            "android:label": "Linterna 4All (1x1)",
          },
          "intent-filter": [
            {
              action: [
                { $: { "android:name": "android.appwidget.action.APPWIDGET_UPDATE" } },
                { $: { "android:name": "com.apps4all.lupa4all.WIDGET_TOGGLE_TORCH" } },
              ],
            },
          ],
          "meta-data": [
            {
              $: {
                "android:name": "android.appwidget.provider",
                "android:resource": "@xml/widget_lupa_torch_1x1_info",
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
