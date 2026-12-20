package com.apps4all.audioengine

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import android.view.Choreographer
import android.view.View
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

/**
 * Native 60-120 FPS hardware-accelerated audio visualizer for Reproductor 4All.
 * Written from scratch using Android SDK Canvas + Choreographer (0 third-party libs).
 * Modes: "spectrum" (36-bar logarithmic EQ + gravity peak caps + reflection),
 *        "waveform" (smooth Bezier oscilloscope + glow + progress playhead),
 *        "vinyl" (60-120fps spinning vinyl + real-time sub-bass reactive halo).
 */
class VisualizerView(context: Context) : View(context), Choreographer.FrameCallback {

    companion object {
        private const val NUM_SPEC_BARS = 36
        private const val NUM_WAVE_POINTS = 36
        private const val PEAK_HOLD_SEC = 0.17f
        private const val PEAK_GRAVITY = 2.6f
    }

    private var mode: String = "spectrum"
    private var playing: Boolean = false
    private var darkTheme: Boolean = true
    private var progress: Float = 0f

    private var frameRunning: Boolean = false
    private var lastFrameNanos: Long = 0L

    // Smoothed physics buffers
    private val smoothSpec = FloatArray(NUM_SPEC_BARS) { 0.03f }
    private val peakCaps = FloatArray(NUM_SPEC_BARS) { 0.03f }
    private val peakHoldTimer = FloatArray(NUM_SPEC_BARS)
    private val peakVelocity = FloatArray(NUM_SPEC_BARS)
    private val smoothWave = FloatArray(NUM_WAVE_POINTS) { 0.04f }
    private var smoothBass = 0f
    private var smoothMid = 0f
    private var smoothTreble = 0f
    private var wavePhase = 0f
    private var vinylAngleDeg = 0f
    private var auroraAngleDeg = 0f
    private var glowPhase = 0f

