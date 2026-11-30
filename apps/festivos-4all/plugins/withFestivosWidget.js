const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withMainApplication,
  withAndroidManifest,
} = require("@expo/config-plugins");

const WIDGET_COLORS_LIGHT = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_festivos_bg">#FFFFFF</color>
    <color name="widget_festivos_border">#E4E4E7</color>
    <color name="widget_festivos_title">#18181B</color>
    <color name="widget_festivos_subtitle">#71717A</color>
    <color name="widget_festivos_accent">#B45309</color>
    <color name="widget_festivos_badge_bg">#FEF3C7</color>
    <color name="widget_festivos_badge_text">#92400E</color>
    <color name="widget_festivos_today_bg">#B45309</color>
    <color name="widget_festivos_today_text">#FFFFFF</color>
    <color name="widget_festivos_c0_bg">#FEF3C7</color>
    <color name="widget_festivos_c0_text">#B45309</color>
    <color name="widget_festivos_c1_bg">#F3E8FF</color>
    <color name="widget_festivos_c1_text">#7E22CE</color>
    <color name="widget_festivos_c2_bg">#D1FAE5</color>
    <color name="widget_festivos_c2_text">#047857</color>
    <color name="widget_festivos_multi_bg">#E0F2FE</color>
    <color name="widget_festivos_multi_text">#0369A1</color>
</resources>
`;

const WIDGET_COLORS_DARK = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="widget_festivos_bg">#18181B</color>
    <color name="widget_festivos_border">#27272A</color>
    <color name="widget_festivos_title">#FAFAFA</color>
    <color name="widget_festivos_subtitle">#A1A1AA</color>
    <color name="widget_festivos_accent">#FBBF24</color>
    <color name="widget_festivos_badge_bg">#33FBBF24</color>
    <color name="widget_festivos_badge_text">#FBBF24</color>
    <color name="widget_festivos_today_bg">#FBBF24</color>
    <color name="widget_festivos_today_text">#09090B</color>
    <color name="widget_festivos_c0_bg">#33FBBF24</color>
    <color name="widget_festivos_c0_text">#FBBF24</color>
    <color name="widget_festivos_c1_bg">#38A855F7</color>
    <color name="widget_festivos_c1_text">#C084FC</color>
    <color name="widget_festivos_c2_bg">#3310B981</color>
    <color name="widget_festivos_c2_text">#34D399</color>
    <color name="widget_festivos_multi_bg">#3838BDF8</color>
    <color name="widget_festivos_multi_text">#38BDF8</color>
</resources>
`;

const WIDGET_BG_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_festivos_bg" />
    <stroke
        android:width="1dp"
        android:color="@color/widget_festivos_border" />
    <corners android:radius="20dp" />
</shape>
`;

const WIDGET_BADGE_DRAWABLE = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="@color/widget_festivos_badge_bg" />
    <corners android:radius="999dp" />
</shape>
`;

const makeOvalDrawable = (colorName) => `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="@color/${colorName}" />
</shape>
`;

// Compact 4x1 Next Holiday Widget Layout
const WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_festivos_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg_festivos"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:paddingLeft="16dp"
    android:paddingRight="14dp"
    android:paddingTop="10dp"
    android:paddingBottom="10dp">

    <LinearLayout
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_weight="1"
        android:orientation="vertical"
        android:paddingEnd="10dp">

        <TextView
            android:id="@+id/widget_festivos_header"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="PRÓXIMO FESTIVO"
            android:textAllCaps="true"
            android:textColor="@color/widget_festivos_accent"
            android:textSize="10sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_festivos_name"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="2dp"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Abre Festivos 4All"
            android:textColor="@color/widget_festivos_title"
            android:textSize="15sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_festivos_meta"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="1dp"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Calendario offline"
            android:textColor="@color/widget_festivos_subtitle"
            android:textSize="11sp" />
    </LinearLayout>

    <TextView
        android:id="@+id/widget_festivos_badge"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:background="@drawable/widget_badge_festivos"
        android:paddingLeft="11dp"
        android:paddingRight="11dp"
        android:paddingTop="6dp"
        android:paddingBottom="6dp"
        android:text="Offline"
        android:textColor="@color/widget_festivos_badge_text"
        android:textSize="11sp"
        android:textStyle="bold" />
