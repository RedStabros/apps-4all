# PDF 4All — Roadmap v1.2.0 (Top 5 Herramientas Estilo iLovePDF, 100% Offline)

> **Estado actual:** `v1.1.0` (`versionCode: 6`) publicada con visor de PDFs cifrados (modal centrado + candado ámbar en historial), herramienta **Quitar Contraseña** (Apache PDFBox `2.0.27.0`), guardado directo por streaming a `Downloads/PDF 4All` (`MediaStore.Downloads`) y soporte `content://` de Chrome.
> **Ventaja arquitectónica:** Todas las herramientas de este roadmap reutilizan las librerías **ya integradas** en `PDF 4All` (**Apache PDFBox `2.0.27.0` Apache 2.0**, **`pdf-lib` MIT** y **`PdfRenderer` nativo Android**) → **0 KB de dependencias GPL/AGPL y 0 permiso `INTERNET`**.

---

## Top 5 Prioritario para `v1.2.0`

### 1. Proteger PDF (Poner Contraseña AES-256)
- **Objetivo:** Contraparte natural de *Quitar Contraseña* para proteger cédulas, contratos o extractos antes de enviarlos por WhatsApp o correo.
- **Implementación nativa (`PdfRendererModule.kt`):** `StandardProtectionPolicy(ownerPwd, userPwd, AccessPermission())` con `encryptionKeyLength = 256` en Apache PDFBox (`doc.protect(spp)`).
- **UI:** Tarjeta *"Proteger PDF"* + modal centrado con contraseña + confirmación de contraseña + ojo ver/ocultar.

### 2. Imágenes (JPG / PNG) a PDF
- **Objetivo:** Convertir múltiples fotos de galería (cédula ambos lados, recibos, facturas) en un único PDF ordenado.
- **Implementación (`MainScreen.tsx`):** `ImagePicker` con selección múltiple (`allowsMultipleSelection: true`), vista previa de orden (`←/→`, eliminar) y generación con `pdf-lib` (`embedJpg` / `embedPng`) ajustando a tamaño carta/A4 o tamaño natural.

### 3. PDF a Imágenes (JPG / PNG)
- **Objetivo:** Exportar todas las páginas (o un rango seleccionado) de un PDF como imágenes nítidas en Galería para compartir en WhatsApp o redes.
- **Implementación nativa (`PdfRendererModule.kt`):** Reutilizar `PdfRenderer` nativo en alta resolución (`scale = 2.0f`) y guardar cada página en `Pictures/PDF 4All` vía `MediaStore.Images.Media.EXTERNAL_CONTENT_URI` (`IS_PENDING` 1 → 0, 0 permisos extra en Android 10–16).

### 4. Firmar PDF (Firma Dibujada a Mano)
- **Objetivo:** Firmar contratos, autorizaciones y cuentas de cobro directamente desde el teléfono sin imprimir.
- **Implementación:**
  - Modal de lienzo táctil (`PanResponder` + `react-native-svg` / `Canvas`) con trazo negro o azul marino y opción de guardar la firma localmente en AsyncStorage para reutilizarla.
  - Selección de página + posicionamiento/escala sobre la vista previa (reutilizando `DraggableOverlay`) y estampado vectorial/PNG con `pdf-lib` (`page.drawImage(...)`).

### 5. Numerar Páginas (`1 / N`)
- **Objetivo:** Agregar numeración limpia a trabajos, tesis, informes o contratos.
- **Implementación (`MainScreen.tsx` + `pdf-lib`):** Selector de posición (inferior derecha / centro / izquierda) y formato (`1`, `1 / N`, `Página 1 de N`) usando `StandardFonts.Helvetica`.

---

## Extras opcionales de bajo esfuerzo (0 KB extra)
- **Extraer texto (PDF a TXT / Markdown):** `PDFTextStripper().getText(doc)` de Apache PDFBox para copiar texto o exportar `.txt`/`.md`.
- **Compresión avanzada por nivel (Baja / Media / Alta):** recomprimir imágenes embebidas dentro del PDF con `PDFBox` (mayor reducción de peso que `useObjectStreams`).
- **Censurar / Tachar datos sensibles (*Redact PDF*):** tapar datos en negro y aplanar la página para que el texto debajo sea irrecuperable.

---

## Descartado por filosofía 4All / Licencias
- Word/Excel/PowerPoint ↔ PDF (requiere LibreOffice/servidores o binarios GPL `+80–120 MB`).
- HTML (URL) a PDF / Resúmenes o traducciones con IA (requieren permiso `INTERNET` y APIs externas).
- OCR pesado multiidioma (infla APK `+20–40 MB`).

