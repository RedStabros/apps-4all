package com.apps4all.audioengine

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.widget.RemoteViews

class ReproductorWidgetProvider : AppWidgetProvider() {

    companion object {
        @Volatile
        private var lastTitle: String = "Reproductor 4All"
        @Volatile
        private var lastArtist: String = "Toca para abrir tu música"
        @Volatile
        private var lastIsPlaying: Boolean = false
        @Volatile
        private var shuffleModeIdx: Int = 0 // 0=off, 1=cycle, 2=full
        @Volatile
        private var repeatModeIdx: Int = 0  // 0=off, 1=all, 2=one

        fun getShuffleMode(): Int = shuffleModeIdx
        fun getRepeatMode(): Int = repeatModeIdx

        fun cycleShuffleState(context: Context) {
            shuffleModeIdx = (shuffleModeIdx + 1) % 3
            refreshAll(context)
        }

        fun cycleRepeatState(context: Context) {
            repeatModeIdx = (repeatModeIdx + 1) % 3
            refreshAll(context)
        }

        fun updateAllWidgets(
            context: Context,
            title: String,
            artist: String,
            isPlaying: Boolean
        ) {
            lastTitle = title
            lastArtist = artist
            lastIsPlaying = isPlaying
            refreshAll(context)
        }

        private fun refreshAll(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, ReproductorWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            for (appWidgetId in ids) {
                manager.updateAppWidget(appWidgetId, buildViews(context, R.layout.widget_reproductor_4all))
            }
            ReproductorMediumWidgetProvider.refreshAll(context)
        }

        fun buildViews(context: Context, layoutRes: Int): RemoteViews {
            val views = RemoteViews(context.packageName, layoutRes)
            views.setTextViewText(R.id.widget_track_title, lastTitle)
            views.setTextViewText(R.id.widget_track_artist, lastArtist)
            views.setImageViewResource(
                R.id.widget_btn_play_pause,
                if (lastIsPlaying) android.R.drawable.ic_media_pause else android.R.drawable.ic_media_play
            )

            // Shuffle vector icon (off / cycle / full)
            views.setImageViewResource(
                R.id.widget_btn_shuffle,
                if (shuffleModeIdx == 2) R.drawable.ic_widget_shuffle_all else R.drawable.ic_widget_shuffle
            )
            views.setInt(
                R.id.widget_btn_shuffle,
                "setColorFilter",
                if (shuffleModeIdx > 0) Color.parseColor("#2DD4BF") else Color.parseColor("#71717A")
            )

            // Repeat vector icon (off / all / one)
            views.setImageViewResource(
                R.id.widget_btn_repeat,
                if (repeatModeIdx == 2) R.drawable.ic_widget_repeat_one else R.drawable.ic_widget_repeat
            )
            views.setInt(
                R.id.widget_btn_repeat,
                "setColorFilter",
                if (repeatModeIdx > 0) Color.parseColor("#2DD4BF") else Color.parseColor("#71717A")
            )

            // Open app on container click
            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launchIntent != null) {
                val openPending = PendingIntent.getActivity(
                    context, 4400, launchIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                views.setOnClickPendingIntent(R.id.widget_info_container, openPending)
            }

            fun servicePending(actionStr: String, reqCode: Int): PendingIntent {
                val i = Intent(context, AudioPlaybackService::class.java).apply { action = actionStr }
                return PendingIntent.getService(
                    context, reqCode, i,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            }

            views.setOnClickPendingIntent(R.id.widget_btn_prev, servicePending(AudioPlaybackService.ACTION_PREV, 4401))
            views.setOnClickPendingIntent(
                R.id.widget_btn_play_pause,
                servicePending(
                    if (lastIsPlaying) AudioPlaybackService.ACTION_PAUSE else AudioPlaybackService.ACTION_PLAY,
                    4402
                )
            )
            views.setOnClickPendingIntent(R.id.widget_btn_next, servicePending(AudioPlaybackService.ACTION_NEXT, 4403))
            views.setOnClickPendingIntent(R.id.widget_btn_shuffle, servicePending(AudioPlaybackService.ACTION_SHUFFLE, 4404))
            views.setOnClickPendingIntent(R.id.widget_btn_repeat, servicePending(AudioPlaybackService.ACTION_REPEAT, 4405))

            return views
        }
    }

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            appWidgetManager.updateAppWidget(appWidgetId, buildViews(context, R.layout.widget_reproductor_4all))
        }
    }
}