</LinearLayout>
`;

const WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_festivos_4all"
    android:previewLayout="@layout/widget_festivos_4all"
    android:previewImage="@drawable/widget_preview_festivos"
    android:minWidth="250dp"
    android:minHeight="56dp"
    android:targetCellWidth="4"
    android:targetCellHeight="1"
    android:resizeMode="horizontal"
    android:updatePeriodMillis="21600000"
    android:widgetCategory="home_screen" />
`;

// Build compact 42-cell (6x7, row 6 collapsible) Monthly Calendar XML layout
function buildCalendarLayoutXml() {
  const daysHeader = ["D", "L", "M", "M", "J", "V", "S"]
    .map(
      (d) => `        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="center"
            android:text="${d}"
            android:textColor="@color/widget_festivos_subtitle"
            android:textSize="10sp"
            android:textStyle="bold" />`,
    )
    .join("\n");

  let rowsXml = "";
  for (let r = 0; r < 6; r++) {
    rowsXml += `    <LinearLayout
        android:id="@+id/cal_row_${r}"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:gravity="center_vertical"
        android:orientation="horizontal">\n`;
    for (let c = 0; c < 7; c++) {
      const idx = r * 7 + c;
      rowsXml += `        <TextView
            android:id="@+id/cal_cell_${idx}"
            android:layout_width="0dp"
            android:layout_height="26dp"
            android:layout_weight="1"
            android:layout_margin="1dp"
            android:gravity="center"
            android:text=""
            android:textColor="@color/widget_festivos_title"
            android:textSize="12sp" />\n`;
    }
    rowsXml += `    </LinearLayout>\n`;
  }

  return `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_cal_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg_festivos"
    android:orientation="vertical"
    android:paddingLeft="12dp"
    android:paddingRight="12dp"
    android:paddingTop="10dp"
    android:paddingBottom="10dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:layout_marginBottom="4dp">

        <TextView
            android:id="@+id/widget_cal_prev"
            android:layout_width="32dp"
            android:layout_height="28dp"
            android:gravity="center"
            android:text="‹"
            android:textColor="@color/widget_festivos_accent"
            android:textSize="20sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_cal_month"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:gravity="center"
            android:text="Calendario"
            android:textColor="@color/widget_festivos_title"
            android:textSize="14sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_cal_next"
            android:layout_width="32dp"
            android:layout_height="28dp"
            android:gravity="center"
            android:text="›"
            android:textColor="@color/widget_festivos_accent"
            android:textSize="20sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="horizontal"
        android:layout_marginBottom="2dp">
${daysHeader}
    </LinearLayout>

${rowsXml}
    <TextView
        android:id="@+id/widget_cal_legend"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:ellipsize="end"
        android:maxLines="1"
        android:gravity="center"
        android:text=""
        android:textColor="@color/widget_festivos_subtitle"
        android:textSize="10sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_cal_footer"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="2dp"
        android:ellipsize="end"
        android:maxLines="2"
        android:gravity="center"
        android:text="Festivos 4All"
        android:textColor="@color/widget_festivos_accent"
        android:textSize="11sp"
        android:textStyle="bold" />
</LinearLayout>
`;
}

const CALENDAR_WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_festivos_calendar"
    android:previewLayout="@layout/widget_festivos_calendar"
    android:previewImage="@drawable/widget_preview_festivos_cal"
    android:minWidth="280dp"
    android:minHeight="210dp"
    android:targetCellWidth="4"
    android:targetCellHeight="3"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="21600000"
    android:widgetCategory="home_screen" />
`;

const WIDGET_PROVIDER_KT = `package com.apps4all.festivos

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.widget.RemoteViews
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

class FestivosWidgetProvider : AppWidgetProvider() {

    companion object {
        const val PREFS_NAME = "festivos_4all_widget"
        const val KEY_HEADER = "header_label"
        const val KEY_NAME = "holiday_name"
        const val KEY_DATE = "holiday_date"
        const val KEY_COUNTRY = "country_label"
        const val KEY_BADGE = "badge_text"
        const val KEY_HOLIDAY_DATES = "holiday_dates_csv"

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, FestivosWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            for (id in ids) {
                updateWidget(context, manager, id)
            }
            FestivosCalendarWidgetProvider.updateAllWidgets(context)
        }

