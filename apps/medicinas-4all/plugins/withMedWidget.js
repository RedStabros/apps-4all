const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withMainApplication,
  withAndroidManifest,
} = require("@expo/config-plugins");

const WIDGET_COLORS_LIGHT = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_med_bg">#FFFFFF</color>
    <color name="widget_med_border">#E4E4E7</color>
    <color name="widget_med_card">#F4F4F5</color>
    <color name="widget_med_footer_bg">#F0FDFA</color>
    <color name="widget_med_title">#18181B</color>
    <color name="widget_med_subtitle">#52525B</color>
    <color name="widget_med_accent">#0F766E</color>
    <color name="widget_med_overdue">#B45309</color>
    <color name="widget_med_btn_bg">#0F766E</color>
    <color name="widget_med_btn_text">#FFFFFF</color>
</resources>
`;

const WIDGET_COLORS_DARK = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_med_bg">#18181B</color>
    <color name="widget_med_border">#27272A</color>
    <color name="widget_med_card">#27272A</color>
    <color name="widget_med_footer_bg">#042F2E</color>
    <color name="widget_med_title">#FAFAFA</color>
    <color name="widget_med_subtitle">#A1A1AA</color>
    <color name="widget_med_accent">#2DD4BF</color>
    <color name="widget_med_overdue">#FBBF24</color>
    <color name="widget_med_btn_bg">#0F766E</color>
    <color name="widget_med_btn_text">#FFFFFF</color>
</resources>
`;

const WIDGET_BG_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_med_bg" />
    <stroke
        android:width="1dp"
        android:color="@color/widget_med_border" />
    <corners android:radius="20dp" />
</shape>
`;

const WIDGET_ITEM_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_med_card" />
    <corners android:radius="12dp" />
</shape>
`;

const WIDGET_FOOTER_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_med_footer_bg" />
    <corners android:radius="10dp" />
</shape>
`;

const WIDGET_BTN_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_med_btn_bg" />
    <corners android:radius="10dp" />
</shape>
`;

const WIDGET_ROW_ITEM_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_med_item_root"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:background="@drawable/widget_item_med"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:paddingLeft="10dp"
    android:paddingRight="8dp"
    android:paddingTop="6dp"
    android:paddingBottom="6dp">

    <TextView
        android:id="@+id/widget_med_item_time"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:minWidth="46dp"
        android:text="08:00"
        android:textColor="@color/widget_med_accent"
        android:textSize="13sp"
        android:textStyle="bold" />

    <LinearLayout
        android:id="@+id/widget_med_item_body"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical"
        android:paddingLeft="6dp"
        android:paddingRight="6dp">

        <TextView
            android:id="@+id/widget_med_item_title"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text=""
            android:textColor="@color/widget_med_title"
            android:textSize="13sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_med_item_sub"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text=""
            android:textColor="@color/widget_med_subtitle"
            android:textSize="11sp" />
    </LinearLayout>

    <TextView
        android:id="@+id/widget_med_item_check"
        android:layout_width="32dp"
        android:layout_height="32dp"
        android:background="@drawable/widget_btn_med"
        android:gravity="center"
        android:text="✓"
        android:textColor="@color/widget_med_btn_text"
        android:textSize="15sp"
        android:textStyle="bold" />
</LinearLayout>
`;

const WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_med_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg_med"
    android:orientation="vertical"
    android:paddingLeft="12dp"
    android:paddingRight="12dp"
    android:paddingTop="9dp"
    android:paddingBottom="9dp">

    <LinearLayout
        android:id="@+id/widget_med_header_box"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:layout_marginBottom="6dp">

        <TextView
            android:id="@+id/widget_med_header"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="MEDICINAS 4ALL"
            android:textAllCaps="true"
            android:textColor="@color/widget_med_accent"
            android:textSize="11sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_med_badge"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text=""
            android:textColor="@color/widget_med_subtitle"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/widget_med_empty_box"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:background="@drawable/widget_item_med"
        android:gravity="center_vertical"
        android:orientation="vertical"
        android:paddingLeft="12dp"
        android:paddingRight="12dp"
        android:paddingTop="8dp"
        android:paddingBottom="8dp"
        android:visibility="gone">

        <TextView
            android:id="@+id/widget_med_empty_title"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Medicinas 4All"
            android:textColor="@color/widget_med_title"
            android:textSize="13sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_med_empty_sub"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Abre la app para programar tus tomas"
            android:textColor="@color/widget_med_subtitle"
            android:textSize="11sp" />
    </LinearLayout>

    <ListView
        android:id="@+id/widget_med_list"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:divider="@android:color/transparent"
        android:dividerHeight="5dp"
        android:scrollbars="none" />

    <LinearLayout
        android:id="@+id/widget_med_footer_box"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="6dp"
        android:background="@drawable/widget_footer_med"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingLeft="10dp"
        android:paddingRight="10dp"
        android:paddingTop="5dp"
        android:paddingBottom="5dp"
        android:visibility="gone">

        <TextView
            android:id="@+id/widget_med_footer_text"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text=""
            android:textColor="@color/widget_med_accent"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>
</LinearLayout>
`;

const WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="250dp"
    android:minHeight="110dp"
    android:targetCellWidth="4"
    android:targetCellHeight="2"
    android:minResizeWidth="180dp"
    android:minResizeHeight="100dp"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="1800000"
    android:initialLayout="@layout/widget_medicinas"
    android:previewLayout="@layout/widget_medicinas"
    android:previewImage="@drawable/widget_preview_medicinas"
    android:widgetCategory="home_screen" />
`;

const WIDGET_INFO_LARGE_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="320dp"
    android:minHeight="180dp"
    android:targetCellWidth="5"
    android:targetCellHeight="3"
    android:minResizeWidth="240dp"
    android:minResizeHeight="140dp"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="1800000"
    android:initialLayout="@layout/widget_medicinas"
    android:previewLayout="@layout/widget_medicinas"
    android:previewImage="@drawable/widget_preview_medicinas"
    android:widgetCategory="home_screen" />
`;

const SERVICE_KT = `package com.apps4all.medicinas4all

import android.content.Context
import android.content.Intent
import android.util.TypedValue
import android.view.View
import android.widget.RemoteViews
import android.widget.RemoteViewsService
import androidx.core.content.ContextCompat
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

class MedicinasWidgetService : RemoteViewsService() {
    override fun onGetViewFactory(intent: Intent): RemoteViewsFactory {
        return MedicinasRemoteViewsFactory(applicationContext)
    }
}

class MedicinasRemoteViewsFactory(private val context: Context) :
    RemoteViewsService.RemoteViewsFactory {

    private var doses: JSONArray = JSONArray()
    private var seniorMode: Boolean = false
    private var discreet: Boolean = false

    override fun onCreate() {
        loadData()
    }

    override fun onDataSetChanged() {
        loadData()
    }

    private fun loadData() {
        try {
            val prefs = context.getSharedPreferences(
                MedicinasWidgetProvider.PREFS_NAME,
                Context.MODE_PRIVATE
            )
            val raw = prefs.getString(MedicinasWidgetProvider.KEY_PAYLOAD, null)
            if (raw.isNullOrEmpty()) {
                doses = JSONArray()
                seniorMode = false
                discreet = false
                return
            }
            val obj = JSONObject(raw)
            doses = obj.optJSONArray("doses") ?: JSONArray()
            seniorMode = obj.optBoolean("seniorMode", false)
            discreet = obj.optBoolean("discreet", false)
        } catch (_: Exception) {
            doses = JSONArray()
        }
    }

    override fun onDestroy() {
        doses = JSONArray()
    }

    override fun getCount(): Int = doses.length()

    private fun isOverdueNow(hhmm: String): Boolean {
        return try {
            val parts = hhmm.split(":")
            if (parts.size != 2) return false
            val h = parts[0].toInt()
            val m = parts[1].toInt()
            val now = Calendar.getInstance()
            val curMin = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE)
            (h * 60 + m) < curMin
        } catch (_: Exception) {
            false
        }
    }

    override fun getViewAt(position: Int): RemoteViews {
        val views = RemoteViews(context.packageName, R.layout.widget_medicinas_item)
        val d = doses.optJSONObject(position) ?: return views

        val hhmm = d.optString("scheduledTime", "")
        val displayTime = d.optString("displayTime", hhmm).ifEmpty { hhmm }
        val title = d.optString("title", "")
        val sub = d.optString("subtitle", "")
        val medId = d.optString("medId", "")
        val patientId = d.optString("patientId", "")
        val dateKey = d.optString("dateKey", "")

        val titleSizeSp = if (seniorMode) 15f else 13f
        val timeSizeSp = if (displayTime.length > 5) {
            if (seniorMode) 13f else 11.5f
        } else {
            if (seniorMode) 15f else 13f
        }
        val subSizeSp = if (seniorMode) 12f else 11f

        val accentColor = ContextCompat.getColor(context, R.color.widget_med_accent)
        val overdueColor = ContextCompat.getColor(context, R.color.widget_med_overdue)

        views.setTextViewText(R.id.widget_med_item_time, displayTime)
        views.setTextViewTextSize(R.id.widget_med_item_time, TypedValue.COMPLEX_UNIT_SP, timeSizeSp)
        views.setTextColor(
            R.id.widget_med_item_time,
            if (isOverdueNow(hhmm)) overdueColor else accentColor
        )

        views.setTextViewText(R.id.widget_med_item_title, title)
        views.setTextViewTextSize(R.id.widget_med_item_title, TypedValue.COMPLEX_UNIT_SP, titleSizeSp)

        if (sub.isNotEmpty()) {
            views.setViewVisibility(R.id.widget_med_item_sub, View.VISIBLE)
            views.setTextViewText(R.id.widget_med_item_sub, sub)
            views.setTextViewTextSize(R.id.widget_med_item_sub, TypedValue.COMPLEX_UNIT_SP, subSizeSp)
        } else {
            views.setViewVisibility(R.id.widget_med_item_sub, View.GONE)
        }

        // Row body tap -> open app on Today tab
        val openFill = Intent().apply {
            putExtra("rowAction", "open_today")
        }
        views.setOnClickFillInIntent(R.id.widget_med_item_body, openFill)
        views.setOnClickFillInIntent(R.id.widget_med_item_time, openFill)

        if (discreet) {
            views.setViewVisibility(R.id.widget_med_item_check, View.GONE)
        } else {
            views.setViewVisibility(R.id.widget_med_item_check, View.VISIBLE)
            val checkFill = Intent().apply {
                putExtra("rowAction", "mark_taken")
                putExtra("medId", medId)
                putExtra("patientId", patientId)
                putExtra("dateKey", dateKey)
                putExtra("scheduledTime", hhmm)
            }
            views.setOnClickFillInIntent(R.id.widget_med_item_check, checkFill)
        }

        return views
    }

    override fun getLoadingView(): RemoteViews? = null
    override fun getViewTypeCount(): Int = 1
    override fun getItemId(position: Int): Long = position.toLong()
    override fun hasStableIds(): Boolean = false
}
`;

