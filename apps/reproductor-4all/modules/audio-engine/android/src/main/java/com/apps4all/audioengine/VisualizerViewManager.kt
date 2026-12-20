package com.apps4all.audioengine

import com.facebook.react.bridge.ReadableArray
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp

class VisualizerViewManager : SimpleViewManager<VisualizerView>() {

    override fun getName(): String = "ReproductorVisualizer4All"

    override fun createViewInstance(reactContext: ThemedReactContext): VisualizerView {
        return VisualizerView(reactContext)
    }

    @ReactProp(name = "mode")
    fun setMode(view: VisualizerView, mode: String?) {
        view.setMode(mode)
    }

    @ReactProp(name = "isPlaying", defaultBoolean = false)
    fun setIsPlaying(view: VisualizerView, isPlaying: Boolean) {
        view.setIsPlaying(isPlaying)
    }

    @ReactProp(name = "progress", defaultDouble = 0.0)
    fun setProgress(view: VisualizerView, progress: Double) {
        view.setProgress(progress.toFloat())
    }

    @ReactProp(name = "isDark", defaultBoolean = true)
    fun setIsDark(view: VisualizerView, isDark: Boolean) {
        view.setIsDark(isDark)
    }

    @ReactProp(name = "trackPeaks")
    fun setTrackPeaks(view: VisualizerView, peaks: ReadableArray?) {
        if (peaks == null || peaks.size() == 0) {
            view.setTrackPeaks(null)
            return
        }
        val arr = FloatArray(peaks.size())
        for (i in 0 until peaks.size()) {
            arr[i] = peaks.getDouble(i).toFloat().coerceIn(0.08f, 1f)
        }
        view.setTrackPeaks(arr)
    }
}

