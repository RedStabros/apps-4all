const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withAndroidManifest,
} = require("@expo/config-plugins");

const WIDGET_COLORS_LIGHT = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_azar_bg">#FFFFFF</color>
    <color name="widget_azar_border">#E4E4E7</color>
    <color name="widget_azar_title">#18181B</color>
    <color name="widget_azar_subtitle">#71717A</color>
    <color name="widget_azar_accent">#B45309</color>
    <color name="widget_azar_btn_bg">#B45309</color>
    <color name="widget_azar_btn_text">#FFFFFF</color>
    <color name="widget_azar_sec_bg">#F4F4F5</color>
    <color name="widget_azar_sec_text">#18181B</color>
</resources>
`;

const WIDGET_COLORS_DARK = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_azar_bg">#18181B</color>
    <color name="widget_azar_border">#27272A</color>
    <color name="widget_azar_title">#FAFAFA</color>
    <color name="widget_azar_subtitle">#A1A1AA</color>
    <color name="widget_azar_accent">#FBBF24</color>
    <color name="widget_azar_btn_bg">#FBBF24</color>
    <color name="widget_azar_btn_text">#09090B</color>
    <color name="widget_azar_sec_bg">#27272A</color>
    <color name="widget_azar_sec_text">#FAFAFA</color>
</resources>
`;

const WIDGET_BG_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_azar_bg" />
    <stroke
        android:width="1dp"
        android:color="@color/widget_azar_border" />
    <corners android:radius="20dp" />
</shape>
`;

const WIDGET_BTN_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_azar_btn_bg" />
    <corners android:radius="14dp" />
</shape>
`;

const WIDGET_SEC_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_azar_sec_bg" />
    <corners android:radius="14dp" />
</shape>
`;

const WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg_azar"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:paddingLeft="14dp"
    android:paddingRight="12dp"
    android:paddingTop="10dp"
    android:paddingBottom="10dp">

    <LinearLayout
        android:id="@+id/widget_azar_info"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical"
        android:paddingEnd="8dp">

        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="AZAR 4ALL"
            android:textAllCaps="true"
            android:textColor="@color/widget_azar_accent"
            android:textSize="10sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_azar_result"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="1dp"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Toca para lanzar"
            android:textColor="@color/widget_azar_title"
            android:textSize="16sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_azar_meta"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Moneda o Dado"
            android:textColor="@color/widget_azar_subtitle"
            android:textSize="11sp" />
    </LinearLayout>

    <TextView
        android:id="@+id/widget_azar_coin_btn"
        android:layout_width="wrap_content"
        android:layout_height="36dp"
        android:layout_marginEnd="6dp"
        android:background="@drawable/widget_sec_azar"
        android:gravity="center"
        android:paddingLeft="11dp"
        android:paddingRight="11dp"
        android:text="Moneda"
        android:textColor="@color/widget_azar_sec_text"
        android:textSize="11sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_azar_dice_btn"
        android:layout_width="wrap_content"
        android:layout_height="36dp"
        android:background="@drawable/widget_btn_azar"
        android:gravity="center"
        android:paddingLeft="12dp"
        android:paddingRight="12dp"
        android:text="Dado"
        android:textColor="@color/widget_azar_btn_text"
        android:textSize="11sp"
        android:textStyle="bold" />
</LinearLayout>
`;

const WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_azar_4all"
    android:previewLayout="@layout/widget_azar_4all"
    android:previewImage="@drawable/widget_preview_azar"
    android:minWidth="280dp"
    android:minHeight="56dp"
    android:targetCellWidth="4"
    android:targetCellHeight="1"
    android:resizeMode="horizontal"
    android:updatePeriodMillis="0"
    android:widgetCategory="home_screen" />
`;

const WIDGET_PROVIDER_KT = `package com.apps4all.azar4all

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import java.security.SecureRandom

class AzarWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_FLIP_COIN = "com.apps4all.azar4all.WIDGET_FLIP_COIN"
        const val ACTION_ROLL_DICE = "com.apps4all.azar4all.WIDGET_ROLL_DICE"
        private const val PREFS_NAME = "azar_4all_widget"
        private const val KEY_RESULT = "last_result"
        private const val KEY_META = "last_meta"
        private val rng = SecureRandom()

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, AzarWidgetProvider::class.java)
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
            val result = prefs.getString(KEY_RESULT, "Toca para lanzar") ?: "Toca para lanzar"
            val meta = prefs.getString(KEY_META, "Moneda o Dado") ?: "Moneda o Dado"

            val views = RemoteViews(context.packageName, R.layout.widget_azar_4all)
            views.setTextViewText(R.id.widget_azar_result, result)
            views.setTextViewText(R.id.widget_azar_meta, meta)

            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launchIntent != null) {
                val openPending = PendingIntent.getActivity(
                    context, 4620, launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_azar_info, openPending)
            }

            val coinIntent = Intent(context, AzarWidgetProvider::class.java).apply {
                action = ACTION_FLIP_COIN
            }
            views.setOnClickPendingIntent(
                R.id.widget_azar_coin_btn,
                PendingIntent.getBroadcast(
                    context, 4621, coinIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            )

            val diceIntent = Intent(context, AzarWidgetProvider::class.java).apply {
                action = ACTION_ROLL_DICE
            }
            views.setOnClickPendingIntent(
                R.id.widget_azar_dice_btn,
                PendingIntent.getBroadcast(
                    context, 4622, diceIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            )

            manager.updateAppWidget(appWidgetId, views)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        when (intent.action) {
            ACTION_FLIP_COIN -> {
                val res = if (rng.nextBoolean()) "Cara" else "Cruz"
                prefs.edit()
                    .putString(KEY_RESULT, res)
                    .putString(KEY_META, "Moneda lanzada")
                    .apply()
                updateAllWidgets(context)
            }
            ACTION_ROLL_DICE -> {
                val roll = rng.nextInt(6) + 1
                prefs.edit()
                    .putString(KEY_RESULT, "Dado: $roll")
                    .putString(KEY_META, "Resultado 1–6")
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

function writeFileEnsureDir(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

module.exports = function withAzarWidget(config) {
  config = withDangerousMod(config, [
    "android",
    async (config) => {
      const mainDir = path.join(config.modRequest.platformProjectRoot, "app", "src", "main");
      const pkgDir = path.join(mainDir, "java", "com", "apps4all", "azar4all");
      const resDir = path.join(mainDir, "res");

      writeFileEnsureDir(path.join(pkgDir, "AzarWidgetProvider.kt"), WIDGET_PROVIDER_KT);
      writeFileEnsureDir(path.join(resDir, "values", "widget_azar_colors.xml"), WIDGET_COLORS_LIGHT);
      writeFileEnsureDir(path.join(resDir, "values-night", "widget_azar_colors.xml"), WIDGET_COLORS_DARK);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_bg_azar.xml"), WIDGET_BG_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_btn_azar.xml"), WIDGET_BTN_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_sec_azar.xml"), WIDGET_SEC_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "layout", "widget_azar_4all.xml"), WIDGET_LAYOUT_XML);
      writeFileEnsureDir(path.join(resDir, "xml", "widget_azar_4all_info.xml"), WIDGET_INFO_XML);

      const previewSrc = path.join(config.modRequest.projectRoot, "assets", "widget_preview_azar.png");
      if (fs.existsSync(previewSrc)) {
        const nodpiDir = path.join(resDir, "drawable-nodpi");
        fs.mkdirSync(nodpiDir, { recursive: true });
        fs.copyFileSync(previewSrc, path.join(nodpiDir, "widget_preview_azar.png"));
      }

      return config;
    },
  ]);

  config = withAndroidManifest(config, (config) => {
    const mainApp = config.modResults.manifest.application?.[0];
    if (mainApp) {
      if (!mainApp.receiver) mainApp.receiver = [];
      const exists = mainApp.receiver.some(
        (r) => r.$?.["android:name"] === "com.apps4all.azar4all.AzarWidgetProvider",
      );
      if (!exists) {
        mainApp.receiver.push({
          $: {
            "android:name": "com.apps4all.azar4all.AzarWidgetProvider",
            "android:exported": "true",
            "android:label": "Azar 4All",
          },
          "intent-filter": [
            {
              action: [
                { $: { "android:name": "android.appwidget.action.APPWIDGET_UPDATE" } },
                { $: { "android:name": "com.apps4all.azar4all.WIDGET_FLIP_COIN" } },
                { $: { "android:name": "com.apps4all.azar4all.WIDGET_ROLL_DICE" } },
              ],
            },
          ],
          "meta-data": [
            {
              $: {
                "android:name": "android.appwidget.provider",
                "android:resource": "@xml/widget_azar_4all_info",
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