const PROVIDER_KT = `package com.apps4all.medicinas4all

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.view.View
import android.widget.RemoteViews
import org.json.JSONArray
import org.json.JSONObject

open class MedicinasWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_ROW_CLICK) {
            val rowAction = intent.getStringExtra("rowAction") ?: "open_today"
            if (rowAction == "mark_taken") {
                val medId = intent.getStringExtra("medId") ?: return
                val patientId = intent.getStringExtra("patientId") ?: return
                val dateKey = intent.getStringExtra("dateKey") ?: return
                val scheduledTime = intent.getStringExtra("scheduledTime") ?: return
                handleQuickMarkTaken(context, medId, patientId, dateKey, scheduledTime)
                updateAllWidgets(context)
            } else {
                val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
                    ?: Intent(Intent.ACTION_MAIN).setPackage(context.packageName)
                launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                launch.putExtra(EXTRA_OPEN_TAB, "today")
                context.startActivity(launch)
            }
        }
    }

    companion object {
        const val PREFS_NAME = "medicinas4all_widget_prefs"
        const val KEY_PAYLOAD = "widget_payload"
        const val KEY_PENDING_TAKEN = "pending_taken_queue"
        const val ACTION_ROW_CLICK = "com.apps4all.medicinas4all.ACTION_ROW_CLICK"
        const val EXTRA_OPEN_TAB = "widget_open_tab"

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val providers = listOf(
                ComponentName(context, MedicinasWidgetProvider::class.java),
                ComponentName(context, MedicinasLargeWidgetProvider::class.java)
            )
            for (component in providers) {
                val ids = manager.getAppWidgetIds(component)
                if (ids.isNotEmpty()) {
                    for (id in ids) {
                        updateWidget(context, manager, id)
                    }
                    manager.notifyAppWidgetViewDataChanged(ids, R.id.widget_med_list)
                }
            }
        }

        private fun handleQuickMarkTaken(
            context: Context,
            medId: String,
            patientId: String,
            dateKey: String,
            scheduledTime: String
        ) {
            try {
                val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                val queueRaw = prefs.getString(KEY_PENDING_TAKEN, "[]") ?: "[]"
                val queue = try { JSONArray(queueRaw) } catch (_: Exception) { JSONArray() }
                val entry = JSONObject().apply {
                    put("medId", medId)
                    put("patientId", patientId)
                    put("dateKey", dateKey)
                    put("scheduledTime", scheduledTime)
                    put("loggedAt", System.currentTimeMillis())
                }
                queue.put(entry)

                val payloadRaw = prefs.getString(KEY_PAYLOAD, null)
                var updatedPayloadRaw = payloadRaw
                if (payloadRaw != null) {
                    val obj = JSONObject(payloadRaw)
                    val doses = obj.optJSONArray("doses") ?: JSONArray()
                    val remaining = JSONArray()
                    var removed = false
                    for (i in 0 until doses.length()) {
                        val d = doses.optJSONObject(i) ?: continue
                        val match = !removed &&
                            d.optString("medId") == medId &&
                            d.optString("scheduledTime") == scheduledTime &&
                            d.optString("dateKey") == dateKey
                        if (match) {
                            removed = true
                        } else {
                            remaining.put(d)
                        }
                    }
                    obj.put("doses", remaining)
                    val prevPending = obj.optInt("pendingCount", remaining.length())
                    val nextPending = if (removed && prevPending > 0) prevPending - 1 else remaining.length()
                    obj.put("pendingCount", nextPending)
                    if (nextPending == 0) {
                        obj.put("badgeText", obj.optString("allDoneBadge", "✓"))
                    } else {
                        val tmpl = obj.optString("pendingBadgeTemplate", "%d")
                        obj.put("badgeText", tmpl.replace("%d", nextPending.toString()))
                    }
                    updatedPayloadRaw = obj.toString()
                }

                prefs.edit()
                    .putString(KEY_PENDING_TAKEN, queue.toString())
                    .apply {
                        if (updatedPayloadRaw != null) putString(KEY_PAYLOAD, updatedPayloadRaw)
                    }
                    .apply()
            } catch (_: Exception) {
                // Non-fatal
            }
        }

        private fun createOpenTabIntent(context: Context, tab: String, reqCode: Int): PendingIntent {
            val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
                ?: Intent(Intent.ACTION_MAIN).setPackage(context.packageName)
            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            launch.putExtra(EXTRA_OPEN_TAB, tab)
            return PendingIntent.getActivity(
                context,
                reqCode,
                launch,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        }

        private fun updateWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val views = RemoteViews(context.packageName, R.layout.widget_medicinas)
            val openToday = createOpenTabIntent(context, "today", 7001)
            views.setOnClickPendingIntent(R.id.widget_med_header_box, openToday)
            views.setOnClickPendingIntent(R.id.widget_med_empty_box, openToday)

            // Attach scrollable RemoteViewsService adapter to ListView
            val serviceIntent = Intent(context, MedicinasWidgetService::class.java).apply {
                putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
                data = Uri.parse(toUri(Intent.URI_INTENT_SCHEME))
            }
            views.setRemoteAdapter(R.id.widget_med_list, serviceIntent)
            views.setEmptyView(R.id.widget_med_list, R.id.widget_med_empty_box)

            // PendingIntent template for clickable rows & ✓ buttons inside ListView (must be MUTABLE for fillInIntent)
            val rowIntent = Intent(context, MedicinasWidgetProvider::class.java).apply {
                action = ACTION_ROW_CLICK
            }
            val mutabilityFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }
            val rowPending = PendingIntent.getBroadcast(context, 7100 + appWidgetId, rowIntent, mutabilityFlag)
            views.setPendingIntentTemplate(R.id.widget_med_list, rowPending)

            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val raw = prefs.getString(KEY_PAYLOAD, null)

            if (raw.isNullOrEmpty()) {
                views.setViewVisibility(R.id.widget_med_empty_box, View.VISIBLE)
                views.setViewVisibility(R.id.widget_med_list, View.GONE)
                views.setViewVisibility(R.id.widget_med_footer_box, View.GONE)
                appWidgetManager.updateAppWidget(appWidgetId, views)
                return
            }

            try {
                val obj = JSONObject(raw)
                val header = obj.optString("header", "MEDICINAS 4ALL")
                val badge = obj.optString("badgeText", "")
                val emptyTitle = obj.optString("emptyTitle", "✓")
                val emptySub = obj.optString("emptySub", "")
                val footerText = obj.optString("footerText", "")
                val footerTab = obj.optString("footerTab", "appts")
                val doses = obj.optJSONArray("doses") ?: JSONArray()

                views.setTextViewText(R.id.widget_med_header, header)
                views.setTextViewText(R.id.widget_med_badge, badge)

                if (doses.length() == 0) {
                    views.setViewVisibility(R.id.widget_med_empty_box, View.VISIBLE)
                    views.setViewVisibility(R.id.widget_med_list, View.GONE)
                    views.setTextViewText(R.id.widget_med_empty_title, emptyTitle)
                    views.setTextViewText(R.id.widget_med_empty_sub, emptySub)
                    views.setViewVisibility(
                        R.id.widget_med_empty_sub,
                        if (emptySub.isNotEmpty()) View.VISIBLE else View.GONE
                    )
                } else {
                    views.setViewVisibility(R.id.widget_med_empty_box, View.GONE)
                    views.setViewVisibility(R.id.widget_med_list, View.VISIBLE)
                }

                if (footerText.isNotEmpty()) {
                    views.setViewVisibility(R.id.widget_med_footer_box, View.VISIBLE)
                    views.setTextViewText(R.id.widget_med_footer_text, footerText)
                    val openFooter = createOpenTabIntent(context, footerTab, 7002)
                    views.setOnClickPendingIntent(R.id.widget_med_footer_box, openFooter)
                } else {
                    views.setViewVisibility(R.id.widget_med_footer_box, View.GONE)
                }
            } catch (_: Exception) {
                views.setViewVisibility(R.id.widget_med_empty_box, View.VISIBLE)
                views.setViewVisibility(R.id.widget_med_list, View.GONE)
                views.setViewVisibility(R.id.widget_med_footer_box, View.GONE)
            }

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}

class MedicinasLargeWidgetProvider : MedicinasWidgetProvider()
`;

