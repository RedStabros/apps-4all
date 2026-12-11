const fs = require("fs");
const path = require("path");
const {
  withAppBuildGradle,
  withDangerousMod,
  withMainApplication,
  withAndroidManifest,
} = require("@expo/config-plugins");

const PDFBOX_VERSION = "2.0.27.0";

const PDF_RENDERER_MODULE_KT = `package com.apps4all.pdf4all

import android.content.ContentValues
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.ParcelFileDescriptor
import android.provider.MediaStore
import android.provider.OpenableColumns
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.tom_roush.pdfbox.android.PDFBoxResourceLoader
import com.tom_roush.pdfbox.pdmodel.PDDocument
import com.tom_roush.pdfbox.pdmodel.PDPageContentStream
import com.tom_roush.pdfbox.pdmodel.encryption.AccessPermission
import com.tom_roush.pdfbox.pdmodel.encryption.InvalidPasswordException
import com.tom_roush.pdfbox.pdmodel.encryption.StandardProtectionPolicy
import com.tom_roush.pdfbox.pdmodel.graphics.image.LosslessFactory
import org.json.JSONArray
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream

class PdfRendererModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    @Volatile
    private var pdfBoxInitialized = false

    override fun getName(): String = "PdfRenderer4All"

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}

    private fun ensurePdfBox() {
        if (!pdfBoxInitialized) {
            PDFBoxResourceLoader.init(reactApplicationContext)
            pdfBoxInitialized = true
        }
    }

    /**
     * Copies any content:// (including non-seekable Chrome Downloads pipes) or file:// URI
     * to a local seekable temp file in cacheDir so both PdfRenderer and PDFBox open reliably.
     */
    private fun resolveToLocalFile(fileUri: String): Pair<File, Boolean> {
        val ctx = reactApplicationContext
        if (fileUri.startsWith("content://")) {
            val tmpDir = File(ctx.cacheDir, "pdf_in_tmp").apply { mkdirs() }
            val tmpFile = File(tmpDir, "in_\${System.currentTimeMillis()}_\${System.nanoTime()}.pdf")
            ctx.contentResolver.openInputStream(Uri.parse(fileUri))?.use { input ->
                FileOutputStream(tmpFile).use { output -> input.copyTo(output) }
            } ?: throw IllegalStateException("Cannot open content URI")
            return Pair(tmpFile, true)
        }
        val cleanPath = Uri.parse(fileUri).path ?: Uri.decode(fileUri.removePrefix("file://"))
        val file = File(cleanPath)
        if (!file.exists()) {
            throw IllegalStateException("PDF file does not exist")
        }
        return Pair(file, false)
    }

    @ReactMethod
    fun getInitialPdfIntent(promise: Promise) {
        try {
            val activity = reactApplicationContext.currentActivity
            val intent = activity?.intent
            val action = intent?.action
            val data: Uri? = if (action == Intent.ACTION_VIEW) intent.data else null

            if (data == null) {
                promise.resolve(null)
                return
            }

            var displayName = "Documento.pdf"
            try {
                reactApplicationContext.contentResolver.query(data, null, null, null, null)?.use { cursor ->
                    val nameIdx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                    if (nameIdx >= 0 && cursor.moveToFirst()) {
                        val found = cursor.getString(nameIdx)
                        if (!found.isNullOrBlank()) displayName = found
                    }
                }
            } catch (_: Exception) {
                data.lastPathSegment?.let { seg ->
                    if (seg.isNotBlank()) displayName = seg
                }
            }

            // Consume intent so returning to the screen doesn't re-open it endlessly
            activity?.intent = Intent(Intent.ACTION_MAIN)

            val result = Arguments.createMap().apply {
                putString("uri", data.toString())
                putString("name", displayName)
            }
            promise.resolve(result)
        } catch (e: Exception) {
            promise.resolve(null)
        }
    }

    @ReactMethod
    fun renderPdfPages(fileUri: String, maxPages: Int, promise: Promise) {
        renderPdfPagesWithPassword(fileUri, maxPages, "", promise)
    }

    @ReactMethod
    fun renderPdfPagesWithPassword(fileUri: String, maxPages: Int, password: String, promise: Promise) {
        Thread {
            var tempInputFile: File? = null
            var tempUnlockedFile: File? = null
            var pfd: ParcelFileDescriptor? = null
            var renderer: PdfRenderer? = null
            try {
                val ctx = reactApplicationContext
                val (localFile, isTempInput) = resolveToLocalFile(fileUri)
                if (isTempInput) tempInputFile = localFile

                var fileToRender = localFile
                var wasEncrypted = false

                // If password is provided OR direct PdfRenderer throws SecurityException, decrypt via Apache PDFBox
                if (password.isNotEmpty()) {
                    ensurePdfBox()
                    var doc: PDDocument? = null
                    try {
                        doc = PDDocument.load(localFile, password)
                        wasEncrypted = doc.isEncrypted
                        if (wasEncrypted) {
                            doc.isAllSecurityToBeRemoved = true
                            val tmpDir = File(ctx.cacheDir, "pdf_view_unlocked").apply { mkdirs() }
                            val unlocked = File(tmpDir, "u_\${System.currentTimeMillis()}.pdf")
                            doc.save(unlocked)
                            tempUnlockedFile = unlocked
                            fileToRender = unlocked
                        }
                    } catch (e: InvalidPasswordException) {
                        promise.reject("ERR_WRONG_PASSWORD", "Incorrect PDF password")
                        return@Thread
                    } finally {
                        try { doc?.close() } catch (_: Exception) {}
                    }
                }

                pfd = ParcelFileDescriptor.open(fileToRender, ParcelFileDescriptor.MODE_READ_ONLY)
                try {
                    renderer = PdfRenderer(pfd)
                } catch (sec: SecurityException) {
                    promise.reject("ERR_PASSWORD_REQUIRED", "PDF requires a password")
                    return@Thread
                }

                val totalPages = renderer.pageCount
                val limit = if (maxPages > 0) minOf(totalPages, maxPages) else totalPages

                val outDir = File(ctx.cacheDir, "pdf_view_\${System.currentTimeMillis()}")
                outDir.mkdirs()

                val pagesArray = Arguments.createArray()
                for (i in 0 until limit) {
                    val page = renderer.openPage(i)
                    try {
                        val scale = 1.75f
                        val width = maxOf(1, minOf(1240, (page.width * scale).toInt()))
                        val height = maxOf(1, (page.height * (width.toFloat() / page.width)).toInt())
                        val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
                        val canvas = Canvas(bitmap)
                        canvas.drawColor(Color.WHITE)
                        page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)

                        val outFile = File(outDir, "page_\$i.jpg")
                        FileOutputStream(outFile).use { fos ->
                            bitmap.compress(Bitmap.CompressFormat.JPEG, 85, fos)
                        }
                        bitmap.recycle()
                        pagesArray.pushString("file://" + outFile.absolutePath)
                    } finally {
                        page.close()
                    }
                }

                val result = Arguments.createMap().apply {
                    putInt("pageCount", totalPages)
                    putInt("renderedCount", limit)
                    putBoolean("wasEncrypted", wasEncrypted)
                    putArray("pages", pagesArray)
                }
                promise.resolve(result)
            } catch (e: Exception) {
                promise.reject("ERR_RENDER_PDF", e.message ?: "Error rendering PDF")
            } finally {
                try { renderer?.close() } catch (_: Exception) {}
                try { pfd?.close() } catch (_: Exception) {}
                // Always delete temporary decrypted file immediately after rendering
                try { tempUnlockedFile?.delete() } catch (_: Exception) {}
                try { tempInputFile?.delete() } catch (_: Exception) {}
            }
        }.start()
    }

    /**
     * Permanently removes password protection from a PDF when the user supplies the known password.
     * Preserves 100% original vector text, fonts, links, and resolution (Apache 2.0 PDFBox).
     */
    @ReactMethod
    fun unlockPdf(fileUri: String, password: String, outName: String, promise: Promise) {
        Thread {
            var tempInputFile: File? = null
            var doc: PDDocument? = null
            try {
                ensurePdfBox()
                val ctx = reactApplicationContext
                val (localFile, isTempInput) = resolveToLocalFile(fileUri)
                if (isTempInput) tempInputFile = localFile

                doc = try {
                    PDDocument.load(localFile, password)
                } catch (e: InvalidPasswordException) {
                    promise.reject("ERR_WRONG_PASSWORD", "Incorrect PDF password")
                    return@Thread
                }

                val wasEncrypted = doc.isEncrypted
                val pageCount = doc.numberOfPages
                doc.isAllSecurityToBeRemoved = true

                val safeBase = outName
                    .replace(Regex("""[\\/:*?"<>|\s]+"""), "_")
                    .replace(Regex("""\.pdf$""", RegexOption.IGNORE_CASE), "")
                    .ifBlank { "documento" }
                    .take(48)

                val outDir = File(ctx.filesDir, "pdf_unlocked").apply { mkdirs() }
                val outFile = File(outDir, "\${safeBase}_sin_clave_\${System.currentTimeMillis()}.pdf")
                doc.save(outFile)

                val result = Arguments.createMap().apply {
                    putString("outputUri", "file://" + outFile.absolutePath)
                    putInt("pageCount", pageCount)
                    putBoolean("wasEncrypted", wasEncrypted)
                    putDouble("fileSizeBytes", outFile.length().toDouble())
                }
                promise.resolve(result)
            } catch (e: Exception) {
                promise.reject("ERR_UNLOCK_PDF", e.message ?: "Error unlocking PDF")
            } finally {
                try { doc?.close() } catch (_: Exception) {}
                try { tempInputFile?.delete() } catch (_: Exception) {}
            }
        }.start()
    }

    /**
     * Streams any local PDF directly to Downloads/PDF 4All via Android MediaStore.Downloads (API 29+).
     * Zero Base64 RAM spike, zero storage permissions needed, zero SAF root-Downloads restriction.
     */
    @ReactMethod
    fun savePdfToDownloads(fileUri: String, displayName: String, promise: Promise) {
        Thread {
            var tempInputFile: File? = null
            try {
                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
                    promise.reject("ERR_USE_SAF", "Android < 10 requires SAF")
                    return@Thread
                }
                val ctx = reactApplicationContext
                val (srcFile, isTemp) = resolveToLocalFile(fileUri)
                if (isTemp) tempInputFile = srcFile

                val safeName = displayName
                    .replace(Regex("""[\\/:*?"<>|]+"""), "_")
                    .trim()
                    .let { if (it.lowercase().endsWith(".pdf")) it else "\$it.pdf" }
                    .ifBlank { "documento_\${System.currentTimeMillis()}.pdf" }

                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, safeName)
                    put(MediaStore.Downloads.MIME_TYPE, "application/pdf")
                    put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/PDF 4All")
                    put(MediaStore.Downloads.IS_PENDING, 1)
                }

                val resolver = ctx.contentResolver
                val destUri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                    ?: throw IllegalStateException("Could not create MediaStore.Downloads entry")

                resolver.openOutputStream(destUri)?.use { out ->
                    FileInputStream(srcFile).use { input ->
                        input.copyTo(out)
                    }
                } ?: throw IllegalStateException("Could not open MediaStore output stream")

                val doneValues = ContentValues().apply {
                    put(MediaStore.Downloads.IS_PENDING, 0)
                }
                resolver.update(destUri, doneValues, null, null)

                val res = Arguments.createMap().apply {
                    putString("uri", destUri.toString())
                    putString("displayName", safeName)
                    putString("folder", "Downloads/PDF 4All")
                }
                promise.resolve(res)
            } catch (e: Exception) {
                promise.reject("ERR_SAVE_DOWNLOADS", e.message ?: "Error saving PDF")
            } finally {
                try { tempInputFile?.delete() } catch (_: Exception) {}
            }
        }.start()
    }

    /**
     * Encrypts a PDF locally with AES-256 password protection (Apache 2.0 PDFBox).
     */
    @ReactMethod
    fun protectPdf(fileUri: String, password: String, outName: String, promise: Promise) {
        Thread {
            var tempInputFile: File? = null
            var doc: PDDocument? = null
            try {
                ensurePdfBox()
                val ctx = reactApplicationContext
                val (localFile, isTempInput) = resolveToLocalFile(fileUri)
                if (isTempInput) tempInputFile = localFile

                doc = try {
                    PDDocument.load(localFile)
                } catch (e: InvalidPasswordException) {
                    promise.reject("ERR_ALREADY_ENCRYPTED", "PDF is already password protected")
                    return@Thread
                }

                val pageCount = doc.numberOfPages
                val ap = AccessPermission()
                val spp = StandardProtectionPolicy(password, password, ap).apply {
                    encryptionKeyLength = 256
                    setPreferAES(true)
                }
                doc.protect(spp)

                val safeBase = outName
                    .replace(Regex("""[\\/:*?"<>|\s]+"""), "_")
                    .replace(Regex("""\.pdf$""", RegexOption.IGNORE_CASE), "")
                    .ifBlank { "documento" }
                    .take(48)

                val outDir = File(ctx.filesDir, "pdf_protected").apply { mkdirs() }
                val outFile = File(outDir, "\${safeBase}_protegido_\${System.currentTimeMillis()}.pdf")
                doc.save(outFile)

                val result = Arguments.createMap().apply {
                    putString("outputUri", "file://" + outFile.absolutePath)
                    putInt("pageCount", pageCount)
                    putDouble("fileSizeBytes", outFile.length().toDouble())
                }
                promise.resolve(result)
            } catch (e: Exception) {
                promise.reject("ERR_PROTECT_PDF", e.message ?: "Error protecting PDF")
            } finally {
                try { doc?.close() } catch (_: Exception) {}
                try { tempInputFile?.delete() } catch (_: Exception) {}
            }
        }.start()
    }

    /**
     * Exports every page of a PDF as high-resolution JPG images straight into Pictures/PDF 4All.
     */
    @ReactMethod
    fun exportPdfToImages(fileUri: String, password: String, baseName: String, promise: Promise) {
        Thread {
            var tempInputFile: File? = null
            var tempUnlockedFile: File? = null
            var pfd: ParcelFileDescriptor? = null
            var renderer: PdfRenderer? = null
            try {
                val ctx = reactApplicationContext
                val (localFile, isTempInput) = resolveToLocalFile(fileUri)
                if (isTempInput) tempInputFile = localFile

                var fileToRender = localFile
                if (password.isNotEmpty()) {
                    ensurePdfBox()
                    var doc: PDDocument? = null
                    try {
                        doc = PDDocument.load(localFile, password)
                        if (doc.isEncrypted) {
                            doc.isAllSecurityToBeRemoved = true
                            val tmpDir = File(ctx.cacheDir, "pdf_img_unlocked").apply { mkdirs() }
                            val unlocked = File(tmpDir, "u_\${System.currentTimeMillis()}.pdf")
                            doc.save(unlocked)
                            tempUnlockedFile = unlocked
                            fileToRender = unlocked
                        }
                    } catch (e: InvalidPasswordException) {
                        promise.reject("ERR_WRONG_PASSWORD", "Incorrect PDF password")
                        return@Thread
                    } finally {
                        try { doc?.close() } catch (_: Exception) {}
                    }
                }

                pfd = ParcelFileDescriptor.open(fileToRender, ParcelFileDescriptor.MODE_READ_ONLY)
                try {
                    renderer = PdfRenderer(pfd)
                } catch (sec: SecurityException) {
                    promise.reject("ERR_PASSWORD_REQUIRED", "PDF requires a password")
                    return@Thread
                }

                val safeBase = baseName
                    .replace(Regex("""[\\/:*?"<>|\s]+"""), "_")
                    .replace(Regex("""\.pdf$""", RegexOption.IGNORE_CASE), "")
                    .ifBlank { "pagina" }
                    .take(36)

                val totalPages = renderer.pageCount
                val limit = minOf(totalPages, 60)
                var savedCount = 0
                val resolver = ctx.contentResolver
                val stamp = System.currentTimeMillis().toString().takeLast(5)

                for (i in 0 until limit) {
                    val page = renderer.openPage(i)
                    try {
                        val scale = 2.0f
                        val width = maxOf(1, minOf(1600, (page.width * scale).toInt()))
                        val height = maxOf(1, (page.height * (width.toFloat() / page.width)).toInt())
                        val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
                        val canvas = Canvas(bitmap)
                        canvas.drawColor(Color.WHITE)
                        page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_PRINT)

                        val imgName = "\${safeBase}_p\${i + 1}_\$stamp.jpg"
                        val values = ContentValues().apply {
                            put(MediaStore.Images.Media.DISPLAY_NAME, imgName)
                            put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                                put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/PDF 4All")
                                put(MediaStore.Images.Media.IS_PENDING, 1)
                            }
                        }
                        val destUri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
                        if (destUri != null) {
                            resolver.openOutputStream(destUri)?.use { out ->
                                bitmap.compress(Bitmap.CompressFormat.JPEG, 90, out)
                            }
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                                val done = ContentValues().apply { put(MediaStore.Images.Media.IS_PENDING, 0) }
                                resolver.update(destUri, done, null, null)
                            }
                            savedCount++
                        }
                        bitmap.recycle()
                    } finally {
                        page.close()
                    }
                }

                val res = Arguments.createMap().apply {
                    putInt("savedCount", savedCount)
                    putInt("totalPages", totalPages)
                    putString("folder", "Pictures/PDF 4All")
                }
                promise.resolve(res)
            } catch (e: Exception) {
                promise.reject("ERR_EXPORT_IMAGES", e.message ?: "Error exporting images")
            } finally {
                try { renderer?.close() } catch (_: Exception) {}
                try { pfd?.close() } catch (_: Exception) {}
                try { tempUnlockedFile?.delete() } catch (_: Exception) {}
                try { tempInputFile?.delete() } catch (_: Exception) {}
            }
        }.start()
    }

    /**
     * Renders hand-drawn signature strokes at 300 DPI onto a transparent Bitmap and stamps it
     * onto the chosen PDF page using Apache PDFBox (0 KB extra deps).
     */
    @ReactMethod
    fun signPdfWithStrokes(
        fileUri: String,
        pageIndex: Int,
        strokesJson: String,
        inkColorHex: String,
        normX: Double,
        normY: Double,
        normWidth: Double,
        outName: String,
        promise: Promise
    ) {
        Thread {
            var tempInputFile: File? = null
            var doc: PDDocument? = null
            var sigBmp: Bitmap? = null
            try {
                ensurePdfBox()
                val ctx = reactApplicationContext
                val (localFile, isTempInput) = resolveToLocalFile(fileUri)
                if (isTempInput) tempInputFile = localFile

                doc = try {
                    PDDocument.load(localFile)
                } catch (e: InvalidPasswordException) {
                    promise.reject("ERR_PASSWORD_REQUIRED", "PDF is password protected")
                    return@Thread
                }

                val pageCount = doc.numberOfPages
                if (pageCount <= 0) {
                    promise.reject("ERR_SIGN_PDF", "Empty PDF")
                    return@Thread
                }
                val safePageIdx = pageIndex.coerceIn(0, pageCount - 1)
                val page = doc.getPage(safePageIdx)

                val bmpW = 900
                val bmpH = 360
                sigBmp = Bitmap.createBitmap(bmpW, bmpH, Bitmap.Config.ARGB_8888)
                val canvas = Canvas(sigBmp)
                val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    style = Paint.Style.STROKE
                    strokeCap = Paint.Cap.ROUND
                    strokeJoin = Paint.Join.ROUND
                    strokeWidth = 9f
                    color = try { Color.parseColor(inkColorHex) } catch (_: Exception) { Color.parseColor("#111827") }
                }

                val strokes = JSONArray(strokesJson)
                for (s in 0 until strokes.length()) {
                    val pts = strokes.getJSONArray(s)
                    if (pts.length() == 0) continue
                    val path = Path()
                    val p0 = pts.getJSONArray(0)
                    val x0 = p0.getDouble(0).toFloat() * bmpW
                    val y0 = p0.getDouble(1).toFloat() * bmpH
                    if (pts.length() == 1) {
                        canvas.drawCircle(x0, y0, 4.5f, Paint(paint).apply { style = Paint.Style.FILL })
                        continue
                    }
                    path.moveTo(x0, y0)
                    for (k in 1 until pts.length()) {
                        val pt = pts.getJSONArray(k)
                        val px = pt.getDouble(0).toFloat() * bmpW
                        val py = pt.getDouble(1).toFloat() * bmpH
                        path.lineTo(px, py)
                    }
                    canvas.drawPath(path, paint)
                }

                val pdImage = LosslessFactory.createFromImage(doc, sigBmp)
                val mediaBox = page.mediaBox
                val drawW = (mediaBox.width * normWidth.toFloat().coerceIn(0.15f, 0.7f))
                val drawH = drawW * (bmpH.toFloat() / bmpW.toFloat())
                val pdfX = (mediaBox.width * normX.toFloat() - drawW / 2f).coerceIn(12f, (mediaBox.width - drawW - 12f).coerceAtLeast(12f))
                val pdfY = (mediaBox.height * (1f - normY.toFloat()) - drawH / 2f).coerceIn(12f, (mediaBox.height - drawH - 12f).coerceAtLeast(12f))

                PDPageContentStream(doc, page, PDPageContentStream.AppendMode.APPEND, true, true).use { cs ->
                    cs.drawImage(pdImage, pdfX, pdfY, drawW, drawH)
                }

                val safeBase = outName
                    .replace(Regex("""[\\/:*?"<>|\s]+"""), "_")
                    .replace(Regex("""\.pdf$""", RegexOption.IGNORE_CASE), "")
                    .ifBlank { "documento" }
                    .take(48)

                val outDir = File(ctx.filesDir, "pdf_signed").apply { mkdirs() }
                val outFile = File(outDir, "\${safeBase}_firmado_\${System.currentTimeMillis()}.pdf")
                doc.save(outFile)

                val res = Arguments.createMap().apply {
                    putString("outputUri", "file://" + outFile.absolutePath)
                    putInt("pageCount", pageCount)
                    putDouble("fileSizeBytes", outFile.length().toDouble())
                }
                promise.resolve(res)
            } catch (e: Exception) {
                promise.reject("ERR_SIGN_PDF", e.message ?: "Error signing PDF")
            } finally {
                try { sigBmp?.recycle() } catch (_: Exception) {}
                try { doc?.close() } catch (_: Exception) {}
                try { tempInputFile?.delete() } catch (_: Exception) {}
            }
        }.start()
    }
}
`;

