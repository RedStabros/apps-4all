const fs = require("fs");
const path = require("path");
const {
  withDangerousMod,
  withMainApplication,
  withAppBuildGradle,
} = require("@expo/config-plugins");

const QR_DECODER_MODULE_KT = `package com.apps4all.qr

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.google.zxing.BarcodeFormat
import com.google.zxing.BinaryBitmap
import com.google.zxing.DecodeHintType
import com.google.zxing.MultiFormatReader
import com.google.zxing.RGBLuminanceSource
import com.google.zxing.Result
import com.google.zxing.common.GlobalHistogramBinarizer
import com.google.zxing.common.HybridBinarizer
import java.io.File
import java.io.FileInputStream
import java.io.InputStream
import java.util.EnumMap

class QrImageDecoderModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "QrImageDecoder4All"

    private fun openStream(uriStr: String): InputStream? {
        return if (uriStr.startsWith("content://")) {
            reactApplicationContext.contentResolver.openInputStream(Uri.parse(uriStr))
        } else {
            val clean = Uri.parse(uriStr).path ?: Uri.decode(uriStr.removePrefix("file://"))
            FileInputStream(File(clean))
        }
    }

    private fun decodeScaledBitmap(uriStr: String, maxDim: Int): Bitmap? {
        val boundsOpts = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        openStream(uriStr)?.use { BitmapFactory.decodeStream(it, null, boundsOpts) }
        val w = boundsOpts.outWidth
        val h = boundsOpts.outHeight
        if (w <= 0 || h <= 0) return null

        var inSampleSize = 1
        while ((w / inSampleSize) > maxDim || (h / inSampleSize) > maxDim) {
            inSampleSize *= 2
        }

        val decodeOpts = BitmapFactory.Options().apply {
            this.inSampleSize = inSampleSize
            inPreferredConfig = Bitmap.Config.ARGB_8888
        }
        return openStream(uriStr)?.use { BitmapFactory.decodeStream(it, null, decodeOpts) }
    }

    private fun tryDecode(
        reader: MultiFormatReader,
        pixels: IntArray,
        w: Int,
        h: Int
    ): Result? {
        val source = RGBLuminanceSource(w, h, pixels)
        // 1. HybridBinarizer (best for uneven lighting / photos)
        try {
            return reader.decodeWithState(BinaryBitmap(HybridBinarizer(source)))
        } catch (_: Throwable) {} finally {
            reader.reset()
        }
        // 2. GlobalHistogramBinarizer (best for screenshots & clean graphics)
        try {
            return reader.decodeWithState(BinaryBitmap(GlobalHistogramBinarizer(source)))
        } catch (_: Throwable) {} finally {
            reader.reset()
        }
        // 3. Inverted luminance (white QR on dark background)
        try {
            return reader.decodeWithState(BinaryBitmap(HybridBinarizer(source.invert())))
        } catch (_: Throwable) {} finally {
            reader.reset()
        }
        return null
    }

    @ReactMethod
    fun decodeImage(uriStr: String, includeBarcodes: Boolean, promise: Promise) {
        Thread {
            var bmp: Bitmap? = null
            try {
                bmp = decodeScaledBitmap(uriStr, 1600)
                if (bmp == null) {
                    promise.resolve(null)
                    return@Thread
                }

                val w = bmp.width
                val h = bmp.height
                val pixels = IntArray(w * h)
                bmp.getPixels(pixels, 0, w, 0, 0, w, h)

                val formats = if (includeBarcodes) {
                    listOf(
                        BarcodeFormat.QR_CODE,
                        BarcodeFormat.EAN_13,
                        BarcodeFormat.EAN_8,
                        BarcodeFormat.UPC_A,
                        BarcodeFormat.UPC_E,
                        BarcodeFormat.CODE_128,
                        BarcodeFormat.CODE_39,
                        BarcodeFormat.PDF_417,
                        BarcodeFormat.AZTEC,
                        BarcodeFormat.DATA_MATRIX
                    )
                } else {
                    listOf(BarcodeFormat.QR_CODE)
                }

                val hints = EnumMap<DecodeHintType, Any>(DecodeHintType::class.java).apply {
                    put(DecodeHintType.TRY_HARDER, true)
                    put(DecodeHintType.POSSIBLE_FORMATS, formats)
                    put(DecodeHintType.CHARACTER_SET, "UTF-8")
                }

                val reader = MultiFormatReader().apply { setHints(hints) }
                var res = tryDecode(reader, pixels, w, h)

                // Retry at smaller resolution if high-res failed (helps blurry camera photos)
                if (res == null && (w > 900 || h > 900)) {
                    val scale = 800f / maxOf(w, h)
                    val sw = maxOf(1, (w * scale).toInt())
                    val sh = maxOf(1, (h * scale).toInt())
                    val small = Bitmap.createScaledBitmap(bmp, sw, sh, true)
                    val smallPixels = IntArray(sw * sh)
                    small.getPixels(smallPixels, 0, sw, 0, 0, sw, sh)
                    small.recycle()
                    res = tryDecode(reader, smallPixels, sw, sh)
                }

                if (res != null && !res.text.isNullOrEmpty()) {
                    val map = Arguments.createMap().apply {
                        putString("data", res.text)
                        putString("format", res.barcodeFormat.name)
                    }
                    promise.resolve(map)
                } else {
                    promise.resolve(null)
                }
            } catch (e: Throwable) {
                promise.reject("ERR_QR_DECODE", e.message ?: "Error decoding image")
            } finally {
                try { bmp?.recycle() } catch (_: Throwable) {}
            }
        }.start()
    }

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}
}
`;

const QR_DECODER_PACKAGE_KT = `package com.apps4all.qr

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class QrImageDecoderPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
        listOf(QrImageDecoderModule(reactContext))

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
        emptyList()
}
`;

module.exports = function withOfflineQrDecoder(config) {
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
        "qr",
      );
      fs.mkdirSync(pkgDir, { recursive: true });
      fs.writeFileSync(path.join(pkgDir, "QrImageDecoderModule.kt"), QR_DECODER_MODULE_KT, "utf8");
      fs.writeFileSync(path.join(pkgDir, "QrImageDecoderPackage.kt"), QR_DECODER_PACKAGE_KT, "utf8");
      return config;
    },
  ]);

  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("QrImageDecoderPackage()")) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(QrImageDecoderPackage())`,
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  config = withAppBuildGradle(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("com.google.zxing:core")) {
      contents = contents.replace(
        /dependencies\s*\{/,
        `dependencies {\n    implementation("com.google.zxing:core:3.5.3")`,
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  return config;
};

