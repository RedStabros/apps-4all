package com.apps4all.audioengine

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context

class ReproductorMediumWidgetProvider : AppWidgetProvider() {

    companion object {
        fun refreshAll(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, ReproductorMediumWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            if (ids.isEmpty()) return
            for (appWidgetId in ids) {
                manager.updateAppWidget(
                    appWidgetId,
                    ReproductorWidgetProvider.buildViews(context, R.layout.widget_reproductor_medium)
                )
            }
        }
    }

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            appWidgetManager.updateAppWidget(
                appWidgetId,
                ReproductorWidgetProvider.buildViews(context, R.layout.widget_reproductor_medium)
            )
        }
    }
}