const PDF_RENDERER_PACKAGE_KT = `package com.apps4all.pdf4all

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class PdfRendererPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(PdfRendererModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
`;

module.exports = function withNativePdfRenderer(config) {
  // 1. Inject Apache 2.0 pdfbox-android dependency into app/build.gradle
  config = withAppBuildGradle(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("com.tom-roush:pdfbox-android")) {
      contents = contents.replace(
        /dependencies\s*\{/,
        `dependencies {\n    // PDF 4All: Apache 2.0 PDFBox for password-protected PDFs & Unlock\n    implementation("com.tom-roush:pdfbox-android:${PDFBOX_VERSION}")\n`,
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  // 2. Write Kotlin Native Module + ReactPackage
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
        "pdf4all",
      );
      fs.mkdirSync(pkgDir, { recursive: true });
      fs.writeFileSync(
        path.join(pkgDir, "PdfRendererModule.kt"),
        PDF_RENDERER_MODULE_KT,
        "utf8",
      );
      fs.writeFileSync(
        path.join(pkgDir, "PdfRendererPackage.kt"),
        PDF_RENDERER_PACKAGE_KT,
        "utf8",
      );
      return config;
    },
  ]);

  // 3. Register PdfRendererPackage in MainApplication.kt
  config = withMainApplication(config, (config) => {
    let contents = config.modResults.contents;
    if (!contents.includes("PdfRendererPackage()")) {
      contents = contents.replace(
        /PackageList\(this\)\.packages\.apply\s*\{/,
        `PackageList(this).packages.apply {\n              add(PdfRendererPackage())`,
      );
    }
    config.modResults.contents = contents;
    return config;
  });

  // 4. Register PDF 4All in Android "Open With..." for application/pdf
  config = withAndroidManifest(config, (config) => {
    const app = config.modResults.manifest.application?.[0];
    const mainActivity = app?.activity?.find(
      (a) =>
        a.$?.["android:name"] === ".MainActivity" ||
        a.$?.["android:name"]?.endsWith(".MainActivity"),
    );

    if (mainActivity) {
      if (!mainActivity["intent-filter"]) {
        mainActivity["intent-filter"] = [];
      }

      const alreadyHasPdfView = mainActivity["intent-filter"].some((filter) =>
        filter.data?.some((d) => d.$?.["android:mimeType"] === "application/pdf"),
      );

      if (!alreadyHasPdfView) {
        mainActivity["intent-filter"].push({
          action: [{ $: { "android:name": "android.intent.action.VIEW" } }],
          category: [
            { $: { "android:name": "android.intent.category.DEFAULT" } },
            { $: { "android:name": "android.intent.category.BROWSABLE" } },
          ],
          data: [
            { $: { "android:scheme": "content", "android:mimeType": "application/pdf" } },
            { $: { "android:scheme": "file", "android:mimeType": "application/pdf" } },
          ],
        });
      }
    }

    return config;
  });

  return config;
};
