package com.apps4all.audioengine

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.support.v4.media.MediaBrowserCompat
import android.support.v4.media.MediaDescriptionCompat
import android.support.v4.media.MediaMetadataCompat
import android.support.v4.media.session.MediaSessionCompat
import android.support.v4.media.session.PlaybackStateCompat
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import androidx.media.MediaBrowserServiceCompat
import androidx.media.app.NotificationCompat.MediaStyle
import org.json.JSONArray
import java.text.Normalizer

data class AutoQueueItem(
    val id: String,
    val title: String,
    val artist: String,
    val durationMs: Long,
    val folder: String = "Music",
    val uri: String = ""
)

class AudioPlaybackService : MediaBrowserServiceCompat() {

    companion object {
        const val CHANNEL_ID = "reproductor_4all_playback"
        const val NOTIFICATION_ID = 1044
        const val ACTION_PLAY = "com.apps4all.audioengine.ACTION_PLAY"
        const val ACTION_PAUSE = "com.apps4all.audioengine.ACTION_PAUSE"
        const val ACTION_NEXT = "com.apps4all.audioengine.ACTION_NEXT"
        const val ACTION_PREV = "com.apps4all.audioengine.ACTION_PREV"
        const val ACTION_SHUFFLE = "com.apps4all.audioengine.ACTION_SHUFFLE"
        const val ACTION_REPEAT = "com.apps4all.audioengine.ACTION_REPEAT"
        const val ACTION_STOP = "com.apps4all.audioengine.ACTION_STOP"

        private const val CUSTOM_ACTION_SHUFFLE = "com.apps4all.audioengine.CUSTOM_SHUFFLE"
        private const val CUSTOM_ACTION_REPEAT = "com.apps4all.audioengine.CUSTOM_REPEAT"

        private const val PREFS_AUTO_CACHE = "reproductor_4all_auto_cache"
        private const val KEY_QUEUE_JSON = "auto_queue_json"

        private const val ROOT_ID = "ROOT_4ALL"
        private const val QUEUE_ID = "QUEUE_4ALL"
        private const val FOLDERS_ID = "FOLDERS_4ALL"
        private const val ARTISTS_ID = "ARTISTS_4ALL"
        private const val SHUFFLE_ALL_ID = "SHUFFLE_ALL_4ALL"
        private const val FOLDER_PREFIX = "FOLDER_4ALL:"
        private const val ARTIST_PREFIX = "ARTIST_4ALL:"

        // Official Android Auto Media Browser content style keys
        private const val CONTENT_STYLE_SUPPORTED = "android.media.browse.CONTENT_STYLE_SUPPORTED"
        private const val CONTENT_STYLE_PLAYABLE_HINT = "android.media.browse.CONTENT_STYLE_PLAYABLE_HINT"
        private const val CONTENT_STYLE_BROWSABLE_HINT = "android.media.browse.CONTENT_STYLE_BROWSABLE_HINT"
        private const val CONTENT_STYLE_LIST_ITEM_HINT_VALUE = 1

        @Volatile
        var instance: AudioPlaybackService? = null

        @Volatile
        var autoQueue: List<AutoQueueItem> = emptyList()

        private fun parseQueueJson(json: String): List<AutoQueueItem> {
            val arr = JSONArray(json)
            val list = ArrayList<AutoQueueItem>(arr.length())
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                list.add(
                    AutoQueueItem(
                        id = obj.optString("id", "track-$i"),
                        title = obj.optString("title", "Audio"),
                        artist = obj.optString("artist", "Reproductor 4All"),
                        durationMs = obj.optLong("durationMs", 0L),
                        folder = obj.optString("folder", "Music"),
                        uri = obj.optString("uri", "")
                    )
                )
            }
            return list
        }

        fun updateAutoQueueFromJson(json: String, context: Context? = null) {
            try {
                autoQueue = parseQueueJson(json)
                val ctx = context ?: instance?.applicationContext
                if (ctx != null) {
                    ctx.getSharedPreferences(PREFS_AUTO_CACHE, Context.MODE_PRIVATE)
                        .edit()
                        .putString(KEY_QUEUE_JSON, json)
                        .apply()
                }
                instance?.syncMediaSessionQueue()
                instance?.notifyChildrenChanged(ROOT_ID)
                instance?.notifyChildrenChanged(QUEUE_ID)
                instance?.notifyChildrenChanged(FOLDERS_ID)
                instance?.notifyChildrenChanged(ARTISTS_ID)
                instance?.notifyChildrenChanged(SHUFFLE_ALL_ID)
            } catch (_: Exception) {
                // Keep previous queue on malformed JSON
            }
        }