        private fun computeFreshDaysBadge(dateStr: String, fallbackBadge: String): String {
            if (dateStr.length < 10) return fallbackBadge
            return try {
                val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.US)
                val target = sdf.parse(dateStr.substring(0, 10)) ?: return fallbackBadge
                val todayCal = Calendar.getInstance().apply {
                    set(Calendar.HOUR_OF_DAY, 0)
                    set(Calendar.MINUTE, 0)
                    set(Calendar.SECOND, 0)
                    set(Calendar.MILLISECOND, 0)
                }
                val targetCal = Calendar.getInstance().apply {
                    time = target
                    set(Calendar.HOUR_OF_DAY, 0)
                    set(Calendar.MINUTE, 0)
                    set(Calendar.SECOND, 0)
                    set(Calendar.MILLISECOND, 0)
                }
                val diffDays = ((targetCal.timeInMillis - todayCal.timeInMillis) / 86_400_000L).toInt()
                when {
                    diffDays < 0 -> fallbackBadge
                    diffDays == 0 -> "Hoy"
                    diffDays == 1 -> "Mañana"
                    else -> if (fallbackBadge.any { it.isDigit() }) {
                        fallbackBadge.replaceFirst(Regex("\\\\d+"), diffDays.toString())
                    } else {
                        "$diffDays d"
                    }
                }
            } catch (_: Exception) {
                fallbackBadge
            }
        }

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val header = prefs.getString(KEY_HEADER, "PRÓXIMO FESTIVO") ?: "PRÓXIMO FESTIVO"
            val name = prefs.getString(KEY_NAME, "Abre Festivos 4All") ?: "Abre Festivos 4All"
            val dateStr = prefs.getString(KEY_DATE, "") ?: ""
            val country = prefs.getString(KEY_COUNTRY, "Calendario offline") ?: ""
            val savedBadge = prefs.getString(KEY_BADGE, "Offline") ?: "Offline"
            val badge = computeFreshDaysBadge(dateStr, savedBadge)

            val meta = if (dateStr.isNotBlank() && country.isNotBlank()) {
                "$dateStr • $country"
            } else if (dateStr.isNotBlank()) {
                dateStr
            } else {
                country
            }

            val views = RemoteViews(context.packageName, R.layout.widget_festivos_4all)
            views.setTextViewText(R.id.widget_festivos_header, header)
            views.setTextViewText(R.id.widget_festivos_name, name)
            views.setTextViewText(R.id.widget_festivos_meta, meta)
            views.setTextViewText(R.id.widget_festivos_badge, badge)

            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launchIntent != null) {
                val pending = PendingIntent.getActivity(
                    context,
                    4501,
                    launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_festivos_root, pending)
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

const CALENDAR_WIDGET_PROVIDER_KT = `package com.apps4all.festivos

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Typeface
import android.text.SpannableString
import android.text.SpannableStringBuilder
import android.text.style.ForegroundColorSpan
import android.text.style.StyleSpan
import android.view.View
import android.widget.RemoteViews
import java.util.Calendar
import java.util.Locale

class FestivosCalendarWidgetProvider : AppWidgetProvider() {

    companion object {
        const val ACTION_PREV_MONTH = "com.apps4all.festivos.WIDGET_PREV_MONTH"
        const val ACTION_NEXT_MONTH = "com.apps4all.festivos.WIDGET_NEXT_MONTH"
        private const val KEY_OFFSET = "cal_month_offset"

        private val MONTHS_ES = arrayOf(
            "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
            "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
        )

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, FestivosCalendarWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            for (id in ids) {
                updateWidget(context, manager, id)
            }
        }

        private data class HolidayEntry(val countryIdx: Int, val code: String, val name: String)

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(FestivosWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
            val offset = prefs.getInt(KEY_OFFSET, 0)
            val rawPayload = prefs.getString(FestivosWidgetProvider.KEY_HOLIDAY_DATES, "") ?: ""

            // Parse line 0 = legend ("0|CO|🇨🇴 CO,1|DE|🇩🇪 DE"), lines 1..N = "YYYY-MM-DD|idx|code|name"
            val lines = rawPayload.split("\\n")
            val legendLine = lines.firstOrNull() ?: ""
            val holidayMap = HashMap<String, MutableList<HolidayEntry>>()

            for (idxLine in 1 until lines.size) {
                val parts = lines[idxLine].split("|")
                if (parts.size >= 4 && parts[0].length >= 10) {
                    val iso = parts[0].substring(0, 10)
                    val cIdx = parts[1].toIntOrNull() ?: 0
                    val code = parts[2]
                    val name = parts[3]
                    val list = holidayMap.getOrPut(iso) { mutableListOf() }
                    if (list.none { it.code == code && it.name == name }) {
                        list.add(HolidayEntry(cIdx, code, name))
                    }
                }
            }

            val today = Calendar.getInstance()
            val todayY = today.get(Calendar.YEAR)
            val todayM = today.get(Calendar.MONTH)
            val todayD = today.get(Calendar.DAY_OF_MONTH)

            val cal = Calendar.getInstance().apply {
                set(Calendar.DAY_OF_MONTH, 1)
                add(Calendar.MONTH, offset)
            }
            val year = cal.get(Calendar.YEAR)
            val month = cal.get(Calendar.MONTH)
            val firstDow = cal.get(Calendar.DAY_OF_WEEK) - 1 // 0=Sun..6=Sat
            val daysInMonth = cal.getActualMaximum(Calendar.DAY_OF_MONTH)

            val views = RemoteViews(context.packageName, R.layout.widget_festivos_calendar)
            views.setTextViewText(R.id.widget_cal_month, "\${MONTHS_ES[month]} $year")

            val titleColor = context.getColor(R.color.widget_festivos_title)
            val todayTextColor = context.getColor(R.color.widget_festivos_today_text)
            val c0Text = context.getColor(R.color.widget_festivos_c0_text)
            val c1Text = context.getColor(R.color.widget_festivos_c1_text)
            val c2Text = context.getColor(R.color.widget_festivos_c2_text)
            val multiText = context.getColor(R.color.widget_festivos_multi_text)

            val colorTexts = intArrayOf(c0Text, c1Text, c2Text)
            val colorBgs = intArrayOf(
                R.drawable.widget_holiday_c0,
                R.drawable.widget_holiday_c1,
                R.drawable.widget_holiday_c2
            )

            // Build colored country legend if >= 2 countries selected
            val legendItems = legendLine.split(",").mapNotNull { seg ->
                val p = seg.split("|")
                if (p.size >= 3) Pair(p[0].toIntOrNull() ?: 0, p[2]) else null
            }
            if (legendItems.size >= 2) {
                val sb = SpannableStringBuilder()
                legendItems.forEachIndexed { i, (cIdx, label) ->
                    if (i > 0) sb.append("   ")
                    val start = sb.length
                    sb.append("● ")
                    sb.setSpan(ForegroundColorSpan(colorTexts[cIdx % 3]), start, sb.length, 0)
                    sb.append(label)
                }
                views.setViewVisibility(R.id.widget_cal_legend, View.VISIBLE)
                views.setTextViewText(R.id.widget_cal_legend, sb)
            } else {
                views.setViewVisibility(R.id.widget_cal_legend, View.GONE)
            }

            // Hide row 5 (6th week) if not needed so there is zero wasted vertical space
            val needsRow5 = (firstDow + daysInMonth) > 35
            views.setViewVisibility(R.id.cal_row_5, if (needsRow5) View.VISIBLE else View.GONE)

            val monthHighlights = mutableListOf<String>()
            val res = context.resources
            val pkg = context.packageName

            for (i in 0 until 42) {
                val cellId = res.getIdentifier("cal_cell_$i", "id", pkg)
                if (cellId == 0) continue
                val dayNum = i - firstDow + 1
                if (dayNum < 1 || dayNum > daysInMonth) {
                    views.setTextViewText(cellId, "")
                    views.setInt(cellId, "setBackgroundResource", 0)
                } else {
                    val iso = String.format(Locale.US, "%04d-%02d-%02d", year, month + 1, dayNum)
                    val isToday = (year == todayY && month == todayM && dayNum == todayD)
                    val entries = holidayMap[iso]
                    val isHoliday = !entries.isNullOrEmpty()

                    if (isHoliday && entries != null) {
                        val first = entries.first()
                        val tag = if (legendItems.size >= 2) " (\${first.code})" else ""
                        if (monthHighlights.size < 3) {
                            monthHighlights.add("$dayNum: \${first.name}$tag")
                        }
                    }

                    val label = SpannableString(dayNum.toString()).apply {
                        if (isToday || isHoliday) {
                            setSpan(StyleSpan(Typeface.BOLD), 0, length, 0)
                        }
                    }
                    views.setTextViewText(cellId, label)

                    when {
                        isToday -> {
                            views.setInt(cellId, "setBackgroundResource", R.drawable.widget_today_festivos)
                            views.setTextColor(cellId, todayTextColor)
                        }
                        isHoliday && entries != null -> {
                            val distinctCountries = entries.map { it.countryIdx }.distinct()
                            if (distinctCountries.size > 1) {
                                views.setInt(cellId, "setBackgroundResource", R.drawable.widget_holiday_multi)
                                views.setTextColor(cellId, multiText)
                            } else {
                                val ci = distinctCountries.first() % 3
                                views.setInt(cellId, "setBackgroundResource", colorBgs[ci])
                                views.setTextColor(cellId, colorTexts[ci])
                            }
                        }
                        else -> {
                            views.setInt(cellId, "setBackgroundResource", 0)
                            views.setTextColor(cellId, titleColor)
                        }
                    }
                }
            }

            val footerText = if (monthHighlights.isNotEmpty()) {
                monthHighlights.joinToString(" · ")
            } else {
                "Sin festivos en \${MONTHS_ES[month]} $year"
            }
            views.setTextViewText(R.id.widget_cal_footer, footerText)

            // Prev / Next month interactive arrows (up to -24 .. +36 months!)
            val prevIntent = Intent(context, FestivosCalendarWidgetProvider::class.java).apply {
                action = ACTION_PREV_MONTH
            }
            views.setOnClickPendingIntent(
                R.id.widget_cal_prev,
                PendingIntent.getBroadcast(
                    context, 4510, prevIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            )

            val nextIntent = Intent(context, FestivosCalendarWidgetProvider::class.java).apply {
                action = ACTION_NEXT_MONTH
            }
            views.setOnClickPendingIntent(
                R.id.widget_cal_next,
                PendingIntent.getBroadcast(
                    context, 4511, nextIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            )

            // Tap month title or footer to open app
            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launchIntent != null) {
                val openPending = PendingIntent.getActivity(
                    context, 4512, launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_cal_month, openPending)
                views.setOnClickPendingIntent(R.id.widget_cal_footer, openPending)
            }

            manager.updateAppWidget(appWidgetId, views)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        val prefs = context.getSharedPreferences(FestivosWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
        when (intent.action) {
            ACTION_PREV_MONTH -> {
                val cur = prefs.getInt(KEY_OFFSET, 0)
                prefs.edit().putInt(KEY_OFFSET, (cur - 1).coerceAtLeast(-24)).apply()
                updateAllWidgets(context)
            }
            ACTION_NEXT_MONTH -> {
                val cur = prefs.getInt(KEY_OFFSET, 0)
                prefs.edit().putInt(KEY_OFFSET, (cur + 1).coerceAtMost(36)).apply()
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

const WIDGET_MODULE_KT = `package com.apps4all.festivos

import android.content.Context
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class FestivosWidgetModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "FestivosWidgetBridge"

    @ReactMethod
    fun updateWidget(
        headerLabel: String,
        holidayName: String,
        holidayDate: String,
        countryLabel: String,
        badgeText: String,
        holidayDatesCsv: String
    ) {
        val ctx = reactApplicationContext
        val prefs = ctx.getSharedPreferences(FestivosWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit()
            .putString(FestivosWidgetProvider.KEY_HEADER, headerLabel)
            .putString(FestivosWidgetProvider.KEY_NAME, holidayName)
            .putString(FestivosWidgetProvider.KEY_DATE, holidayDate)
            .putString(FestivosWidgetProvider.KEY_COUNTRY, countryLabel)
            .putString(FestivosWidgetProvider.KEY_BADGE, badgeText)
            .putString(FestivosWidgetProvider.KEY_HOLIDAY_DATES, holidayDatesCsv)
            .apply()
        FestivosWidgetProvider.updateAllWidgets(ctx)
    }

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}
}
`;

const WIDGET_PACKAGE_KT = `package com.apps4all.festivos

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class FestivosWidgetPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
        listOf(FestivosWidgetModule(reactContext))

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
        emptyList()
}
`;

function writeFileEnsureDir(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

module.exports = function withFestivosWidget(config) {
  config = withDangerousMod(config, [
    "android",
    async (config) => {
      const mainDir = path.join(config.modRequest.platformProjectRoot, "app", "src", "main");
      const pkgDir = path.join(mainDir, "java", "com", "apps4all", "festivos");
      const resDir = path.join(mainDir, "res");

      writeFileEnsureDir(path.join(pkgDir, "FestivosWidgetProvider.kt"), WIDGET_PROVIDER_KT);
      writeFileEnsureDir(path.join(pkgDir, "FestivosCalendarWidgetProvider.kt"), CALENDAR_WIDGET_PROVIDER_KT);
      writeFileEnsureDir(path.join(pkgDir, "FestivosWidgetModule.kt"), WIDGET_MODULE_KT);
      writeFileEnsureDir(path.join(pkgDir, "FestivosWidgetPackage.kt"), WIDGET_PACKAGE_KT);

      writeFileEnsureDir(path.join(resDir, "values", "widget_festivos_colors.xml"), WIDGET_COLORS_LIGHT);
      writeFileEnsureDir(path.join(resDir, "values-night", "widget_festivos_colors.xml"), WIDGET_COLORS_DARK);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_bg_festivos.xml"), WIDGET_BG_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_badge_festivos.xml"), WIDGET_BADGE_DRAWABLE);
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_today_festivos.xml"), makeOvalDrawable("widget_festivos_today_bg"));
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_holiday_c0.xml"), makeOvalDrawable("widget_festivos_c0_bg"));
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_holiday_c1.xml"), makeOvalDrawable("widget_festivos_c1_bg"));
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_holiday_c2.xml"), makeOvalDrawable("widget_festivos_c2_bg"));
      writeFileEnsureDir(path.join(resDir, "drawable", "widget_holiday_multi.xml"), makeOvalDrawable("widget_festivos_multi_bg"));
      writeFileEnsureDir(path.join(resDir, "layout", "widget_festivos_4all.xml"), WIDGET_LAYOUT_XML);
      writeFileEnsureDir(path.join(resDir, "xml", "widget_festivos_4all_info.xml"), WIDGET_INFO_XML);
      writeFileEnsureDir(path.join(resDir, "layout", "widget_festivos_calendar.xml"), buildCalendarLayoutXml());
      writeFileEnsureDir(path.join(resDir, "xml", "widget_festivos_calendar_info.xml"), CALENDAR_WIDGET_INFO_XML);

      const assetsDir = path.join(config.modRequest.projectRoot, "assets");
      const nodpiDir = path.join(resDir, "drawable-nodpi");
      fs.mkdirSync(nodpiDir, { recursive: true });
      for (const png of ["widget_preview_festivos.png", "widget_preview_festivos_cal.png"]) {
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
    if (!contents.includes("FestivosWidgetPackage()")) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(FestivosWidgetPackage())`,
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  config = withAndroidManifest(config, (config) => {
    const mainApp = config.modResults.manifest.application?.[0];
    if (mainApp) {
      if (!mainApp.receiver) mainApp.receiver = [];

      const addReceiver = (name, label, xmlRes, extraActions = []) => {
        if (mainApp.receiver.some((r) => r.$?.["android:name"] === name)) return;
        mainApp.receiver.push({
          $: { "android:name": name, "android:exported": "true", "android:label": label },
          "intent-filter": [
            {
              action: [
                { $: { "android:name": "android.appwidget.action.APPWIDGET_UPDATE" } },
                ...extraActions.map((a) => ({ $: { "android:name": a } })),
              ],
            },
          ],
          "meta-data": [
            { $: { "android:name": "android.appwidget.provider", "android:resource": xmlRes } },
          ],
        });
      };

      addReceiver(
        "com.apps4all.festivos.FestivosWidgetProvider",
        "Festivos 4All · Próximo",
        "@xml/widget_festivos_4all_info",
      );
      addReceiver(
        "com.apps4all.festivos.FestivosCalendarWidgetProvider",
        "Festivos 4All · Mes",
        "@xml/widget_festivos_calendar_info",
        [
          "com.apps4all.festivos.WIDGET_PREV_MONTH",
          "com.apps4all.festivos.WIDGET_NEXT_MONTH",
        ],
      );
    }
    return config;
  });

  return config;
};