    // Reusable Paints & Paths (zero allocations inside onDraw)
    private val ambientGlowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
    private var ambientShaderA: Shader? = null
    private var ambientShaderB: Shader? = null
    private val barPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val reflectionPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val peakPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val gridPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { strokeWidth = dp(0.75f) }
    private val waveFillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
    private val waveGlowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
        strokeWidth = dp(6f)
    }
    private val waveStrokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
        strokeWidth = dp(2.2f)
    }
    private val playheadPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        strokeWidth = dp(2f)
        strokeCap = Paint.Cap.ROUND
    }
    private val vinylPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val vinylGroovePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = dp(1f)
    }
    private val vinylSheenPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.argb(42, 45, 212, 191)
        strokeWidth = dp(5f)
        strokeCap = Paint.Cap.ROUND
    }
    private val auroraRayPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeWidth = dp(3.2f)
    }
    private val editorialPlayedPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }
    private val editorialUnplayedPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }

    // Real per-track waveform peaks (populated asynchronously by extractTrackWaveform, fallback flat subtle bars)
    private var editorialBars: FloatArray = FloatArray(64) { 0.22f }

    fun setTrackPeaks(peaks: FloatArray?) {
        if (peaks != null && peaks.isNotEmpty()) {
            editorialBars = peaks
        } else {
            editorialBars = FloatArray(64) { 0.22f }
        }
        invalidate()
    }

    private val barRect = RectF()
    private val waveTopPath = Path()
    private val waveBottomPath = Path()
    private val waveFillPath = Path()

    private var cachedWidth = 0
    private var cachedHeight = 0

    private fun dp(value: Float): Float = value * resources.displayMetrics.density

    fun setMode(newMode: String?) {
        val normalized = when (newMode) {
            "aurora", "waveform", "spectrum", "vinyl" -> newMode
            else -> "aurora"
        }
        if (mode != normalized) {
            mode = normalized
            invalidate()
        }
    }

    fun setIsPlaying(isPlaying: Boolean) {
        if (playing == isPlaying) return
        playing = isPlaying
        if (playing) {
            startLoop()
        } else {
            // Keep loop briefly so bars glide smoothly down to rest, then auto-stop
            if (!frameRunning && isAttachedToWindow && visibility == VISIBLE) {
                startLoop()
            }
        }
    }

    fun setProgress(newProgress: Float) {
        val clamped = newProgress.coerceIn(0f, 1f)
        if (progress != clamped) {
            progress = clamped
            if (!frameRunning) invalidate()
        }
    }

    fun setIsDark(isDark: Boolean) {
        if (darkTheme != isDark) {
            darkTheme = isDark
            rebuildShaders(width, height)
            invalidate()
        }
    }

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        if (playing && visibility == VISIBLE) {
            startLoop()
        }
    }

    override fun onDetachedFromWindow() {
        stopLoop()
        super.onDetachedFromWindow()
    }

    override fun onWindowVisibilityChanged(visibility: Int) {
        super.onWindowVisibilityChanged(visibility)
        if (visibility == VISIBLE && playing) {
            startLoop()
        } else {
            stopLoop()
        }
    }

    private fun startLoop() {
        if (frameRunning || !isAttachedToWindow) return
        frameRunning = true
        lastFrameNanos = 0L
        AudioEngineModule.instance?.setVisualizerEnabledNative(true)
        Choreographer.getInstance().postFrameCallback(this)
    }

    private fun stopLoop() {
        if (!frameRunning) return
        frameRunning = false
        Choreographer.getInstance().removeFrameCallback(this)
        AudioEngineModule.instance?.setVisualizerEnabledNative(false)
    }

    override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
        super.onSizeChanged(w, h, oldw, oldh)
        rebuildShaders(w, h)
    }

    private fun rebuildShaders(w: Int, h: Int) {
        if (w <= 0 || h <= 0) return
        cachedWidth = w
        cachedHeight = h

        val topColor = if (darkTheme) Color.parseColor("#99F6E4") else Color.parseColor("#0D9488")
        val midColor = if (darkTheme) Color.parseColor("#2DD4BF") else Color.parseColor("#0F766E")
        val lowColor = if (darkTheme) Color.parseColor("#0F766E") else Color.parseColor("#115E59")

        val baseLineY = h * 0.84f
        barPaint.shader = LinearGradient(
            0f, h * 0.08f, 0f, baseLineY,
            intArrayOf(topColor, midColor, lowColor),
            floatArrayOf(0f, 0.45f, 1f),
            Shader.TileMode.CLAMP
        )

        reflectionPaint.shader = LinearGradient(
            0f, baseLineY, 0f, h.toFloat(),
            intArrayOf(Color.argb(68, 45, 212, 191), Color.TRANSPARENT),
            null,
            Shader.TileMode.CLAMP
        )

        peakPaint.color = if (darkTheme) Color.parseColor("#CCFBF1") else Color.parseColor("#0F766E")
        gridPaint.color = if (darkTheme) Color.argb(22, 255, 255, 255) else Color.argb(22, 24, 24, 27)

        waveFillPaint.shader = LinearGradient(
            0f, h * 0.1f, 0f, h * 0.9f,
            intArrayOf(
                Color.argb(if (darkTheme) 85 else 65, 45, 212, 191),
                Color.argb(if (darkTheme) 18 else 14, 15, 118, 110),
                Color.argb(if (darkTheme) 85 else 65, 45, 212, 191)
            ),
            floatArrayOf(0f, 0.5f, 1f),
            Shader.TileMode.CLAMP
        )
        waveGlowPaint.color = if (darkTheme) Color.argb(64, 45, 212, 191) else Color.argb(52, 15, 118, 110)
        waveStrokePaint.color = if (darkTheme) Color.parseColor("#2DD4BF") else Color.parseColor("#0F766E")
        playheadPaint.color = if (darkTheme) Color.parseColor("#99F6E4") else Color.parseColor("#0F766E")
        editorialPlayedPaint.color = if (darkTheme) Color.parseColor("#2DD4BF") else Color.parseColor("#0F766E")
        editorialUnplayedPaint.color = if (darkTheme) Color.argb(48, 255, 255, 255) else Color.argb(42, 9, 9, 11)

        val glowR = max(w, h) * 0.52f
        ambientShaderA = android.graphics.RadialGradient(
            0f, 0f, glowR,
            intArrayOf(
                Color.argb(if (darkTheme) 72 else 40, 45, 212, 191),
                Color.argb(if (darkTheme) 26 else 14, 15, 118, 110),
                Color.TRANSPARENT
            ),
            floatArrayOf(0f, 0.48f, 1f),
            Shader.TileMode.CLAMP
        )
        ambientShaderB = android.graphics.RadialGradient(
            0f, 0f, glowR * 0.92f,
            intArrayOf(
                Color.argb(if (darkTheme) 56 else 32, 56, 189, 248),
                Color.argb(if (darkTheme) 18 else 10, 14, 165, 233),
                Color.TRANSPARENT
            ),
            floatArrayOf(0f, 0.5f, 1f),
            Shader.TileMode.CLAMP
        )
    }

    override fun doFrame(frameTimeNanos: Long) {
        if (!frameRunning) return

        val dt = if (lastFrameNanos == 0L) {
            0.016f
        } else {
            ((frameTimeNanos - lastFrameNanos) / 1_000_000_000f).coerceIn(0.004f, 0.05f)
        }
        lastFrameNanos = frameTimeNanos

        val snapshot = if (playing) AudioEngineModule.instance?.getVisualizerDataNative() else null
        var anyEnergy = false

        // 1. Update 36 spectrum bars with smooth cubic-like interpolation from 20 FFT bins
        val attackAlpha = 1f - exp(-dt * 28f)
        val decayAlpha = 1f - exp(-dt * 8.5f)
        var bassSum = 0f
        var midSum = 0f
        var trebleSum = 0f

        for (i in 0 until NUM_SPEC_BARS) {
            val target = if (snapshot != null && snapshot.size >= 20) {
                // Map 36 visual bars across 20 FFT bins with smooth linear interpolation
                val pos = (i.toFloat() / (NUM_SPEC_BARS - 1)) * 19f
                val lo = pos.toInt().coerceIn(0, 19)
                val hi = (lo + 1).coerceIn(0, 19)
                val frac = pos - lo
                val rawLo = if (snapshot[lo].isFinite()) snapshot[lo] else 0f
                val rawHi = if (snapshot[hi].isFinite()) snapshot[hi] else 0f
                val interp = rawLo * (1f - frac) + rawHi * frac
                interp.coerceIn(0.03f, 1f)
            } else {
                0.03f
            }

            when {
                i < 8 -> bassSum += target
                i < 22 -> midSum += target
                else -> trebleSum += target
            }

            val prev = smoothSpec[i]
            val alpha = if (target > prev) attackAlpha else decayAlpha
            val next = prev + (target - prev) * alpha
            smoothSpec[i] = next
            if (next > 0.045f) anyEnergy = true

            // Winamp-style Peak Hold with gravity
            if (next >= peakCaps[i]) {
                peakCaps[i] = next
                peakHoldTimer[i] = PEAK_HOLD_SEC
                peakVelocity[i] = 0f
            } else if (peakHoldTimer[i] > 0f) {
                peakHoldTimer[i] = max(0f, peakHoldTimer[i] - dt)
                anyEnergy = true
            } else {
                peakVelocity[i] += PEAK_GRAVITY * dt
                peakCaps[i] = max(next, peakCaps[i] - peakVelocity[i] * dt)
                if (peakCaps[i] > 0.045f) anyEnergy = true
            }
        }

        val bassTarget = (bassSum / 8f).coerceIn(0f, 1f)
        val midTarget = (midSum / 14f).coerceIn(0f, 1f)
        val trebleTarget = (trebleSum / 14f).coerceIn(0f, 1f)
        smoothBass += (bassTarget - smoothBass) * (if (bassTarget > smoothBass) attackAlpha else decayAlpha)
        smoothMid += (midTarget - smoothMid) * (if (midTarget > smoothMid) attackAlpha else decayAlpha)
        smoothTreble += (trebleTarget - smoothTreble) * (if (trebleTarget > smoothTreble) attackAlpha else decayAlpha)
        if (playing) {
            wavePhase = (wavePhase + dt * (9.5f + smoothMid * 8f)) % (2f * PI.toFloat() * 100f)
        }

        // 2. Update 36 waveform points
        val waveAttack = 1f - exp(-dt * 32f)
        val waveDecay = 1f - exp(-dt * 10f)
        for (i in 0 until NUM_WAVE_POINTS) {
            val target = if (snapshot != null && snapshot.size >= 20 + NUM_WAVE_POINTS) {
                val raw = snapshot[20 + i]
                (if (raw.isFinite()) raw else 0.04f).coerceIn(0.04f, 1f)
            } else {
                0.04f
            }
            val prev = smoothWave[i]
            val next = prev + (target - prev) * (if (target > prev) waveAttack else waveDecay)
            smoothWave[i] = next
            if (next > 0.055f) anyEnergy = true
        }

        // 3. Spin vinyl & Aurora independently (modulo 360 cleanly -> zero jump glitch!)
        if (playing) {
            vinylAngleDeg = (vinylAngleDeg + 110f * dt) % 360f
            auroraAngleDeg = (auroraAngleDeg + 52f * dt) % 360f
            glowPhase = (glowPhase + dt * 0.45f) % (2f * PI.toFloat())
        }

        invalidate()

        if (playing || anyEnergy) {
            Choreographer.getInstance().postFrameCallback(this)
        } else {
            stopLoop()
        }
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val w = width.toFloat()
        val h = height.toFloat()
        if (w <= 0f || h <= 0f) return
        if (cachedWidth != width || cachedHeight != height) {
            rebuildShaders(width, height)
        }

        when (mode) {
            "aurora" -> drawAurora(canvas, w, h)
            "waveform" -> drawWaveform(canvas, w, h)
            "vinyl" -> drawVinyl(canvas, w, h)
            else -> drawSpectrum(canvas, w, h)
        }
    }

    private fun drawAurora(canvas: Canvas, w: Float, h: Float) {
        val cx = w * 0.5f
        val cy = h * 0.5f
        val minDim = min(w, h)
        val discRadius = minDim * 0.195f
        val ringRadius = discRadius + dp(6f)
        val maxRayLen = minDim * 0.275f

        // Smooth GPU RadialGradient ambient halos (true soft blur, zero hard circle edges!)
        val glowR = max(w, h) * 0.52f
        val driftX = cos(glowPhase) * dp(26f)
        val driftY = sin(glowPhase * 0.85f) * dp(18f)
        val bassScale = 0.92f + smoothBass * 0.20f

        ambientShaderA?.let { shader ->
            canvas.save()
            canvas.translate(cx - dp(38f) + driftX, cy - dp(22f) + driftY)
            canvas.scale(bassScale, bassScale)
            ambientGlowPaint.shader = shader
            canvas.drawCircle(0f, 0f, glowR, ambientGlowPaint)
            canvas.restore()
        }
        ambientShaderB?.let { shader ->
            canvas.save()
            canvas.translate(cx + dp(40f) - driftX, cy + dp(24f) - driftY)
            canvas.scale(bassScale, bassScale)
            ambientGlowPaint.shader = shader
            canvas.drawCircle(0f, 0f, glowR * 0.92f, ambientGlowPaint)
            canvas.restore()
        }

        // 64 mirrored radial FFT rays driven directly by real C++ 20-band spectrum (perceptual sqrt boost -> longer, livelier bars)
        val totalRays = 64
        val halfRays = totalRays / 2
        val tealR = if (darkTheme) 45 else 15
        val tealG = if (darkTheme) 212 else 118
        val tealB = if (darkTheme) 191 else 110
        val cyanR = if (darkTheme) 56 else 2
        val cyanG = if (darkTheme) 189 else 132
        val cyanB = if (darkTheme) 248 else 199

        for (i in 0 until totalRays) {
            val m = if (i < halfRays) i else (totalRays - 1 - i)
            val specIdx = ((m.toFloat() / (halfRays - 1)) * (NUM_SPEC_BARS - 1)).toInt().coerceIn(0, NUM_SPEC_BARS - 1)
            val rawMag = smoothSpec[specIdx].coerceIn(0.03f, 1f)
            val mag = kotlin.math.sqrt(rawMag)
            val angle = (i.toFloat() / totalRays) * 2f * PI.toFloat() - (PI.toFloat() * 0.5f)
            val cosA = cos(angle)
            val sinA = sin(angle)
            val rayLen = dp(6f) + mag * maxRayLen

            val frac = m.toFloat() / (halfRays - 1)
            val r = (tealR + (cyanR - tealR) * frac).toInt()
            val g = (tealG + (cyanG - tealG) * frac).toInt()
            val b = (tealB + (cyanB - tealB) * frac).toInt()
            val alpha = (165 + mag * 90).toInt().coerceIn(155, 255)
            auroraRayPaint.color = Color.argb(alpha, r, g, b)

            val x1 = cx + cosA * ringRadius
            val y1 = cy + sinA * ringRadius
            val x2 = cx + cosA * (ringRadius + rayLen)
            val y2 = cy + sinA * (ringRadius + rayLen)
            canvas.drawLine(x1, y1, x2, y2, auroraRayPaint)
        }

        // Center spinning Aurora metallic disc (smooth 0..360 continuous rotation, zero jump!)
        canvas.save()
        canvas.rotate(auroraAngleDeg, cx, cy)

        vinylPaint.style = Paint.Style.FILL
        vinylPaint.color = if (darkTheme) Color.parseColor("#111318") else Color.parseColor("#18181B")
        canvas.drawCircle(cx, cy, discRadius, vinylPaint)

        // Inner Teal-Cyan accent ring
        vinylPaint.style = Paint.Style.STROKE
        vinylPaint.strokeWidth = dp(2.2f)
        vinylPaint.color = if (darkTheme) Color.argb(180, 45, 212, 191) else Color.argb(190, 15, 118, 110)
        canvas.drawCircle(cx, cy, discRadius - dp(1.5f), vinylPaint)

        // Specular sheen diagonal
        val rad = (45.0 * PI / 180.0)
        val dx = (cos(rad) * discRadius * 0.78f).toFloat()
        val dy = (sin(rad) * discRadius * 0.78f).toFloat()
        canvas.drawLine(cx - dx, cy - dy, cx + dx, cy + dy, vinylSheenPaint)

        // Subtle inner groove + core spindle
        vinylGroovePaint.color = Color.argb(55, 45, 212, 191)
        canvas.drawCircle(cx, cy, discRadius * 0.56f, vinylGroovePaint)

        vinylPaint.style = Paint.Style.FILL
        vinylPaint.color = if (darkTheme) Color.parseColor("#09090B") else Color.parseColor("#FAFAFA")
        canvas.drawCircle(cx, cy, discRadius * 0.24f, vinylPaint)

        vinylPaint.style = Paint.Style.STROKE
        vinylPaint.strokeWidth = dp(2f)
        vinylPaint.color = Color.argb(140, 255, 255, 255)
        canvas.drawCircle(cx, cy, discRadius * 0.24f, vinylPaint)

        canvas.restore()
    }

    private fun drawSpectrum(canvas: Canvas, w: Float, h: Float) {
        val padX = dp(10f)
        val topPad = dp(10f)
        val baseLineY = h * 0.84f
        val maxBarH = max(dp(8f), baseLineY - topPad)

        // Subtle horizontal studio grid lines
        for (step in 1..3) {
            val gy = topPad + (maxBarH * step / 4f)
            canvas.drawLine(padX, gy, w - padX, gy, gridPaint)
        }
        canvas.drawLine(padX, baseLineY, w - padX, baseLineY, gridPaint)

        val usableW = w - padX * 2f
        val gap = dp(2.2f)
        val barW = max(dp(2f), (usableW - gap * (NUM_SPEC_BARS - 1)) / NUM_SPEC_BARS)
        val corner = barW * 0.45f
        val capH = dp(2.4f)
        val capGap = dp(2.5f)
        val reflectionMaxH = (h - baseLineY) * 0.82f

        for (i in 0 until NUM_SPEC_BARS) {
            val left = padX + i * (barW + gap)
            val right = left + barW
            val value = smoothSpec[i].coerceIn(0.03f, 1f)
            val barH = max(dp(3f), value * maxBarH)
            val top = baseLineY - barH

            // Main gradient bar
            barRect.set(left, top, right, baseLineY)
            canvas.drawRoundRect(barRect, corner, corner, barPaint)

            // Subtle mirror reflection below baseline
            val refH = min(reflectionMaxH, barH * 0.28f)
            if (refH > dp(1.5f)) {
                barRect.set(left, baseLineY + dp(1.5f), right, baseLineY + dp(1.5f) + refH)
                canvas.drawRoundRect(barRect, corner * 0.6f, corner * 0.6f, reflectionPaint)
            }

            // Floating Winamp-style Peak Cap
            val peakY = (baseLineY - peakCaps[i].coerceIn(0.03f, 1f) * maxBarH - capGap).coerceAtLeast(topPad)
            barRect.set(left, peakY - capH, right, peakY)
            canvas.drawRoundRect(barRect, capH * 0.5f, capH * 0.5f, peakPaint)
        }
    }

    private fun drawWaveform(canvas: Canvas, w: Float, h: Float) {
        // Editorial Dense Symmetric Waveform (clean static bars that illuminate smoothly with progress)
        val padX = dp(12f)
        val midY = h * 0.5f
        val maxBarH = h * 0.80f
        val usableW = w - padX * 2f
        val count = editorialBars.size
        val gap = dp(1.8f)
        val barW = max(dp(1.8f), (usableW - gap * (count - 1)) / count)
        val corner = barW * 0.5f

        for (i in 0 until count) {
            val frac = i.toFloat() / count
            val played = frac <= progress
            val bh = max(dp(5f), editorialBars[i] * maxBarH)
            val left = padX + i * (barW + gap)
            val top = midY - bh * 0.5f

            barRect.set(left, top, left + barW, top + bh)
            canvas.drawRoundRect(
                barRect,
                corner,
                corner,
                if (played) editorialPlayedPaint else editorialUnplayedPaint
            )
        }

        // Crisp vertical playhead
        val playX = padX + progress * usableW
        canvas.drawLine(playX, dp(8f), playX, h - dp(8f), playheadPaint)
    }

    private fun drawVinyl(canvas: Canvas, w: Float, h: Float) {
        val cx = w * 0.5f
        val cy = h * 0.5f
        val baseRadius = min(w, h) * 0.37f

        // Real-time sub-bass reactive outer halo
        val haloRadius = baseRadius + dp(4f) + smoothBass * dp(16f)
        vinylPaint.style = Paint.Style.STROKE
        vinylPaint.strokeWidth = dp(2.5f) + smoothBass * dp(3f)
        vinylPaint.color = Color.argb((70 + smoothBass * 150).toInt().coerceIn(40, 230), 45, 212, 191)
        canvas.drawCircle(cx, cy, haloRadius, vinylPaint)

        // Secondary soft bass glow ring
        vinylPaint.strokeWidth = dp(8f)
        vinylPaint.color = Color.argb((25 + smoothBass * 65).toInt().coerceIn(15, 95), 45, 212, 191)
        canvas.drawCircle(cx, cy, haloRadius + dp(4f), vinylPaint)

        // Rotating vinyl body
        canvas.save()
        canvas.rotate(vinylAngleDeg, cx, cy)

        // Disc fill
        vinylPaint.style = Paint.Style.FILL
        vinylPaint.color = if (darkTheme) Color.parseColor("#18181B") else Color.parseColor("#27272A")
        canvas.drawCircle(cx, cy, baseRadius, vinylPaint)

        // Outer rim
        vinylGroovePaint.color = Color.argb(90, 255, 255, 255)
        canvas.drawCircle(cx, cy, baseRadius - dp(1f), vinylGroovePaint)

        // Concentric vinyl grooves
        vinylGroovePaint.color = Color.argb(38, 255, 255, 255)
        for (g in 1..6) {
            val r = baseRadius * (0.42f + g * 0.085f)
            canvas.drawCircle(cx, cy, r, vinylGroovePaint)
        }

        // Subtle rotating specular sheen line
        val rad = (45.0 * PI / 180.0)
        val dx = (cos(rad) * baseRadius * 0.85f).toFloat()
        val dy = (sin(rad) * baseRadius * 0.85f).toFloat()
        canvas.drawLine(cx - dx, cy - dy, cx + dx, cy + dy, vinylSheenPaint)

        // Center Teal label
        vinylPaint.color = Color.parseColor("#0F766E")
        canvas.drawCircle(cx, cy, baseRadius * 0.30f, vinylPaint)
        vinylPaint.color = Color.parseColor("#2DD4BF")
        canvas.drawCircle(cx, cy, baseRadius * 0.24f, vinylPaint)

        // Spindle hole
        vinylPaint.color = if (darkTheme) Color.parseColor("#09090B") else Color.parseColor("#FAFAFA")
        canvas.drawCircle(cx, cy, baseRadius * 0.07f, vinylPaint)

        canvas.restore()
    }
}