const MODULE_KT = `package com.apps4all.medicinas4all

import android.content.Context
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class MedWidgetModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "MedWidget4All"

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}

    @ReactMethod
    fun updateWidgetData(jsonPayload: String) {
        try {
            val ctx = reactApplicationContext
            val prefs = ctx.getSharedPreferences(MedicinasWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
            prefs.edit().putString(MedicinasWidgetProvider.KEY_PAYLOAD, jsonPayload).apply()
            MedicinasWidgetProvider.updateAllWidgets(ctx)
        } catch (_: Exception) {
            // Non-fatal
        }
    }

    @ReactMethod
    fun consumePendingTaken(promise: Promise) {
        try {
            val ctx = reactApplicationContext
            val prefs = ctx.getSharedPreferences(MedicinasWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
            val raw = prefs.getString(MedicinasWidgetProvider.KEY_PENDING_TAKEN, "[]") ?: "[]"
            if (raw != "[]") {
                prefs.edit().putString(MedicinasWidgetProvider.KEY_PENDING_TAKEN, "[]").apply()
            }
            promise.resolve(raw)
        } catch (_: Exception) {
            promise.resolve("[]")
        }
    }

    @ReactMethod
    fun consumeInitialTab(promise: Promise) {
        try {
            val activity = reactApplicationContext.currentActivity
            val intent = activity?.intent
            val tab = intent?.getStringExtra(MedicinasWidgetProvider.EXTRA_OPEN_TAB)
            if (!tab.isNullOrEmpty()) {
                intent.removeExtra(MedicinasWidgetProvider.EXTRA_OPEN_TAB)
                promise.resolve(tab)
            } else {
                promise.resolve(null)
            }
        } catch (_: Exception) {
            promise.resolve(null)
        }
    }
}
`;

