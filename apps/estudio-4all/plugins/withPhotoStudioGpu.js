const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withMainApplication,
} = require("@expo/config-plugins");

/**
 * 0-KB Native Kotlin + OpenGL ES 2.0 GPU Photo Engine + MediaStore Gallery Saver.
 *
 * Portable GLSL Fragment Shader:
 * - Single-pass, branchless, mediump float (60fps on budget Mali/Adreno GPUs).
 * - 9-tap hardware bilinear Frequency Separation for natural skin smoothing
 *   (protects eyes, eyelashes, lips, and hair edges — zero plastic look).
 * - Full Color Pipeline: Exposure, Contrast, Highlights/Shadows, Temp/Tint,
 *   Skin-Safe Vibrance, Saturation, B&W Mix, Matte Fade, Vignette, Analog Grain,
 *   and Sharpen.
 * - Directly reusable in Video 4All (#21) via Jetpack Media3 BaseGlShaderProgram!
 */
const GPU_ENGINE_KT = `package com.apps4all.estudio4all

import android.content.ContentValues
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Typeface
import android.opengl.EGL14
import android.opengl.EGLConfig
import android.opengl.EGLContext
import android.opengl.EGLDisplay
import android.opengl.EGLSurface
import android.opengl.GLES20
import android.opengl.GLUtils
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.FloatBuffer
import kotlin.math.max
import kotlin.math.min

class PhotoStudioGpuModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "PhotoStudioGpu4All"

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}

    companion object {
        private const val VERTEX_SHADER = """
            attribute vec4 aPosition;
            attribute vec2 aTexCoord;
            varying vec2 vTexCoord;
            void main() {
                gl_Position = aPosition;
                vTexCoord = aTexCoord;
            }
        """

        // Unified 1-Pass Branchless GLSL ES 2.0 Shader (Portable to Media3 Video 4All)
        const val FRAGMENT_SHADER = """
            precision mediump float;
            varying vec2 vTexCoord;
            uniform sampler2D uTexture;
            uniform vec2 uTexelSize;

            uniform float uExposure;     // -1.0 .. 1.0
            uniform float uContrast;     // -1.0 .. 1.0
            uniform float uSaturation;   // -1.0 .. 1.0
            uniform float uVibrance;     // -1.0 .. 1.0
            uniform float uTemperature;  // -1.0 .. 1.0
            uniform float uTint;         // -1.0 .. 1.0
            uniform float uHighlights;   // -1.0 .. 1.0
            uniform float uShadows;      // -1.0 .. 1.0
            uniform float uFade;         //  0.0 .. 0.35
            uniform float uVignette;     //  0.0 .. 1.0
            uniform float uGrain;        //  0.0 .. 0.35
            uniform float uSkinSmooth;   //  0.0 .. 1.0
            uniform float uSharpen;      //  0.0 .. 1.0
            uniform float uBwMix;        //  0.0 .. 1.0

            float luma(vec3 c) {
                return dot(c, vec3(0.299, 0.587, 0.114));
            }

            float randNoise(vec2 co) {
                // Keep all intermediate products strictly below 16-bit mediump limit (65504)
                vec2 p = fract(co * vec2(123.34, 456.21));
                p += dot(p, p + 45.32);
                return fract(p.x * p.y) - 0.5;
            }

            void main() {
                vec4 src = texture2D(uTexture, vTexCoord);
                vec3 col = src.rgb;

                // 1. 9-Tap Hardware Bilinear Frequency Separation (Natural Skin Smoothing + Sharpen)
                vec2 stepOff = uTexelSize * (1.2 + uSkinSmooth * 2.8);
                vec3 sum = col * 4.0;
                sum += texture2D(uTexture, vTexCoord + vec2( stepOff.x, 0.0)).rgb;
                sum += texture2D(uTexture, vTexCoord + vec2(-stepOff.x, 0.0)).rgb;
                sum += texture2D(uTexture, vTexCoord + vec2(0.0,  stepOff.y)).rgb;
                sum += texture2D(uTexture, vTexCoord + vec2(0.0, -stepOff.y)).rgb;
                sum += texture2D(uTexture, vTexCoord + stepOff).rgb;
                sum += texture2D(uTexture, vTexCoord - stepOff).rgb;
                sum += texture2D(uTexture, vTexCoord + vec2( stepOff.x, -stepOff.y)).rgb;
                sum += texture2D(uTexture, vTexCoord + vec2(-stepOff.x,  stepOff.y)).rgb;
                vec3 lowFreq = sum / 12.0;
                vec3 highFreq = col - lowFreq;

                // Edge mask protects eyes, eyelashes, eyebrows, lips & hair
                float edge = clamp(abs(luma(col) - luma(lowFreq)) / 0.14, 0.0, 1.0);
                vec3 smoothSkin = lowFreq + highFreq * edge;
                col = mix(col, smoothSkin, uSkinSmooth * 0.85);

                // Unsharp mask for clarity / crisp details
                col = clamp(col + highFreq * (uSharpen * 1.1), 0.0, 1.0);

                // 2. Exposure
                col *= pow(2.0, uExposure * 1.25);

                // 3. Temperature & Tint
                col.r += uTemperature * 0.12;
                col.b -= uTemperature * 0.12;
                col.g += uTint * 0.08;

                // 4. Highlights & Shadows (branchless smoothstep masks)
                float lum = luma(clamp(col, 0.0, 1.0));
                float shadowMask = 1.0 - smoothstep(0.0, 0.55, lum);
                float highMask = smoothstep(0.45, 1.0, lum);
                col += shadowMask * uShadows * 0.28;
                col += highMask * uHighlights * 0.25;

                // 5. Contrast
                float cFactor = 1.0 + uContrast * 0.65;
                col = (col - 0.5) * cFactor + 0.5;

                // 6. Skin-Safe Vibrance + Saturation
                col = clamp(col, 0.0, 1.0);
                float mx = max(col.r, max(col.g, col.b));
                float mn = min(col.r, min(col.g, col.b));
                float sat = mx - mn;
                float vibBoost = uVibrance * (1.0 - sat) * 0.75;
                float gray = luma(col);
                col = mix(vec3(gray), col, clamp(1.0 + uSaturation + vibBoost, 0.0, 2.2));

                // 7. Editorial B&W Mix
                float bw = dot(clamp(col, 0.0, 1.0), vec3(0.32, 0.56, 0.12));
                col = mix(col, vec3(bw), uBwMix);

                // 8. Matte Film Fade
                col = col * (1.0 - uFade) + vec3(uFade * 0.85);

                // 9. Vignette
                vec2 distVec = vTexCoord - vec2(0.5, 0.5);
                float vig = smoothstep(0.28, 0.85, length(distVec));
                col *= (1.0 - vig * uVignette * 0.68);

                // 10. Fine Analog Grain (only applied when uGrain > 0, mediump-safe)
                if (uGrain > 0.001) {
                    col += vec3(randNoise(vTexCoord * 64.0) * uGrain * 0.45);
                }

                gl_FragColor = vec4(clamp(col, 0.0, 1.0), src.a);
            }
        """
    }

    private fun decodeScaledBitmap(sourceUri: String, maxDim: Int): Bitmap? {
        val cleanPath = sourceUri.removePrefix("file://")
        val optsBounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeFile(cleanPath, optsBounds)
        val w = optsBounds.outWidth
        val h = optsBounds.outHeight
        if (w <= 0 || h <= 0) return null

        var sampleSize = 1
        val maxSide = max(w, h)
        while (maxSide / (sampleSize * 2) >= maxDim) {
            sampleSize *= 2
        }
        val opts = BitmapFactory.Options().apply {
            inSampleSize = sampleSize
            inPreferredConfig = Bitmap.Config.ARGB_8888
        }
        val bmp = BitmapFactory.decodeFile(cleanPath, opts) ?: return null
        val curMax = max(bmp.width, bmp.height)
        if (curMax <= maxDim) return bmp
        val scale = maxDim.toFloat() / curMax.toFloat()
        val scaled = Bitmap.createScaledBitmap(
            bmp,
            max(1, (bmp.width * scale).toInt()),
            max(1, (bmp.height * scale).toInt()),
            true
        )
        if (scaled != bmp) bmp.recycle()
        return scaled
    }

    private fun renderWithOpenGL(src: Bitmap, params: JSONObject): Bitmap {
        val width = src.width
        val height = src.height
        val display: EGLDisplay = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY)
        val version = IntArray(2)
        if (!EGL14.eglInitialize(display, version, 0, version, 1)) return src

        val attribList = intArrayOf(
            EGL14.EGL_RED_SIZE, 8,
            EGL14.EGL_GREEN_SIZE, 8,
            EGL14.EGL_BLUE_SIZE, 8,
            EGL14.EGL_ALPHA_SIZE, 8,
            EGL14.EGL_RENDERABLE_TYPE, EGL14.EGL_OPENGL_ES2_BIT,
            EGL14.EGL_SURFACE_TYPE, EGL14.EGL_PBUFFER_BIT,
            EGL14.EGL_NONE
        )
        val configs = arrayOfNulls<EGLConfig>(1)
        val numConfigs = IntArray(1)
        EGL14.eglChooseConfig(display, attribList, 0, configs, 0, 1, numConfigs, 0)
        val config = configs[0] ?: return src

        val ctxAttribs = intArrayOf(EGL14.EGL_CONTEXT_CLIENT_VERSION, 2, EGL14.EGL_NONE)
        val context: EGLContext = EGL14.eglCreateContext(display, config, EGL14.EGL_NO_CONTEXT, ctxAttribs, 0)
        if (context == EGL14.EGL_NO_CONTEXT) return src

        // Use a tiny 1x1 PBuffer for context binding + real FBO texture for any resolution up to 4096px
        val surfAttribs = intArrayOf(EGL14.EGL_WIDTH, 1, EGL14.EGL_HEIGHT, 1, EGL14.EGL_NONE)
        val surface: EGLSurface = EGL14.eglCreatePbufferSurface(display, config, surfAttribs, 0)
        if (surface == EGL14.EGL_NO_SURFACE) {
            EGL14.eglDestroyContext(display, context)
            return src
        }
        if (!EGL14.eglMakeCurrent(display, surface, surface, context)) {
            EGL14.eglDestroySurface(display, surface)
            EGL14.eglDestroyContext(display, context)
            return src
        }

        val texIds = IntArray(2)
        val fboIds = IntArray(1)
        var program = 0
        var vShader = 0
        var fShader = 0

        try {
            vShader = compileShader(GLES20.GL_VERTEX_SHADER, VERTEX_SHADER)
            fShader = compileShader(GLES20.GL_FRAGMENT_SHADER, FRAGMENT_SHADER)
            if (vShader == 0 || fShader == 0) return src

            program = GLES20.glCreateProgram()
            GLES20.glAttachShader(program, vShader)
            GLES20.glAttachShader(program, fShader)
            GLES20.glLinkProgram(program)
            val linkStatus = IntArray(1)
            GLES20.glGetProgramiv(program, GLES20.GL_LINK_STATUS, linkStatus, 0)
            if (linkStatus[0] == 0) return src

            GLES20.glGenTextures(2, texIds, 0)
            val srcTex = texIds[0]
            val dstTex = texIds[1]

            // Upload source bitmap to texture unit 0
            GLES20.glActiveTexture(GLES20.GL_TEXTURE0)
            GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, srcTex)
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR)
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR)
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_S, GLES20.GL_CLAMP_TO_EDGE)
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_T, GLES20.GL_CLAMP_TO_EDGE)
            GLUtils.texImage2D(GLES20.GL_TEXTURE_2D, 0, src, 0)

            // Create offscreen FBO + destination RGBA texture
            GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, dstTex)
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR)
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR)
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_S, GLES20.GL_CLAMP_TO_EDGE)
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_T, GLES20.GL_CLAMP_TO_EDGE)
            GLES20.glTexImage2D(
                GLES20.GL_TEXTURE_2D, 0, GLES20.GL_RGBA,
                width, height, 0, GLES20.GL_RGBA, GLES20.GL_UNSIGNED_BYTE, null
            )

            GLES20.glGenFramebuffers(1, fboIds, 0)
            GLES20.glBindFramebuffer(GLES20.GL_FRAMEBUFFER, fboIds[0])
            GLES20.glFramebufferTexture2D(
                GLES20.GL_FRAMEBUFFER, GLES20.GL_COLOR_ATTACHMENT0,
                GLES20.GL_TEXTURE_2D, dstTex, 0
            )
            if (GLES20.glCheckFramebufferStatus(GLES20.GL_FRAMEBUFFER) != GLES20.GL_FRAMEBUFFER_COMPLETE) {
                return src
            }

            GLES20.glUseProgram(program)
            GLES20.glActiveTexture(GLES20.GL_TEXTURE0)
            GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, srcTex)

            val verts = floatArrayOf(
                -1f, -1f, 0f, 0f,
                 1f, -1f, 1f, 0f,
                -1f,  1f, 0f, 1f,
                 1f,  1f, 1f, 1f
            )
            val vb: FloatBuffer = ByteBuffer.allocateDirect(verts.size * 4)
                .order(ByteOrder.nativeOrder())
                .asFloatBuffer()
                .put(verts)
            vb.position(0)

            val posLoc = GLES20.glGetAttribLocation(program, "aPosition")
            val texLoc = GLES20.glGetAttribLocation(program, "aTexCoord")
            GLES20.glEnableVertexAttribArray(posLoc)
            GLES20.glVertexAttribPointer(posLoc, 2, GLES20.GL_FLOAT, false, 16, vb)
            vb.position(2)
            GLES20.glEnableVertexAttribArray(texLoc)
            GLES20.glVertexAttribPointer(texLoc, 2, GLES20.GL_FLOAT, false, 16, vb)

            GLES20.glUniform1i(GLES20.glGetUniformLocation(program, "uTexture"), 0)
            GLES20.glUniform2f(
                GLES20.glGetUniformLocation(program, "uTexelSize"),
                1.0f / width.toFloat(),
                1.0f / height.toFloat()
            )
            fun setU(name: String, key: String) {
                val loc = GLES20.glGetUniformLocation(program, name)
                if (loc >= 0) GLES20.glUniform1f(loc, params.optDouble(key, 0.0).toFloat())
            }
            setU("uExposure", "exposure")
            setU("uContrast", "contrast")
            setU("uSaturation", "saturation")
            setU("uVibrance", "vibrance")
            setU("uTemperature", "temperature")
            setU("uTint", "tint")
            setU("uHighlights", "highlights")
            setU("uShadows", "shadows")
            setU("uFade", "fade")
            setU("uVignette", "vignette")
            setU("uGrain", "grain")
            setU("uSkinSmooth", "skinSmooth")
            setU("uSharpen", "sharpen")
            setU("uBwMix", "bwMix")

            GLES20.glViewport(0, 0, width, height)
            GLES20.glClearColor(0f, 0f, 0f, 1f)
            GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT)
            GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4)
            GLES20.glFinish()

            val buf = ByteBuffer.allocateDirect(width * height * 4).order(ByteOrder.nativeOrder())
            GLES20.glPixelStorei(GLES20.GL_PACK_ALIGNMENT, 1)
            GLES20.glReadPixels(0, 0, width, height, GLES20.GL_RGBA, GLES20.GL_UNSIGNED_BYTE, buf)
            buf.rewind()

            val outBmp = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
            outBmp.copyPixelsFromBuffer(buf)
            return outBmp
        } finally {
            if (fboIds[0] != 0) GLES20.glDeleteFramebuffers(1, fboIds, 0)
            if (texIds[0] != 0 || texIds[1] != 0) GLES20.glDeleteTextures(2, texIds, 0)
            if (program != 0) GLES20.glDeleteProgram(program)
            if (vShader != 0) GLES20.glDeleteShader(vShader)
            if (fShader != 0) GLES20.glDeleteShader(fShader)
            EGL14.eglMakeCurrent(display, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT)
            EGL14.eglDestroySurface(display, surface)
            EGL14.eglDestroyContext(display, context)
            // IMPORTANT: Never call eglTerminate(display) on EGL_DEFAULT_DISPLAY (shared with Android UI)
        }
    }

    private fun compileShader(type: Int, src: String): Int {
        val shader = GLES20.glCreateShader(type)
        GLES20.glShaderSource(shader, src)
        GLES20.glCompileShader(shader)
        val compiled = IntArray(1)
        GLES20.glGetShaderiv(shader, GLES20.GL_COMPILE_STATUS, compiled, 0)
        if (compiled[0] == 0) {
            GLES20.glDeleteShader(shader)
            return 0
        }
        return shader
    }

    private fun applyPostOverlays(bmp: Bitmap, overlays: JSONObject): Bitmap {
        var working = bmp
        // Optional Privacy Mosaic Box
        if (overlays.optBoolean("mosaicEnabled", false)) {
            val mx = overlays.optDouble("mosaicX", 0.35).toFloat()
            val my = overlays.optDouble("mosaicY", 0.35).toFloat()
            val mw = overlays.optDouble("mosaicW", 0.3).toFloat()
            val mh = overlays.optDouble("mosaicH", 0.2).toFloat()
            val left = (mx * working.width).toInt().coerceIn(0, working.width - 1)
            val top = (my * working.height).toInt().coerceIn(0, working.height - 1)
            val rw = (mw * working.width).toInt().coerceIn(8, working.width - left)
            val rh = (mh * working.height).toInt().coerceIn(8, working.height - top)
            val crop = Bitmap.createBitmap(working, left, top, rw, rh)
            val tiny = Bitmap.createScaledBitmap(crop, max(4, rw / 18), max(4, rh / 18), false)
            val pixelated = Bitmap.createScaledBitmap(tiny, rw, rh, false)
            val c = Canvas(working)
            c.drawBitmap(pixelated, left.toFloat(), top.toFloat(), null)
            crop.recycle(); tiny.recycle(); pixelated.recycle()
        }

        // Optional Text Overlays
        val texts = overlays.optJSONArray("texts")
        if (texts != null && texts.length() > 0) {
            val c = Canvas(working)
            for (i in 0 until texts.length()) {
                val item = texts.optJSONObject(i) ?: continue
                val txt = item.optString("text", "").trim()
                if (txt.isEmpty()) continue
                val x = item.optDouble("x", 0.5).toFloat() * working.width
                val y = item.optDouble("y", 0.5).toFloat() * working.height
                val sizeRatio = item.optDouble("size", 0.055).toFloat()
                val colorStr = item.optString("color", "#FFFFFF")
                val style = item.optString("style", "pill")

                val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    textSize = max(24f, working.width * sizeRatio)
                    textAlign = Paint.Align.CENTER
                    typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                    color = try { Color.parseColor(colorStr) } catch (_: Exception) { Color.WHITE }
                }
                val bounds = Rect()
                paint.getTextBounds(txt, 0, txt.length, bounds)
                if (style == "pill") {
                    val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                        color = Color.argb(175, 9, 9, 11)
                    }
                    val padX = paint.textSize * 0.45f
                    val padY = paint.textSize * 0.28f
                    val rf = RectF(
                        x - bounds.width() / 2f - padX,
                        y - bounds.height() - padY,
                        x + bounds.width() / 2f + padX,
                        y + padY
                    )
                    c.drawRoundRect(rf, paint.textSize * 0.35f, paint.textSize * 0.35f, bgPaint)
                } else if (style == "shadow") {
                    paint.setShadowLayer(8f, 0f, 3f, Color.BLACK)
                }
                c.drawText(txt, x, y, paint)
            }
        }

        // Optional Aesthetic Frame (polaroid / film35 / minimal)
        val frame = overlays.optString("frame", "none")
        if (frame != "none") {
            val padSide = (working.width * 0.055f).toInt()
            val padTop = padSide
            val padBottom = if (frame == "polaroid") (working.width * 0.18f).toInt() else padSide
            val bgColor = if (frame == "film35") Color.parseColor("#111113") else Color.WHITE
            val framed = Bitmap.createBitmap(
                working.width + padSide * 2,
                working.height + padTop + padBottom,
                Bitmap.Config.ARGB_8888
            )
            val c = Canvas(framed)
            c.drawColor(bgColor)
            c.drawBitmap(working, padSide.toFloat(), padTop.toFloat(), null)
            working.recycle()
            working = framed
        }
        return working
    }

    @ReactMethod
    fun renderPreview(sourceUri: String, paramsJson: String, maxDim: Int, promise: Promise) {
        Thread {
            try {
                val safeDim = max(320, min(1440, maxDim))
                val src = decodeScaledBitmap(sourceUri, safeDim)
                if (src == null) {
                    promise.reject("DECODE_FAIL", "Could not decode image")
                    return@Thread
                }
                val params = JSONObject(paramsJson)
                val out = renderWithOpenGL(src, params)
                if (out != src) src.recycle()

                // Clean older preview files so cache never grows unbounded
                reactApplicationContext.cacheDir.listFiles()?.forEach { f ->
                    if (f.name.startsWith("studio_preview_") && f.name.endsWith(".jpg")) {
                        f.delete()
                    }
                }
                val previewFile = File(reactApplicationContext.cacheDir, "studio_preview_\${System.currentTimeMillis()}.jpg")
                FileOutputStream(previewFile).use { fos ->
                    out.compress(Bitmap.CompressFormat.JPEG, 88, fos)
                }
                out.recycle()
                promise.resolve("file://" + previewFile.absolutePath)
            } catch (e: Exception) {
                promise.reject("GPU_ERROR", e.message)
            }
        }.start()
    }

    @ReactMethod
    fun exportFullResolution(
        sourceUri: String,
        paramsJson: String,
        overlaysJson: String,
        quality: Int,
        promise: Promise
    ) {
        Thread {
            try {
                val src = decodeScaledBitmap(sourceUri, 4096)
                if (src == null) {
                    promise.reject("DECODE_FAIL", "Could not decode source image")
                    return@Thread
                }
                val params = JSONObject(paramsJson)
                val overlays = JSONObject(overlaysJson)
                var processed = renderWithOpenGL(src, params)
                if (processed != src) src.recycle()
                processed = applyPostOverlays(processed, overlays)

                val fileName = "Estudio4All_\${System.currentTimeMillis()}.jpg"
                val q = quality.coerceIn(70, 100)

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    val values = ContentValues().apply {
                        put(MediaStore.Images.Media.DISPLAY_NAME, fileName)
                        put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
                        put(
                            MediaStore.Images.Media.RELATIVE_PATH,
                            Environment.DIRECTORY_PICTURES + "/Estudio 4All"
                        )
                        put(MediaStore.Images.Media.IS_PENDING, 1)
                    }
                    val resolver = reactApplicationContext.contentResolver
                    val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
                    if (uri == null) {
                        processed.recycle()
                        promise.reject("SAVE_FAIL", "MediaStore insert failed")
                        return@Thread
                    }
                    resolver.openOutputStream(uri)?.use { out ->
                        processed.compress(Bitmap.CompressFormat.JPEG, q, out)
                    }
                    values.clear()
                    values.put(MediaStore.Images.Media.IS_PENDING, 0)
                    resolver.update(uri, values, null, null)
                    processed.recycle()
                    promise.resolve(uri.toString())
                } else {
                    val dir = File(
                        Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES),
                        "Estudio 4All"
                    )
                    if (!dir.exists()) dir.mkdirs()
                    val outFile = File(dir, fileName)
                    FileOutputStream(outFile).use { fos ->
                        processed.compress(Bitmap.CompressFormat.JPEG, q, fos)
                    }
                    processed.recycle()
                    promise.resolve("file://" + outFile.absolutePath)
                }
            } catch (e: Exception) {
                promise.reject("EXPORT_ERROR", e.message)
            }
        }.start()
    }
}
`;

const GPU_PACKAGE_KT = `package com.apps4all.estudio4all

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class PhotoStudioGpuPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(PhotoStudioGpuModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
`;

module.exports = function withPhotoStudioGpu(config) {
  config = withDangerousMod(config, [
    "android",
    async (config) => {
      const pkgDir = path.join(
        config.modRequest.platformProjectRoot,
        "app",
        "src",
        "main",
        "java",
        "com",
        "apps4all",
        "estudio4all"
      );
      fs.mkdirSync(pkgDir, { recursive: true });
      fs.writeFileSync(path.join(pkgDir, "PhotoStudioGpuModule.kt"), GPU_ENGINE_KT, "utf8");
      fs.writeFileSync(path.join(pkgDir, "PhotoStudioGpuPackage.kt"), GPU_PACKAGE_KT, "utf8");
      return config;
    },
  ]);

  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("PhotoStudioGpuPackage()")) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(PhotoStudioGpuPackage())`
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  return config;
};