        private fun normalizeSearchText(input: String): String {
            val nfd = Normalizer.normalize(input, Normalizer.Form.NFD)
            return nfd.replace(Regex("\\p{InCombiningDiacriticalMarks}+"), "")
                .lowercase()
                .trim()
        }
    }

    private var mediaSession: MediaSessionCompat? = null
    private var audioManager: AudioManager? = null
    private var focusRequest: AudioFocusRequest? = null
    private var hasAudioFocus: Boolean = false
    private var pausedByTransientFocusLoss: Boolean = false
    private var lastPositionMs: Long = 0L
    private var serviceIsPlaying: Boolean = false
    private var trackEndDispatched: Boolean = false
    private var cachedAppArtwork: Bitmap? = null
    private var lastMetadataKey: String = ""
    private val artworkCache = LinkedHashMap<String, Bitmap>(12, 0.75f, true)

    private val mainHandler = Handler(Looper.getMainLooper())
    private var noisyReceiverRegistered: Boolean = false
    private val becomingNoisyReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action == AudioManager.ACTION_AUDIO_BECOMING_NOISY && serviceIsPlaying) {
                serviceIsPlaying = false
                mainHandler.removeCallbacks(endWatcher)
                AudioEngineModule.instance?.pause()
                AudioEngineModule.instance?.emitMediaButtonAction("PAUSE", null)
                updatePlaybackState(PlaybackStateCompat.STATE_PAUSED, lastPositionMs)
            }
        }
    }
    private val endWatcher = object : Runnable {
        override fun run() {
            if (serviceIsPlaying) {
                val swapped = AudioEngineModule.instance?.consumeCrossfadeSwappedNative() == true
                if (swapped) {
                    trackEndDispatched = false
                    AudioEngineModule.instance?.emitMediaButtonAction("CROSSFADE_SWAPPED", null)
                } else {
                    val finished = AudioEngineModule.instance?.isTrackFinishedNative() == true
                    if (finished && !trackEndDispatched) {
                        trackEndDispatched = true
                        AudioEngineModule.instance?.emitMediaButtonAction("TRACK_ENDED", null)
                    }
                }
                mainHandler.postDelayed(this, 400L)
            }
        }
    }

    override fun onCreate() {
        super.onCreate()
        instance = this
        hydrateAutoQueueFromCache()
        createNotificationChannel()
        initMediaSession()
        initAudioFocus()
        syncMediaSessionQueue()
        try {
            ContextCompat.registerReceiver(
                this,
                becomingNoisyReceiver,
                IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY),
                ContextCompat.RECEIVER_NOT_EXPORTED
            )
            noisyReceiverRegistered = true
        } catch (_: Throwable) {}
    }

    private fun hydrateAutoQueueFromCache() {
        if (autoQueue.isNotEmpty()) return
        try {
            val cached = getSharedPreferences(PREFS_AUTO_CACHE, Context.MODE_PRIVATE)
                .getString(KEY_QUEUE_JSON, null)
            if (!cached.isNullOrBlank()) {
                autoQueue = parseQueueJson(cached)
            }
        } catch (_: Throwable) {}
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Reproducción de Audio 4All",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Controles multimedia locales y Android Auto"
                setShowBadge(false)
            }
            val manager = getSystemService(NotificationManager::class.java)
            manager?.createNotificationChannel(channel)
        }
    }

    private fun dispatchPlayMediaId(mediaId: String) {
        val mod = AudioEngineModule.instance
        if (mod != null) {
            mod.emitMediaButtonAction("PLAY_ID", mediaId)
            return
        }
        // Cold-start fallback when user taps a track from Android Auto before opening phone app
        try {
            val launch = packageManager.getLaunchIntentForPackage(packageName)?.apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            if (launch != null) {
                startActivity(launch)
                mainHandler.postDelayed({
                    AudioEngineModule.instance?.emitMediaButtonAction("PLAY_ID", mediaId)
                }, 1400L)
            }
        } catch (_: Throwable) {}
    }

    private fun initMediaSession() {
        mediaSession = MediaSessionCompat(this, "4AllAudioSession").apply {
            setFlags(
                MediaSessionCompat.FLAG_HANDLES_MEDIA_BUTTONS or
                MediaSessionCompat.FLAG_HANDLES_TRANSPORT_CONTROLS
            )
            setCallback(object : MediaSessionCompat.Callback() {
                override fun onPlay() {
                    pausedByTransientFocusLoss = false
                    requestAudioFocus()
                    AudioEngineModule.instance?.play()
                    AudioEngineModule.instance?.emitMediaButtonAction("PLAY", null)
                    updatePlaybackState(PlaybackStateCompat.STATE_PLAYING, lastPositionMs)
                }

                override fun onPause() {
                    pausedByTransientFocusLoss = false
                    abandonAudioFocus()
                    AudioEngineModule.instance?.pause()
                    AudioEngineModule.instance?.emitMediaButtonAction("PAUSE", null)
                    updatePlaybackState(PlaybackStateCompat.STATE_PAUSED, lastPositionMs)
                }

                override fun onSkipToNext() {
                    AudioEngineModule.instance?.emitMediaButtonAction("NEXT", null)
                }

                override fun onSkipToPrevious() {
                    AudioEngineModule.instance?.emitMediaButtonAction("PREVIOUS", null)
                }

                override fun onPlayFromMediaId(mediaId: String?, extras: Bundle?) {
                    if (!mediaId.isNullOrEmpty()) {
                        dispatchPlayMediaId(mediaId)
                    }
                }

                override fun onSkipToQueueItem(id: Long) {
                    val idx = id.toInt()
                    val queueSnapshot = autoQueue
                    if (idx in queueSnapshot.indices) {
                        dispatchPlayMediaId(queueSnapshot[idx].id)
                    }
                }

                override fun onCustomAction(action: String?, extras: Bundle?) {
                    when (action) {
                        CUSTOM_ACTION_SHUFFLE -> {
                            ReproductorWidgetProvider.cycleShuffleState(this@AudioPlaybackService)
                            AudioEngineModule.instance?.emitMediaButtonAction("SHUFFLE", null)
                            updatePlaybackState(
                                if (serviceIsPlaying) PlaybackStateCompat.STATE_PLAYING else PlaybackStateCompat.STATE_PAUSED,
                                lastPositionMs
                            )
                        }
                        CUSTOM_ACTION_REPEAT -> {
                            ReproductorWidgetProvider.cycleRepeatState(this@AudioPlaybackService)
                            AudioEngineModule.instance?.emitMediaButtonAction("REPEAT", null)
                            updatePlaybackState(
                                if (serviceIsPlaying) PlaybackStateCompat.STATE_PLAYING else PlaybackStateCompat.STATE_PAUSED,
                                lastPositionMs
                            )
                        }
                    }
                }

                override fun onPlayFromSearch(query: String?, extras: Bundle?) {
                    hydrateAutoQueueFromCache()
                    val queueSnapshot = autoQueue
                    if (queueSnapshot.isEmpty()) return

                    val cleanQuery = normalizeSearchText(query ?: "")
                    if (cleanQuery.isEmpty()) {
                        if (serviceIsPlaying) return
                        dispatchPlayMediaId(queueSnapshot.first().id)
                        return
                    }

                    val match = queueSnapshot.firstOrNull { item ->
                        normalizeSearchText(item.title).contains(cleanQuery) ||
                        normalizeSearchText(item.artist).contains(cleanQuery) ||
                        normalizeSearchText(item.folder).contains(cleanQuery)
                    } ?: queueSnapshot.firstOrNull { item ->
                        val tokens = cleanQuery.split(" ").filter { it.length >= 2 }
                        val hay = normalizeSearchText("${item.title} ${item.artist} ${item.folder}")
                        tokens.isNotEmpty() && tokens.any { hay.contains(it) }
                    }

                    if (match != null) {
                        dispatchPlayMediaId(match.id)
                    }
                }

                override fun onStop() {
                    AudioEngineModule.instance?.stop()
                    AudioEngineModule.instance?.emitMediaButtonAction("PAUSE", null)
                    stopForeground(STOP_FOREGROUND_REMOVE)
                    stopSelf()
                }

                override fun onSeekTo(pos: Long) {
                    lastPositionMs = pos
                    AudioEngineModule.instance?.seekTo(pos.toDouble())
                    updatePlaybackState(
                        if (serviceIsPlaying) PlaybackStateCompat.STATE_PLAYING else PlaybackStateCompat.STATE_PAUSED,
                        pos
                    )
                }
            })
            isActive = true
        }
        mediaSession?.sessionToken?.let { token ->
            setSessionToken(token)
        }
    }

    private fun drawableToBitmap(resId: Int, sizePx: Int = 96): Bitmap? {
        return try {
            val d = ContextCompat.getDrawable(this, resId) ?: return null
            val bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)
            d.setBounds(0, 0, sizePx, sizePx)
            d.draw(canvas)
            bmp
        } catch (_: Throwable) {
            null
        }
    }

    // Android Auto MediaBrowserServiceCompat root with full media app UI hints
    override fun onGetRoot(
        clientPackageName: String,
        clientUid: Int,
        rootHints: Bundle?
    ): BrowserRoot {
        hydrateAutoQueueFromCache()
        val extras = Bundle().apply {
            putBoolean(CONTENT_STYLE_SUPPORTED, true)
            putInt(CONTENT_STYLE_BROWSABLE_HINT, CONTENT_STYLE_LIST_ITEM_HINT_VALUE)
            putInt(CONTENT_STYLE_PLAYABLE_HINT, CONTENT_STYLE_LIST_ITEM_HINT_VALUE)
        }
        return BrowserRoot(ROOT_ID, extras)
    }

    private fun autoStr(key: String): String {
        val lang = java.util.Locale.getDefault().language
        return when (lang) {
            "es" -> when (key) {
                "queue" -> "Cola"
                "folders" -> "Carpetas"
                "browse_folders" -> "Explorar por carpeta"
                "artists" -> "Artistas"
                "browse_artists" -> "Explorar por artista"
                "shuffle" -> "Aleatorio"
                "quick_mix" -> "Mezcla rápida"
                "tracks" -> "canciones"
                "unknown" -> "Desconocido"
                else -> key
            }
            "pt" -> when (key) {
                "queue" -> "Fila"
                "folders" -> "Pastas"
                "browse_folders" -> "Explorar por pasta"
                "artists" -> "Artistas"
                "browse_artists" -> "Explorar por artista"
                "shuffle" -> "Aleatório"
                "quick_mix" -> "Mix rápido"
                "tracks" -> "faixas"
                "unknown" -> "Desconhecido"
                else -> key
            }
            "fr" -> when (key) {
                "queue" -> "File"
                "folders" -> "Dossiers"
                "browse_folders" -> "Parcourir par dossier"
                "artists" -> "Artistes"
                "browse_artists" -> "Parcourir par artiste"
                "shuffle" -> "Aléatoire"
                "quick_mix" -> "Mix rapide"
                "tracks" -> "pistes"
                "unknown" -> "Inconnu"
                else -> key
            }
            "de" -> when (key) {
                "queue" -> "Warteschlange"
                "folders" -> "Ordner"
                "browse_folders" -> "Nach Ordner durchsuchen"
                "artists" -> "Künstler"
                "browse_artists" -> "Nach Künstler durchsuchen"
                "shuffle" -> "Zufall"
                "quick_mix" -> "Schnellmix"
                "tracks" -> "Titel"
                "unknown" -> "Unbekannt"
                else -> key
            }
            "it" -> when (key) {
                "queue" -> "Coda"
                "folders" -> "Cartelle"
                "browse_folders" -> "Esplora per cartella"
                "artists" -> "Artisti"
                "browse_artists" -> "Esplora per artista"
                "shuffle" -> "Casuale"
                "quick_mix" -> "Mix rapido"
                "tracks" -> "brani"
                "unknown" -> "Sconosciuto"
                else -> key
            }
            else -> when (key) {
                "queue" -> "Queue"
                "folders" -> "Folders"
                "browse_folders" -> "Browse by folder"
                "artists" -> "Artists"
                "browse_artists" -> "Browse by artist"
                "shuffle" -> "Shuffle"
                "quick_mix" -> "Quick mix"
                "tracks" -> "tracks"
                "unknown" -> "Unknown"
                else -> key
            }
        }
    }

    // Android Auto MediaBrowserServiceCompat browse tree (4 tabs: Queue, Folders, Artists, Shuffle)
    override fun onLoadChildren(
        parentId: String,
        result: Result<MutableList<MediaBrowserCompat.MediaItem>>
    ) {
        hydrateAutoQueueFromCache()
        val items = mutableListOf<MediaBrowserCompat.MediaItem>()

        if (parentId == ROOT_ID) {
            val queueDesc = MediaDescriptionCompat.Builder()
                .setMediaId(QUEUE_ID)
                .setTitle("${autoStr("queue")} (${autoQueue.size})")
                .setSubtitle("Reproductor 4All")
                .setIconBitmap(drawableToBitmap(android.R.drawable.ic_media_play))
                .build()
            items.add(MediaBrowserCompat.MediaItem(queueDesc, MediaBrowserCompat.MediaItem.FLAG_BROWSABLE))

            val folderCount = autoQueue.map { it.folder }.distinct().size
            val foldersDesc = MediaDescriptionCompat.Builder()
                .setMediaId(FOLDERS_ID)
                .setTitle("${autoStr("folders")} ($folderCount)")
                .setSubtitle(autoStr("browse_folders"))
                .setIconBitmap(drawableToBitmap(android.R.drawable.ic_menu_agenda))
                .build()
            items.add(MediaBrowserCompat.MediaItem(foldersDesc, MediaBrowserCompat.MediaItem.FLAG_BROWSABLE))

            val artistCount = autoQueue.map { it.artist }.distinct().size
            val artistsDesc = MediaDescriptionCompat.Builder()
                .setMediaId(ARTISTS_ID)
                .setTitle("${autoStr("artists")} ($artistCount)")
                .setSubtitle(autoStr("browse_artists"))
                .setIconBitmap(drawableToBitmap(android.R.drawable.ic_menu_myplaces))
                .build()
            items.add(MediaBrowserCompat.MediaItem(artistsDesc, MediaBrowserCompat.MediaItem.FLAG_BROWSABLE))

            val shuffleDesc = MediaDescriptionCompat.Builder()
                .setMediaId(SHUFFLE_ALL_ID)
                .setTitle(autoStr("shuffle"))
                .setSubtitle(autoStr("quick_mix"))
                .setIconBitmap(drawableToBitmap(R.drawable.ic_widget_shuffle))
                .build()
            items.add(MediaBrowserCompat.MediaItem(shuffleDesc, MediaBrowserCompat.MediaItem.FLAG_BROWSABLE))
        } else if (parentId == QUEUE_ID) {
            for (track in autoQueue) {
                val desc = MediaDescriptionCompat.Builder()
                    .setMediaId(track.id)
                    .setTitle(track.title)
                    .setSubtitle(track.artist)
                    .build()
                items.add(MediaBrowserCompat.MediaItem(desc, MediaBrowserCompat.MediaItem.FLAG_PLAYABLE))
            }
        } else if (parentId == SHUFFLE_ALL_ID) {
            for (track in autoQueue.shuffled()) {
                val desc = MediaDescriptionCompat.Builder()
                    .setMediaId(track.id)
                    .setTitle(track.title)
                    .setSubtitle(track.artist)
                    .build()
                items.add(MediaBrowserCompat.MediaItem(desc, MediaBrowserCompat.MediaItem.FLAG_PLAYABLE))
            }
        } else if (parentId == FOLDERS_ID) {
            val grouped = autoQueue.groupBy { it.folder }
            for ((folderName, tracks) in grouped) {
                val desc = MediaDescriptionCompat.Builder()
                    .setMediaId("$FOLDER_PREFIX$folderName")
                    .setTitle(folderName)
                    .setSubtitle("${tracks.size} ${autoStr("tracks")}")
                    .build()
                items.add(MediaBrowserCompat.MediaItem(desc, MediaBrowserCompat.MediaItem.FLAG_BROWSABLE))
            }
        } else if (parentId.startsWith(FOLDER_PREFIX)) {
            val targetFolder = parentId.removePrefix(FOLDER_PREFIX)
            for (track in autoQueue.filter { it.folder == targetFolder }) {
                val desc = MediaDescriptionCompat.Builder()
                    .setMediaId(track.id)
                    .setTitle(track.title)
                    .setSubtitle(track.artist)
                    .build()
                items.add(MediaBrowserCompat.MediaItem(desc, MediaBrowserCompat.MediaItem.FLAG_PLAYABLE))
            }
        } else if (parentId == ARTISTS_ID) {
            val unknownLabel = autoStr("unknown")
            val grouped = autoQueue.groupBy { it.artist.ifBlank { unknownLabel } }
            for ((artistName, tracks) in grouped) {
                val desc = MediaDescriptionCompat.Builder()
                    .setMediaId("$ARTIST_PREFIX$artistName")
                    .setTitle(artistName)
                    .setSubtitle("${tracks.size} ${autoStr("tracks")}")
                    .build()
                items.add(MediaBrowserCompat.MediaItem(desc, MediaBrowserCompat.MediaItem.FLAG_BROWSABLE))
            }
        } else if (parentId.startsWith(ARTIST_PREFIX)) {
            val unknownLabel = autoStr("unknown")
            val targetArtist = parentId.removePrefix(ARTIST_PREFIX)
            for (track in autoQueue.filter { it.artist.ifBlank { unknownLabel } == targetArtist }) {
                val desc = MediaDescriptionCompat.Builder()
                    .setMediaId(track.id)
                    .setTitle(track.title)
                    .setSubtitle(track.folder)
                    .build()
                items.add(MediaBrowserCompat.MediaItem(desc, MediaBrowserCompat.MediaItem.FLAG_PLAYABLE))
            }
        }

        result.sendResult(items)
    }

    private fun syncMediaSessionQueue() {
        val queueItems = autoQueue.mapIndexed { index, track ->
            val desc = MediaDescriptionCompat.Builder()
                .setMediaId(track.id)
                .setTitle(track.title)
                .setSubtitle(track.artist)
                .build()
            MediaSessionCompat.QueueItem(desc, index.toLong())
        }
        mediaSession?.setQueue(queueItems)
        mediaSession?.setQueueTitle("Cola de Reproducción")
    }

    private fun getAppArtwork(): Bitmap? {
        if (cachedAppArtwork != null) return cachedAppArtwork
        return try {
            val drawable = packageManager.getApplicationIcon(packageName)
            val bmp = Bitmap.createBitmap(256, 256, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bmp)
            drawable.setBounds(0, 0, canvas.width, canvas.height)
            drawable.draw(canvas)
            cachedAppArtwork = bmp
            bmp
        } catch (_: Throwable) {
            null
        }
    }

    private fun loadEmbeddedArtworkAsync(
        trackKey: String,
        title: String,
        artist: String,
        durationMs: Long
    ) {
        val trackUri = autoQueue.firstOrNull {
            it.title == title && (artist.isBlank() || it.artist == artist)
        }?.uri ?: return
        if (trackUri.isBlank()) return

        synchronized(artworkCache) {
            artworkCache[trackKey]?.let { cached ->
                applyMetadata(title, artist, durationMs, cached)
                return
            }
        }

        Thread {
            val retriever = MediaMetadataRetriever()
            try {
                if (trackUri.startsWith("content://")) {
                    retriever.setDataSource(this, Uri.parse(trackUri))
                } else {
                    val clean = Uri.parse(trackUri).path ?: Uri.decode(trackUri.removePrefix("file://"))
                    retriever.setDataSource(clean)
                }
                val pic = retriever.embeddedPicture ?: return@Thread
                val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                BitmapFactory.decodeByteArray(pic, 0, pic.size, bounds)
                var sample = 1
                while (bounds.outWidth / sample > 512 || bounds.outHeight / sample > 512) {
                    sample *= 2
                }
                val opts = BitmapFactory.Options().apply { inSampleSize = sample }
                val bmp = BitmapFactory.decodeByteArray(pic, 0, pic.size, opts) ?: return@Thread
                synchronized(artworkCache) {
                    if (artworkCache.size >= 12) {
                        val oldestKey = artworkCache.keys.firstOrNull()
                        if (oldestKey != null) artworkCache.remove(oldestKey)
                    }
                    artworkCache[trackKey] = bmp
                }
                mainHandler.post {
                    if (lastMetadataKey == trackKey) {
                        applyMetadata(title, artist, durationMs, bmp)
                    }
                }
            } catch (_: Throwable) {
                // Keep app artwork fallback silently
            } finally {
                try { retriever.release() } catch (_: Throwable) {}
            }
        }.start()
    }

    private fun applyMetadata(title: String, artist: String, durationMs: Long, artwork: Bitmap?) {
        val metadataBuilder = MediaMetadataCompat.Builder()
            .putString(MediaMetadataCompat.METADATA_KEY_MEDIA_ID, "$title-$artist")
            .putString(MediaMetadataCompat.METADATA_KEY_TITLE, title)
            .putString(MediaMetadataCompat.METADATA_KEY_DISPLAY_TITLE, title)
            .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, artist)
            .putString(MediaMetadataCompat.METADATA_KEY_DISPLAY_SUBTITLE, artist)
            .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, "Reproductor 4All")
            .putLong(MediaMetadataCompat.METADATA_KEY_DURATION, durationMs)
        (artwork ?: getAppArtwork())?.let { bmp ->
            metadataBuilder.putBitmap(MediaMetadataCompat.METADATA_KEY_ALBUM_ART, bmp)
            metadataBuilder.putBitmap(MediaMetadataCompat.METADATA_KEY_DISPLAY_ICON, bmp)
        }
        mediaSession?.setMetadata(metadataBuilder.build())
    }

    private fun initAudioFocus() {
        audioManager = getSystemService(Context.AUDIO_SERVICE) as? AudioManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val playbackAttributes = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .build()

            focusRequest = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(playbackAttributes)
                .setAcceptsDelayedFocusGain(false)
                .setOnAudioFocusChangeListener { focusChange ->
                    when (focusChange) {
                        AudioManager.AUDIOFOCUS_LOSS -> {
                            hasAudioFocus = false
                            pausedByTransientFocusLoss = false
                            abandonAudioFocus()
                            if (serviceIsPlaying) {
                                AudioEngineModule.instance?.pause()
                                AudioEngineModule.instance?.emitMediaButtonAction("PAUSE", null)
                                updatePlaybackState(PlaybackStateCompat.STATE_PAUSED, lastPositionMs)
                            }
                        }
                        AudioManager.AUDIOFOCUS_LOSS_TRANSIENT -> {
                            val wasPlaying = serviceIsPlaying
                            hasAudioFocus = false
                            pausedByTransientFocusLoss = wasPlaying
                            if (wasPlaying) {
                                AudioEngineModule.instance?.pause()
                                AudioEngineModule.instance?.emitMediaButtonAction("PAUSE", null)
                                updatePlaybackState(PlaybackStateCompat.STATE_PAUSED, lastPositionMs)
                            }
                        }
                        AudioManager.AUDIOFOCUS_GAIN -> {
                            hasAudioFocus = true
                            if (pausedByTransientFocusLoss) {
                                pausedByTransientFocusLoss = false
                                AudioEngineModule.instance?.play()
                                AudioEngineModule.instance?.emitMediaButtonAction("PLAY", null)
                                updatePlaybackState(PlaybackStateCompat.STATE_PLAYING, lastPositionMs)
                            }
                        }
                    }
                }.build()
        }
    }

    fun abandonAudioFocus() {
        if (audioManager == null) return
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && focusRequest != null) {
                audioManager?.abandonAudioFocusRequest(focusRequest!!)
            }
        } catch (_: Throwable) {}
        hasAudioFocus = false
    }

    fun requestAudioFocus(): Boolean {
        if (audioManager == null) return false
        if (hasAudioFocus) return true

        val granted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && focusRequest != null) {
            audioManager?.requestAudioFocus(focusRequest!!) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED
        } else {
            @Suppress("DEPRECATION")
            audioManager?.requestAudioFocus(
                { focusChange ->
                    if (focusChange == AudioManager.AUDIOFOCUS_LOSS || focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
                        hasAudioFocus = false
                        AudioEngineModule.instance?.pause()
                        AudioEngineModule.instance?.emitMediaButtonAction("PAUSE", null)
                    }
                },
                AudioManager.STREAM_MUSIC,
                AudioManager.AUDIOFOCUS_GAIN
            ) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED
        }
        hasAudioFocus = granted
        return granted
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_PLAY -> {
                pausedByTransientFocusLoss = false
                requestAudioFocus()
                AudioEngineModule.instance?.play()
                AudioEngineModule.instance?.emitMediaButtonAction("PLAY", null)
                updatePlaybackState(PlaybackStateCompat.STATE_PLAYING, lastPositionMs)
                return START_STICKY
            }
            ACTION_PAUSE -> {
                pausedByTransientFocusLoss = false
                abandonAudioFocus()
                AudioEngineModule.instance?.pause()
                AudioEngineModule.instance?.emitMediaButtonAction("PAUSE", null)
                updatePlaybackState(PlaybackStateCompat.STATE_PAUSED, lastPositionMs)
                return START_STICKY
            }
            ACTION_NEXT -> {
                AudioEngineModule.instance?.emitMediaButtonAction("NEXT", null)
                return START_STICKY
            }
            ACTION_PREV -> {
                AudioEngineModule.instance?.emitMediaButtonAction("PREVIOUS", null)
                return START_STICKY
            }
            ACTION_SHUFFLE -> {
                ReproductorWidgetProvider.cycleShuffleState(this)
                AudioEngineModule.instance?.emitMediaButtonAction("SHUFFLE", null)
                updatePlaybackState(
                    if (serviceIsPlaying) PlaybackStateCompat.STATE_PLAYING else PlaybackStateCompat.STATE_PAUSED,
                    lastPositionMs
                )
                return START_STICKY
            }
            ACTION_REPEAT -> {
                ReproductorWidgetProvider.cycleRepeatState(this)
                AudioEngineModule.instance?.emitMediaButtonAction("REPEAT", null)
                updatePlaybackState(
                    if (serviceIsPlaying) PlaybackStateCompat.STATE_PLAYING else PlaybackStateCompat.STATE_PAUSED,
                    lastPositionMs
                )
                return START_STICKY
            }
            ACTION_STOP -> {
                AudioEngineModule.instance?.stop()
                stopForeground(STOP_FOREGROUND_REMOVE)
                stopSelf()
                return START_NOT_STICKY
            }
        }

        val title = intent?.getStringExtra("TITLE") ?: "Reproduciendo Audio"
        val artist = intent?.getStringExtra("ARTIST") ?: "Reproductor 4All"
        val isPlaying = intent?.getBooleanExtra("IS_PLAYING", true) ?: true
        val durationMs = intent?.getLongExtra("DURATION_MS", 0L) ?: 0L
        val positionMs = intent?.getLongExtra("POSITION_MS", 0L) ?: 0L
        lastPositionMs = positionMs

        val trackKey = "$title|$artist"
        lastMetadataKey = trackKey
        applyMetadata(title, artist, durationMs, null)
        loadEmbeddedArtworkAsync(trackKey, title, artist, durationMs)
        syncMediaSessionQueue()

        val notification = buildMediaNotification(title, artist, isPlaying)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }

        serviceIsPlaying = isPlaying
        trackEndDispatched = false
        mainHandler.removeCallbacks(endWatcher)
        if (isPlaying) {
            mainHandler.postDelayed(endWatcher, 600L)
        }

        updatePlaybackState(
            if (isPlaying) PlaybackStateCompat.STATE_PLAYING else PlaybackStateCompat.STATE_PAUSED,
            positionMs
        )
        if (isPlaying) {
            requestAudioFocus()
        }

        try {
            ReproductorWidgetProvider.updateAllWidgets(this, title, artist, isPlaying)
        } catch (_: Throwable) {}

        return START_STICKY
    }

    private fun updatePlaybackState(state: Int, positionMs: Long) {
        val shuffleIdx = ReproductorWidgetProvider.getShuffleMode()
        val repeatIdx = ReproductorWidgetProvider.getRepeatMode()

        val shuffleIcon = if (shuffleIdx == 2) R.drawable.ic_widget_shuffle_all else R.drawable.ic_widget_shuffle
        val shuffleLabel = when (shuffleIdx) {
            1 -> "Aleatorio (Ciclo)"
            2 -> "Aleatorio (Infinito)"
            else -> "Aleatorio"
        }

        val repeatIcon = if (repeatIdx == 2) R.drawable.ic_widget_repeat_one else R.drawable.ic_widget_repeat
        val repeatLabel = when (repeatIdx) {
            1 -> "Repetir Todo"
            2 -> "Repetir Una"
            else -> "Repetir"
        }

        val stateBuilder = PlaybackStateCompat.Builder()
            .setActions(
                PlaybackStateCompat.ACTION_PLAY or
                PlaybackStateCompat.ACTION_PAUSE or
                PlaybackStateCompat.ACTION_PLAY_PAUSE or
                PlaybackStateCompat.ACTION_SKIP_TO_NEXT or
                PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS or
                PlaybackStateCompat.ACTION_SEEK_TO or
                PlaybackStateCompat.ACTION_PLAY_FROM_MEDIA_ID or
                PlaybackStateCompat.ACTION_SKIP_TO_QUEUE_ITEM or
                PlaybackStateCompat.ACTION_PLAY_FROM_SEARCH or
                PlaybackStateCompat.ACTION_STOP
            )
            .addCustomAction(CUSTOM_ACTION_SHUFFLE, shuffleLabel, shuffleIcon)
            .addCustomAction(CUSTOM_ACTION_REPEAT, repeatLabel, repeatIcon)
            .setState(state, positionMs, if (state == PlaybackStateCompat.STATE_PLAYING) 1.0f else 0.0f)

        mediaSession?.setPlaybackState(stateBuilder.build())
    }

    private fun buildMediaNotification(title: String, artist: String, isPlaying: Boolean): Notification {
        val sessionToken = mediaSession?.sessionToken

        val playPauseAction = if (isPlaying) {
            val pauseIntent = PendingIntent.getService(
                this, 1, Intent(this, AudioPlaybackService::class.java).apply { action = ACTION_PAUSE },
                PendingIntent.FLAG_IMMUTABLE
            )
            NotificationCompat.Action(android.R.drawable.ic_media_pause, "Pausar", pauseIntent)
        } else {
            val playIntent = PendingIntent.getService(
                this, 2, Intent(this, AudioPlaybackService::class.java).apply { action = ACTION_PLAY },
                PendingIntent.FLAG_IMMUTABLE
            )
            NotificationCompat.Action(android.R.drawable.ic_media_play, "Reproducir", playIntent)
        }

        val prevIntent = PendingIntent.getService(
            this, 3, Intent(this, AudioPlaybackService::class.java).apply { action = ACTION_PREV },
            PendingIntent.FLAG_IMMUTABLE
        )
        val nextIntent = PendingIntent.getService(
            this, 4, Intent(this, AudioPlaybackService::class.java).apply { action = ACTION_NEXT },
            PendingIntent.FLAG_IMMUTABLE
        )

        val style = MediaStyle()
            .setMediaSession(sessionToken)
            .setShowActionsInCompactView(0, 1, 2)

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle(title)
            .setContentText(artist)
            .setSmallIcon(android.R.drawable.ic_media_play)
            .setStyle(style)
            .setOngoing(isPlaying)
            .addAction(android.R.drawable.ic_media_previous, "Anterior", prevIntent)
            .addAction(playPauseAction)
            .addAction(android.R.drawable.ic_media_next, "Siguiente", nextIntent)
            .build()
    }

    override fun onDestroy() {
        super.onDestroy()
        if (noisyReceiverRegistered) {
            try { unregisterReceiver(becomingNoisyReceiver) } catch (_: Throwable) {}
            noisyReceiverRegistered = false
        }
        serviceIsPlaying = false
        mainHandler.removeCallbacks(endWatcher)
        instance = null
        hasAudioFocus = false
        mediaSession?.release()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && focusRequest != null) {
            audioManager?.abandonAudioFocusRequest(focusRequest!!)
        }
    }
}