const PACKAGE_KT = `package com.apps4all.medicinas4all

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class MedWidgetPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(MedWidgetModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
`;

module.exports = function withMedWidget(config) {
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
        "medicinas4all"
      );

      for (const dir of [
        pkgDir,
        path.join(resDir, "values"),
        path.join(resDir, "values-night"),
        path.join(resDir, "drawable"),
        path.join(resDir, "drawable-nodpi"),
        path.join(resDir, "layout"),
        path.join(resDir, "xml"),
      ]) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(path.join(resDir, "values", "widget_med_colors.xml"), WIDGET_COLORS_LIGHT, "utf8");
      fs.writeFileSync(path.join(resDir, "values-night", "widget_med_colors.xml"), WIDGET_COLORS_DARK, "utf8");
      fs.writeFileSync(path.join(resDir, "drawable", "widget_bg_med.xml"), WIDGET_BG_DRAWABLE, "utf8");
      fs.writeFileSync(path.join(resDir, "drawable", "widget_item_med.xml"), WIDGET_ITEM_DRAWABLE, "utf8");
      fs.writeFileSync(path.join(resDir, "drawable", "widget_footer_med.xml"), WIDGET_FOOTER_DRAWABLE, "utf8");
      fs.writeFileSync(path.join(resDir, "drawable", "widget_btn_med.xml"), WIDGET_BTN_DRAWABLE, "utf8");
      fs.writeFileSync(path.join(resDir, "layout", "widget_medicinas.xml"), WIDGET_LAYOUT_XML, "utf8");
      fs.writeFileSync(path.join(resDir, "layout", "widget_medicinas_item.xml"), WIDGET_ROW_ITEM_XML, "utf8");
      fs.writeFileSync(path.join(resDir, "xml", "widget_medicinas_info.xml"), WIDGET_INFO_XML, "utf8");
      fs.writeFileSync(path.join(resDir, "xml", "widget_medicinas_large_info.xml"), WIDGET_INFO_LARGE_XML, "utf8");

      const previewSrc = path.join(
        config.modRequest.projectRoot,
        "assets",
        "widget_preview_medicinas.png"
      );
      if (fs.existsSync(previewSrc)) {
        fs.copyFileSync(previewSrc, path.join(resDir, "drawable-nodpi", "widget_preview_medicinas.png"));
      }

      fs.writeFileSync(path.join(pkgDir, "MedicinasWidgetService.kt"), SERVICE_KT, "utf8");
      fs.writeFileSync(path.join(pkgDir, "MedicinasWidgetProvider.kt"), PROVIDER_KT, "utf8");
      fs.writeFileSync(path.join(pkgDir, "MedWidgetModule.kt"), MODULE_KT, "utf8");
      fs.writeFileSync(path.join(pkgDir, "MedWidgetPackage.kt"), PACKAGE_KT, "utf8");
      return config;
    },
  ]);

  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("MedWidgetPackage()")) {
      contents = contents.replace(
        "PackageList(this).packages.apply {",
        "PackageList(this).packages.apply {\n              add(MedWidgetPackage())"
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  config = withAndroidManifest(config, (config) => {
    const app = config.modResults.manifest.application?.[0];
    if (!app) return config;

    app.receiver = app.receiver || [];
    const hasReceiver = app.receiver.some(
      (r) => r.$?.["android:name"] === ".MedicinasWidgetProvider"
    );
    if (!hasReceiver) {
      app.receiver.push({
        $: {
          "android:name": ".MedicinasWidgetProvider",
          "android:exported": "true",
          "android:label": "Medicinas 4All (4×2)",
        },
        "intent-filter": [
          {
            action: [
              { $: { "android:name": "android.appwidget.action.APPWIDGET_UPDATE" } },
              { $: { "android:name": "com.apps4all.medicinas4all.ACTION_ROW_CLICK" } },
            ],
          },
        ],
        "meta-data": [
          {
            $: {
              "android:name": "android.appwidget.provider",
              "android:resource": "@xml/widget_medicinas_info",
            },
          },
        ],
      });
    }

    const hasLargeReceiver = app.receiver.some(
      (r) => r.$?.["android:name"] === ".MedicinasLargeWidgetProvider"
    );
    if (!hasLargeReceiver) {
      app.receiver.push({
        $: {
          "android:name": ".MedicinasLargeWidgetProvider",
          "android:exported": "true",
          "android:label": "Medicinas 4All Grande (5×3)",
        },
        "intent-filter": [
          {
            action: [
              { $: { "android:name": "android.appwidget.action.APPWIDGET_UPDATE" } },
              { $: { "android:name": "com.apps4all.medicinas4all.ACTION_ROW_CLICK" } },
            ],
          },
        ],
        "meta-data": [
          {
            $: {
              "android:name": "android.appwidget.provider",
              "android:resource": "@xml/widget_medicinas_large_info",
            },
          },
        ],
      });
    }

    app.service = app.service || [];
    const hasService = app.service.some(
      (s) => s.$?.["android:name"] === ".MedicinasWidgetService"
    );
    if (!hasService) {
      app.service.push({
        $: {
          "android:name": ".MedicinasWidgetService",
          "android:permission": "android.permission.BIND_REMOTEVIEWS",
          "android:exported": "false",
        },
      });
    }

    return config;
  });

  return config;
};
