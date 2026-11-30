package com.apps4all.audioengine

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
}

