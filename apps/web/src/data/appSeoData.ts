// appSeoData.ts — High-intent On-Page SEO metadata, FAQs, and semantic anchors for all 20 4All apps

export interface AppFaqItem {
  question: string;
  answer: string;
}

export interface AppSeoEntry {
  seoTitle: { es: string; en: string };
  seoDescription: { es: string; en: string };
  anchorText: { es: string; en: string };
  faqs: {
    es: AppFaqItem[];
    en: AppFaqItem[];
  };
}

export const APP_SEO_DATA: Record<string, AppSeoEntry> = {
  'pdf-4all': {
    seoTitle: {
      es: 'Convertir Fotos a PDF Gratis Sin Anuncios (Android) — PDF 4All',
      en: 'Free Photo to PDF App No Ads Offline (Android) — PDF 4All',
    },
    seoDescription: {
      es: 'App Android 100% offline para pasar fotos a PDF, unir, dividir, firmar y leer PDFs gratis, sin anuncios, sin marcas de agua y sin subir archivos a la nube.',
      en: '100% offline Android app to convert photos to PDF, merge, split, sign, and read PDFs for free—no ads, no watermarks, and zero cloud uploads.',
    },
    anchorText: {
      es: 'Convertir fotos a PDF gratis sin anuncios',
      en: 'Convert photos to PDF free no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Cómo convertir fotos a PDF gratis sin anuncios en Android?',
          answer: 'Abre PDF 4All, toca "Fotos a PDF", selecciona las imágenes desde tu galería o cámara, ordénalas y guarda el archivo. Todo ocurre localmente sin anuncios ni suscripciones.',
        },
        {
          question: '¿PDF 4All agrega marcas de agua o limita el número de páginas?',
          answer: 'No. Tus documentos se exportan completamente limpios, sin marcas de agua, sin límites diarios y sin pedir cuenta.',
        },
        {
          question: '¿Necesito internet para unir, firmar o leer archivos PDF?',
          answer: 'No. PDF 4All funciona 100% sin conexión y ni siquiera solicita permiso de internet, por lo que tus documentos privados nunca salen de tu teléfono.',
        },
      ],
      en: [
        {
          question: 'How do I convert photos to PDF for free without ads on Android?',
          answer: 'Open PDF 4All, tap "Photos to PDF", pick images from your gallery or camera, arrange their order, and save. Everything runs locally with zero ads or paywalls.',
        },
        {
          question: 'Does PDF 4All add watermarks or limit pages?',
          answer: 'No. Every PDF is exported completely clean, with zero watermarks, no daily caps, and no account required.',
        },
        {
          question: 'Does it work offline to merge, sign, or read PDFs?',
          answer: 'Yes. PDF 4All works 100% offline with zero internet permissions, so your private documents never leave your device.',
        },
      ],
    },
  },

  'reproductor-4all': {
    seoTitle: {
      es: 'Reproductor de Música MP3 Offline Sin Anuncios y Android Auto — Reproductor 4All',
      en: 'Offline MP3 Music Player No Ads & Android Auto — Music Player 4All',
    },
    seoDescription: {
      es: 'Reproductor de música local en C++ (Google Oboe) para Android gratis y sin anuncios: FLAC/MP3/WAV, ecualizador de 5 bandas, carpetas, letras .lrc y Android Auto.',
      en: 'Free, ad-free local music player powered by C++ (Google Oboe) for Android: FLAC/MP3/WAV, 5-band parametric EQ, folder browsing, .lrc lyrics, and Android Auto.',
    },
    anchorText: {
      es: 'Reproductor MP3 offline sin anuncios con Android Auto',
      en: 'Offline MP3 player no ads with Android Auto',
    },
    faqs: {
      es: [
        {
          question: '¿Reproductor 4All reproduce música sin internet y sin anuncios?',
          answer: 'Sí. Reproduce tus archivos locales (MP3, FLAC, WAV, OGG, M4A) 100% offline con cero anuncios, cero suscripciones y sin permiso de internet.',
        },
        {
          question: '¿Es compatible con Android Auto y navegación por carpetas?',
          answer: 'Sí. Incluye integración nativa con Android Auto (Cola, Carpetas, Artistas, Aleatorio, búsqueda por voz y carátulas reales) además de widget de pantalla de inicio.',
        },
        {
          question: '¿Tiene ecualizador y letras sincronizadas?',
          answer: 'Sí. Su motor nativo en C++ con Google Oboe ofrece ecualizador paramétrico de 5 bandas en tiempo real, visualizador nativo y soporte de letras .lrc.',
        },
      ],
      en: [
        {
          question: 'Does Music Player 4All play music offline with no ads?',
          answer: 'Yes. It plays your local audio files (MP3, FLAC, WAV, OGG, M4A) 100% offline with zero ads, no subscriptions, and zero network permissions.',
        },
        {
          question: 'Does it support Android Auto and folder browsing?',
          answer: 'Yes. It integrates natively with Android Auto (Queue, Folders, Artists, Shuffle, voice search, and embedded album art) plus a native home-screen widget.',
        },
        {
          question: 'Does it include an equalizer and synced lyrics?',
          answer: 'Yes. Its C++ Google Oboe audio engine includes a real-time 5-band parametric EQ, native visualizer, and .lrc synced lyrics.',
        },
      ],
    },
  },

  'qr-4all': {
    seoTitle: {
      es: 'Escáner y Generador QR Gratis Sin Anuncios (Wi-Fi, PNG) — QR 4All',
      en: 'Free QR Code Scanner & Generator No Ads Offline — QR 4All',
    },
    seoDescription: {
      es: 'Escanea y crea códigos QR gratis sin anuncios en Android: Wi-Fi con copia rápida de clave, WhatsApp, vCard, logos, colores y exportación PNG 100% offline.',
      en: 'Scan and create QR codes for free without ads on Android: smart Wi-Fi reader, WhatsApp, vCard, custom colors & logos, and PNG export 100% offline.',
    },
    anchorText: {
      es: 'Escáner y generador QR gratis sin anuncios',
      en: 'Free QR scanner and generator no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Puedo escanear códigos QR de Wi-Fi y copiar la contraseña fácilmente?',
          answer: 'Sí. QR 4All detecta automáticamente redes Wi-Fi, muestra el nombre y clave de forma clara, permite copiar la contraseña en un toque y abrir los ajustes Wi-Fi de Android.',
        },
        {
          question: '¿Puedo crear códigos QR personalizados y guardarlos como imagen PNG?',
          answer: 'Sí. Puedes elegir colores, degradados, marcos y logotipo central, y guardar o compartir el código QR en PNG sin marcas de agua ni anuncios.',
        },
        {
          question: '¿Funciona para leer códigos QR desde fotos de la galería sin internet?',
          answer: 'Sí. Usa un decodificador nativo ZXing 100% offline para escanear tanto con la cámara como desde imágenes guardadas en tu galería.',
        },
      ],
      en: [
        {
          question: 'Can I scan Wi-Fi QR codes and copy the password easily?',
          answer: 'Yes. QR 4All automatically parses Wi-Fi QR codes, displays the network and password clearly, lets you copy the password in one tap, and opens Android Wi-Fi settings.',
        },
        {
          question: 'Can I design custom QR codes and export them as PNG?',
          answer: 'Yes. Customize colors, frames, and a center logo, then save to gallery or share as PNG with zero watermarks or ads.',
        },
        {
          question: 'Can it scan QR codes from gallery photos offline?',
          answer: 'Yes. It uses an offline native ZXing decoder to read QR codes both live with the camera and from existing gallery images.',
        },
      ],
    },
  },

  'fotos-ligeras-4all': {
    seoTitle: {
      es: 'Comprimir Fotos Sin Perder Calidad Gratis Sin Anuncios — Fotos Ligeras 4All',
      en: 'Compress Photos Offline No Ads & Strip EXIF (Android) — Lite Photos 4All',
    },
    seoDescription: {
      es: 'Reduce el peso de tus fotos en Android hasta un 80% gratis, sin anuncios y 100% offline. Elimina metadatos GPS/EXIF automáticamente y guarda directo en tu galería.',
      en: 'Shrink Android photo file sizes up to 80% for free, offline, and ad-free. Automatically strips GPS/EXIF metadata and saves straight to your gallery.',
    },
    anchorText: {
      es: 'Comprimir fotos gratis sin anuncios ni GPS',
      en: 'Compress photos free offline no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Cómo comprimir fotos en Android sin subirlas a internet ni ver anuncios?',
          answer: 'Con Fotos Ligeras 4All seleccionas una o varias imágenes, eliges calidad o resolución y las comprimes directamente en el procesador de tu teléfono sin conexión ni anuncios.',
        },
        {
          question: '¿Elimina la ubicación GPS y los datos EXIF de mis fotos?',
          answer: 'Sí. Al comprimir se limpian automáticamente los metadatos EXIF y coordenadas GPS para proteger tu privacidad al compartir imágenes.',
        },
        {
          question: '¿Se borran mis fotos originales?',
          answer: 'No. Tus fotos originales permanecen intactas; las copias ligeras se guardan en tu galería.',
        },
      ],
      en: [
        {
          question: 'How can I compress photos on Android without uploading them or seeing ads?',
          answer: 'Pick one or multiple images in Lite Photos 4All, choose your quality/size preset, and compress them locally on your phone CPU with zero ads or internet.',
        },
        {
          question: 'Does it remove GPS location and EXIF metadata?',
          answer: 'Yes. Compression strips EXIF camera data and GPS coordinates automatically so you can share photos privately.',
        },
        {
          question: 'Are my original photos deleted?',
          answer: 'No. Your original photos remain untouched while compressed copies are saved cleanly to your gallery.',
        },
      ],
    },
  },

  'zip-4all': {
    seoTitle: {
      es: 'Abrir y Comprimir Archivos ZIP Gratis Sin Anuncios (Android) — ZIP 4All',
      en: 'Free ZIP Extractor & Compressor No Ads Offline (Android) — ZIP 4All',
    },
    seoDescription: {
      es: 'Descomprime y crea archivos ZIP con contraseña AES-256 en Android gratis, sin anuncios y 100% offline. Guarda directo en Descargas o Documentos.',
      en: 'Extract and create password-protected AES-256 ZIP archives on Android for free, offline, and with zero ads. Save directly to Downloads or Documents.',
    },
    anchorText: {
      es: 'Abrir y comprimir archivos ZIP gratis sin anuncios',
      en: 'Free ZIP extractor and compressor no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Puedo abrir archivos ZIP desde WhatsApp o el gestor de archivos?',
          answer: 'Sí. ZIP 4All se integra con el menú "Abrir con" de Android para inspeccionar y extraer archivos ZIP al instante y sin anuncios.',
        },
        {
          question: '¿Permite crear archivos ZIP protegidos con contraseña?',
          answer: 'Sí. Soporta compresión ZIP local con cifrado AES-256 para proteger documentos sensibles antes de compartirlos.',
        },
        {
          question: '¿Dónde se guardan los archivos extraídos?',
          answer: 'Puedes elegir cualquier carpeta visible de tu dispositivo (como Descargas o Documentos) mediante el selector seguro de Android.',
        },
      ],
      en: [
        {
          question: 'Can I open ZIP files directly from WhatsApp or my file manager?',
          answer: 'Yes. ZIP 4All registers in Android "Open With" so you can inspect and extract ZIP archives instantly with zero ads.',
        },
        {
          question: 'Can it create password-protected ZIP files?',
          answer: 'Yes. It supports local ZIP creation with AES-256 encryption to protect sensitive files before sharing.',
        },
        {
          question: 'Where are extracted files saved?',
          answer: 'You can save directly into visible folders such as Downloads or Documents using Android Storage Access Framework.',
        },
      ],
    },
  },

  'docs-4all': {
    seoTitle: {
      es: 'Visor Word, Excel y Documentos Offline Sin Anuncios — Docs 4All',
      en: 'Offline Word, Excel & Document Viewer No Ads (Android) — Docs 4All',
    },
    seoDescription: {
      es: 'Abre archivos DOCX, XLSX, CSV, TXT y Markdown en Android sin internet, gratis y sin anuncios. Zoom con pellizco y exportación local a PDF.',
      en: 'Open DOCX, XLSX, CSV, TXT, and Markdown files on Android offline, free, and ad-free. Supports pinch-to-zoom and local PDF export.',
    },
    anchorText: {
      es: 'Visor Word y Excel offline sin anuncios',
      en: 'Offline Word and Excel viewer no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Qué formatos de documentos abre Docs 4All sin internet?',
          answer: 'Abre documentos Word (.docx), hojas de cálculo Excel (.xlsx, .csv), texto plano (.txt) y Markdown (.md) completamente offline.',
        },
        {
          question: '¿Necesito cuenta de Microsoft o Google para leer documentos?',
          answer: 'No. Docs 4All no pide inicio de sesión, no tiene anuncios y no sube tus archivos a servidores externos.',
        },
        {
          question: '¿Puedo hacer zoom y exportar documentos a PDF?',
          answer: 'Sí. Incluye zoom táctil con dos dedos y conversión local a PDF para compartir o imprimir fácilmente.',
        },
      ],
      en: [
        {
          question: 'Which document formats does Docs 4All open offline?',
          answer: 'It opens Word (.docx), Excel spreadsheets (.xlsx, .csv), plain text (.txt), and Markdown (.md) completely offline.',
        },
        {
          question: 'Do I need a Microsoft or Google account?',
          answer: 'No. Docs 4All requires zero sign-in, displays zero ads, and never uploads your files to external servers.',
        },
        {
          question: 'Does it support zoom and PDF export?',
          answer: 'Yes. It supports smooth pinch-to-zoom and local export to PDF.',
        },
      ],
    },
  },

  'apuntes-4all': {
    seoTitle: {
      es: 'Bloc de Notas Offline Sin Anuncios con Contraseña — Apuntes 4All',
      en: 'Offline Notepad App No Ads with Encrypted Vault — Notes 4All',
    },
    seoDescription: {
      es: 'App de notas rápida para Android gratis y sin anuncios: carpetas privadas con biometría, Markdown, listas de tareas y widget nativo 100% offline.',
      en: 'Fast, free, ad-free Android notepad app: biometric private folders, Markdown preview, checklists, and native home-screen widget 100% offline.',
    },
    anchorText: {
      es: 'Bloc de notas offline sin anuncios con bóveda',
      en: 'Offline notepad app no ads with vault',
    },
    faqs: {
      es: [
        {
          question: '¿Puedo proteger notas privadas con huella o PIN?',
          answer: 'Sí. Apuntes 4All incluye una bóveda privada cifrada protegida con la biometría o PIN de tu dispositivo.',
        },
        {
          question: '¿Funciona sin internet y tiene widget en la pantalla de inicio?',
          answer: 'Sí. Todas tus notas viven localmente en tu teléfono, sin anuncios ni cuentas, y cuenta con widget nativo para crear notas en un toque.',
        },
        {
          question: '¿Puedo hacer copia de seguridad de mis notas?',
          answer: 'Sí. Puedes exportar e importar tus notas en archivos locales cuando cambies de teléfono.',
        },
      ],
      en: [
        {
          question: 'Can I lock private notes with fingerprint or PIN?',
          answer: 'Yes. Notes 4All includes an encrypted private vault protected by your device biometrics or PIN.',
        },
        {
          question: 'Does it work offline with a home-screen widget?',
          answer: 'Yes. All notes stay strictly on your device with zero ads or accounts, plus a native quick-note widget.',
        },
        {
          question: 'Can I back up my notes locally?',
          answer: 'Yes. You can export and restore local backups anytime without cloud lock-in.',
        },
      ],
    },
  },

  'seguridad-4all': {
    seoTitle: {
      es: 'Gestor de Contraseñas Offline Sin Internet Gratis — Seguridad 4All',
      en: 'Offline Password Manager Vault Free No Ads — Vault 4All',
    },
    seoDescription: {
      es: 'Guarda tus contraseñas cifradas en tu teléfono sin nube, sin anuncios y sin suscripciones. Cifrado hardware Android KeyStore, biometría y generador seguro.',
      en: 'Store passwords encrypted on your phone with zero cloud, zero ads, and no subscriptions. Hardware-backed Android KeyStore, biometrics, and password generator.',
    },
    anchorText: {
      es: 'Gestor de contraseñas offline sin nube ni anuncios',
      en: 'Offline password manager no cloud no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Es seguro guardar contraseñas en Seguridad 4All?',
          answer: 'Sí. Usa cifrado respaldado por hardware (Android KeyStore) y bloqueo biométrico, y la app ni siquiera tiene permiso de internet para evitar filtraciones en la nube.',
        },
        {
          question: '¿Incluye generador de contraseñas seguras?',
          answer: 'Sí. Puedes generar contraseñas aleatorias con longitud y símbolos personalizables sin conexión.',
        },
        {
          question: '¿Tiene algún costo o límite de contraseñas?',
          answer: 'Ninguno. Es 100% gratis, sin anuncios y sin límite de registros.',
        },
      ],
      en: [
        {
          question: 'Is Vault 4All safe for storing passwords?',
          answer: 'Yes. It uses hardware-backed encryption (Android KeyStore), biometric lock, and zero network permissions so your vault can never leak to the cloud.',
        },
        {
          question: 'Does it include a strong password generator?',
          answer: 'Yes. Generate customizable cryptographically strong passwords completely offline.',
        },
        {
          question: 'Are there any fees or entry limits?',
          answer: 'None. It is completely free, ad-free, and unlimited.',
        },
      ],
    },
  },

  'notas-voz-4all': {
    seoTitle: {
      es: 'Grabadora de Voz Gratis Sin Anuncios (Android) — Notas de Voz 4All',
      en: 'Free Voice Recorder App No Ads Offline (Android) — Voice Notes 4All',
    },
    seoDescription: {
      es: 'Graba notas de voz, clases y reuniones en alta calidad gratis y sin anuncios en Android. Control de velocidad, marcadores y widget de grabación rápida.',
      en: 'Record voice memos, lectures, and meetings in high quality for free without ads on Android. Playback speed control, bookmarks, and quick-record widget.',
    },
    anchorText: {
      es: 'Grabadora de voz gratis sin anuncios',
      en: 'Free voice recorder no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Tiene límite de tiempo de grabación o anuncios?',
          answer: 'No. Puedes grabar sin límites artificiales (solo el espacio libre de tu teléfono) y sin ningún anuncio.',
        },
        {
          question: '¿Puedo empezar a grabar desde la pantalla de inicio?',
          answer: 'Sí. Incluye un widget nativo de Android que inicia la grabación directa en un solo toque.',
        },
        {
          question: '¿Puedo cambiar la velocidad al escuchar mis grabaciones?',
          answer: 'Sí. Permite reproducir a 0.5x, 1x, 1.5x o 2x y compartir tus audios fácilmente.',
        },
      ],
      en: [
        {
          question: 'Is there any recording time limit or ads?',
          answer: 'No. Record as long as your device storage allows with zero ads or paywalls.',
        },
        {
          question: 'Can I start recording from my home screen?',
          answer: 'Yes. Includes a native Android widget to jump straight into recording with one tap.',
        },
        {
          question: 'Can I adjust playback speed?',
          answer: 'Yes. Listen back at 0.5x, 1x, 1.5x, or 2x speed and share audio files effortlessly.',
        },
      ],
    },
  },

  'lupa-4all': {
    seoTitle: {
      es: 'App Lupa con Linterna Gratis Sin Anuncios (Android) — Lupa 4All',
      en: 'Free Magnifier & Flashlight App No Ads (Android) — Magnifier 4All',
    },
    seoDescription: {
      es: 'Lupa digital de alto contraste con linterna, congelar imagen y filtros de lectura para letra pequeña. 100% gratis, sin anuncios y sin internet.',
      en: 'High-contrast digital magnifier with flashlight, freeze frame, and readability filters for fine print. 100% free, ad-free, and offline.',
    },
    anchorText: {
      es: 'Lupa con linterna gratis sin anuncios',
      en: 'Free magnifier with flashlight no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Sirve para leer letra pequeña de medicamentos o etiquetas con poca luz?',
          answer: 'Sí. Combina zoom digital suave, linterna integrada, botón para congelar la imagen y filtros de alto contraste (invertido, amarillo y monocromo).',
        },
        {
          question: '¿Muestra anuncios invasivos al abrir la cámara?',
          answer: 'Nunca. Lupa 4All abre al instante sin anuncios ni ventanas emergentes.',
        },
        {
          question: '¿Puedo guardar una foto ampliada en mi galería?',
          answer: 'Sí. Puedes congelar el encuadre y guardarlo directamente en tu galería sin conexión.',
        },
      ],
      en: [
        {
          question: 'Is it useful for reading tiny print in low light?',
          answer: 'Yes. It combines smooth digital zoom, built-in flashlight, freeze frame, and high-contrast reading filters.',
        },
        {
          question: 'Does it show popup ads when opening the camera?',
          answer: 'Never. Magnifier 4All opens immediately with zero ads or interruptions.',
        },
        {
          question: 'Can I save a zoomed photo to my gallery?',
          answer: 'Yes. Freeze the frame and save it straight to your gallery offline.',
        },
      ],
    },
  },

  'enfoque-4all': {
    seoTitle: {
      es: 'Temporizador Pomodoro Gratis Sin Anuncios Offline — Enfoque 4All',
      en: 'Free Pomodoro Focus Timer No Ads Offline — Focus 4All',
    },
    seoDescription: {
      es: 'App Pomodoro minimalista para estudiar y trabajar sin distracciones ni anuncios. Sonidos ambientales offline (lluvia, ruido blanco), estadísticas y widget.',
      en: 'Minimalist Pomodoro timer for distraction-free studying and deep work—no ads. Offline ambient sounds (rain, white noise), stats, and native widget.',
    },
    anchorText: {
      es: 'Temporizador Pomodoro gratis sin anuncios',
      en: 'Free Pomodoro focus timer no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Los sonidos ambientales funcionan sin internet?',
          answer: 'Sí. Los sonidos de concentración están incluidos dentro de la app y funcionan 100% offline sin gastar datos.',
        },
        {
          question: '¿Puedo personalizar los minutos de enfoque y descanso?',
          answer: 'Sí. Puedes ajustar libremente la duración de tus bloques Pomodoro y descansos cortos o largos.',
        },
        {
          question: '¿Tiene anuncios o requiere suscripción premium?',
          answer: 'No. Todas las funciones, sonidos y widgets son 100% gratis y sin anuncios.',
        },
      ],
      en: [
        {
          question: 'Do ambient focus sounds work offline?',
          answer: 'Yes. Built-in focus audio works 100% offline with zero data usage.',
        },
        {
          question: 'Can I customize focus and break durations?',
          answer: 'Yes. Adjust Pomodoro session lengths and short/long breaks freely.',
        },
        {
          question: 'Are any features locked behind a paywall?',
          answer: 'No. Every feature, sound, and widget is completely free and ad-free.',
        },
      ],
    },
  },

  'cuentas-4all': {
    seoTitle: {
      es: 'Calculadora, Propinas y Divisor de Cuentas Gratis Sin Anuncios — Cuentas 4All',
      en: 'Free Scientific & Tip Calculator App No Ads — Calc 4All',
    },
    seoDescription: {
      es: 'Calculadora rápida sin anuncios para Android: modo científico, dividir cuentas y propinas entre amigos, descuentos, porcentajes e historial offline.',
      en: 'Fast, ad-free Android calculator: scientific mode, bill & tip splitter, discount calculator, percentages, and local calculation history.',
    },
    anchorText: {
      es: 'Calculadora, propinas y divisor de cuentas sin anuncios',
      en: 'Free scientific and tip calculator no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Qué calculadoras incluye Cuentas 4All?',
          answer: 'Incluye calculadora rápida, divisor de cuentas y propinas, calculadora de descuentos e impuestos e historial reutilizable.',
        },
        {
          question: '¿Tiene anuncios mientras haces cuentas?',
          answer: 'Cero anuncios y cero rastreo. Abre al instante y funciona completamente sin internet.',
        },
        {
          question: '¿Cuenta con widget de acceso rápido?',
          answer: 'Sí. Incluye widget nativo para abrir tus cálculos frecuentes desde la pantalla de inicio.',
        },
      ],
      en: [
        {
          question: 'What calculators are included in Calc 4All?',
          answer: 'Standard & scientific calculator, restaurant bill/tip splitter, discount & tax calculator, and reusable local history.',
        },
        {
          question: 'Does it display ads while calculating?',
          answer: 'Zero ads and zero tracking. Launches instantly and works 100% offline.',
        },
        {
          question: 'Does it include a home-screen widget?',
          answer: 'Yes. Includes a native quick-access widget for Android.',
        },
      ],
    },
  },

  'medidas-4all': {
    seoTitle: {
      es: 'Conversor de Unidades Offline Sin Anuncios (Android) — Medidas 4All',
      en: 'Offline Unit Converter App Free No Ads (Android) — Units 4All',
    },
    seoDescription: {
      es: 'Convierte longitud, peso, temperatura, volumen, área, velocidad y datos al instante en Android. Gratis, sin anuncios, sin internet y con favoritos.',
      en: 'Instantly convert length, weight, temperature, volume, area, speed, and data on Android. Free, ad-free, 100% offline with favorites.',
    },
    anchorText: {
      es: 'Conversor de unidades offline sin anuncios',
      en: 'Offline unit converter no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Cuántas categorías de unidades puedo convertir sin internet?',
          answer: 'Longitud, masa/peso, temperatura, área, volumen, velocidad, tiempo, datos digitales y más, todo en tiempo real sin conexión.',
        },
        {
          question: '¿Puedo guardar mis conversiones frecuentes?',
          answer: 'Sí. Permite marcar conversiones favoritas e invertir unidades en un toque.',
        },
        {
          question: '¿Es gratis y sin publicidad?',
          answer: 'Sí. 100% gratis, sin anuncios y sin permisos innecesarios.',
        },
      ],
      en: [
        {
          question: 'Which unit categories work offline?',
          answer: 'Length, weight/mass, temperature, area, volume, speed, time, digital storage, and more—all computed instantly offline.',
        },
        {
          question: 'Can I pin frequent conversions?',
          answer: 'Yes. Save favorite conversions and swap source/target units in one tap.',
        },
        {
          question: 'Is it completely free and ad-free?',
          answer: 'Yes. 100% free, zero ads, and zero network permissions.',
        },
      ],
    },
  },

  'azar-4all': {
    seoTitle: {
      es: 'Ruleta, Sorteos y Dados Gratis Sin Anuncios Offline — Azar 4All',
      en: 'Free Random Wheel, Raffle & Dice App No Ads — Random 4All',
    },
    seoDescription: {
      es: 'App de sorteos y decisiones aleatorias sin anuncios: ruleta personalizable, dados RPG, moneda, números aleatorios y creador de equipos 100% offline.',
      en: 'Ad-free randomizer app for Android: custom decision wheel, RPG dice roller, coin flip, random numbers, and team generator 100% offline.',
    },
    anchorText: {
      es: 'Ruleta y sorteos gratis sin anuncios',
      en: 'Free random wheel and dice app no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Puedo hacer sorteos y dividir grupos/equipos sin internet?',
          answer: 'Sí. Incluye ruleta personalizable, generador aleatorio de equipos, dados (d4 a d20), lanzamiento de moneda y rango numérico 100% offline.',
        },
        {
          question: '¿Tiene anuncios entre cada giro de la ruleta?',
          answer: 'Nunca. Cero anuncios, cero interrupciones y cero compras ocultas.',
        },
        {
          question: '¿Se guardan mis listas personalizadas?',
          answer: 'Sí. Tus ruletas y listas se guardan localmente en tu teléfono para reutilizarlas cuando quieras.',
        },
      ],
      en: [
        {
          question: 'Can I run raffles and split teams offline?',
          answer: 'Yes. Features a customizable decision wheel, random team splitter, RPG dice (d4–d20), coin toss, and number generator 100% offline.',
        },
        {
          question: 'Are there ads between wheel spins?',
          answer: 'Never. Zero ads, zero interruptions, and zero paywalls.',
        },
        {
          question: 'Are my custom lists saved?',
          answer: 'Yes. All custom wheels and lists are saved locally on your device.',
        },
      ],
    },
  },

  'festivos-4all': {
    seoTitle: {
      es: 'Calendario de Festivos Offline Sin Anuncios (Android) — Festivos 4All',
      en: 'Offline Public Holidays Calendar App No Ads — Holidays 4All',
    },
    seoDescription: {
      es: 'Consulta los días festivos y puentes de múltiples países con cuenta regresiva y widget nativo. 100% offline, gratis y sin anuncios.',
      en: 'Check public holidays and long weekends across multiple countries with countdowns and a native home-screen widget. 100% offline, free, and ad-free.',
    },
    anchorText: {
      es: 'Calendario de festivos offline sin anuncios',
      en: 'Offline public holidays calendar no ads',
    },
    faqs: {
      es: [
        {
          question: '¿Funciona el calendario de festivos sin conexión a internet?',
          answer: 'Sí. Todos los festivos y cálculos de fechas móviles (como Semana Santa y puentes) se calculan localmente en tu teléfono.',
        },
        {
          question: '¿Tiene widget para ver cuántos días faltan para el próximo festivo?',
          answer: 'Sí. Incluye un widget nativo de pantalla de inicio con la cuenta regresiva al próximo día festivo.',
        },
        {
          question: '¿Puedo cambiar de país dentro de la app?',
          answer: 'Sí. Soporta calendarios de múltiples países y te permite añadir tus propios eventos locales.',
        },
      ],
      en: [
        {
          question: 'Does the holiday calendar work completely offline?',
          answer: 'Yes. All fixed and movable public holidays are computed locally on your phone with zero internet required.',
        },
        {
          question: 'Is there a widget showing days left until the next holiday?',
          answer: 'Yes. Includes a native Android home-screen countdown widget.',
        },
        {
          question: 'Can I switch countries inside the app?',
          answer: 'Yes. Supports multiple country holiday calendars plus custom personal events.',
        },
      ],
    },
  },

  'cv-4all': {
    seoTitle: {
      es: 'Crear Currículum ATS Gratis Sin Marcas de Agua (Android) — CV 4All',
      en: 'Free ATS Resume Builder No Watermark Offline (Android) — Resume 4All',
    },
    seoDescription: {
      es: 'App Android 100% offline para crear hojas de vida formato ATS (Harvard/Tech), carta de presentación y unir diplomas en un solo PDF gratis y sin marcas de agua.',
      en: '100% offline Android app to build ATS-friendly resumes (Harvard/Tech), write cover letters, and merge certificates into one clean PDF—free, no ads, no watermarks.',
    },
    anchorText: {
      es: 'Crear currículum ATS gratis sin marcas de agua',
      en: 'Free ATS resume builder no watermark offline',
    },
    faqs: {
      es: [
        {
          question: '¿Las plantillas de CV 4All pasan los filtros automáticos ATS?',
          answer: 'Sí. Incluye 3 plantillas verificadas de una sola columna (Harvard, Tech y Executive) más un verificador de texto plano y comparador de palabras clave offline.',
        },
        {
          question: '¿Puedo unir mi hoja de vida con diplomas y certificados en un solo PDF?',
          answer: 'Sí. Puedes compartir cualquier PDF de soporte desde WhatsApp o Archivos a CV 4All, ordenarlos y fusionarlos con tu currículum en un único PDF limpio.',
        },
        {
          question: '¿Agrega marcas de agua o pide suscripción para descargar el PDF?',
          answer: 'Nunca. Todos los PDF se exportan gratis, sin marcas de agua, sin anuncios y sin subir tus datos a la nube.',
        },
      ],
      en: [
        {
          question: 'Are Resume 4All templates truly ATS-friendly?',
          answer: 'Yes. Includes 3 single-column ATS-verified templates (Harvard, Tech, Executive) plus an offline plain-text inspector and job-description keyword matcher.',
        },
        {
          question: 'Can I merge my resume with diplomas and certificates into one PDF?',
          answer: 'Yes. Share any PDF certificate directly into Resume 4All, reorder your supports, and merge them with your CV into a single clean PDF.',
        },
        {
          question: 'Does it add watermarks or require a subscription to export PDF?',
          answer: 'Never. Every resume and merged packet exports 100% free with zero watermarks, zero ads, and zero cloud uploads.',
        },
      ],
    },
  },

  'recetario-4all': {
    seoTitle: {
      es: 'App de Recetario Familiar Offline con Fotos, Voz y PDF — Recetario 4All',
      en: 'Offline Family Cookbook App with Voice Notes & Smart PDF — Recipes 4All',
    },
    seoDescription: {
      es: 'Guarda tus recetas de cocina offline con hasta 6 fotos, notas de voz, escalador de porciones, modo cocina y libros PDF inteligentes gratis y sin anuncios.',
      en: 'Save family recipes offline with up to 6 photos, voice notes, smart portion scaler, keep-awake cooking mode, and shareable PDF cookbooks—free and ad-free.',
    },
    anchorText: {
      es: 'Recetario familiar offline con libros PDF y voz',
      en: 'Offline family cookbook app with PDF and voice notes',
    },
    faqs: {
      es: [
        {
          question: '¿Puedo guardar notas de voz dentro de una receta?',
          answer: 'Sí. Puedes grabar un audio M4A offline en cada receta (ideal para conservar consejos de familia) y compartirlo junto con el PDF.',
        },
        {
          question: '¿Cómo funciona el escalador de porciones?',
          answer: 'Cambias el número de porciones y la app recalcula automáticamente las cantidades usando fracciones culinarias reales (¼, ½, ¾, ⅓, ⅔).',
        },
        {
          question: '¿Puedo compartir un libro de recetas PDF y que otra persona lo importe?',
          answer: 'Sí. Los PDF generados incrustan los datos de la receta de forma invisible para reimportarlos en Recetario 4All con un solo toque.',
        },
      ],
      en: [
        {
          question: 'Can I attach a voice note to a recipe?',
          answer: 'Yes. Record an offline M4A voice memo inside any recipe and share it right alongside the recipe PDF.',
        },
        {
          question: 'How does the portion scaler work?',
          answer: 'Adjust the serving count and all ingredient quantities scale automatically with real culinary fractions (¼, ½, ¾, ⅓, ⅔).',
        },
        {
          question: 'Can someone else import a PDF cookbook I share?',
          answer: 'Yes. Generated PDFs embed invisible recipe data so recipients can re-import the full recipe in 1 tap.',
        },
      ],
    },
  },

  'ciclo-4all': {
    seoTitle: {
      es: 'Calendario Menstrual 100% Privado y Offline Sin Nube — Ciclo 4All',
      en: '100% Private Offline Period Tracker No Cloud No Account — Cycle 4All',
    },
    seoDescription: {
      es: 'App de seguimiento menstrual privada y discreta para Android: sin cuenta, ciclos irregulares, manchado separado, informe ginecológico PDF, cifrado AES-256 y widget 2×2.',
      en: 'Private, discreet offline period tracker for Android: zero account, irregular cycle median math, separate spotting, gynecologist PDF report, AES-256 backup, and 2×2 widget.',
    },
    anchorText: {
      es: 'Calendario menstrual privado 100% offline sin nube',
      en: 'Private offline period tracker with zero cloud',
    },
    faqs: {
      es: [
        {
          question: '¿Ciclo 4All sube mis datos de salud menstrual a algún servidor?',
          answer: 'Jamás. La app tiene el permiso de internet bloqueado a nivel de Android. Todo vive en tu teléfono con bloqueo biométrico, FLAG_SECURE y respaldo cifrado AES-256-GCM.',
        },
        {
          question: '¿Sirve si tengo ciclos irregulares o manchado intermenstrual?',
          answer: 'Sí. El manchado se registra aparte sin reiniciar el ciclo, las estimaciones usan mediana y rango real mín–máx, y puedes excluir ciclos atípicos.',
        },
        {
          question: '¿El recordatorio y el widget son discretos?',
          answer: 'Sí. Tanto el recordatorio local opcional como el widget 2×2 usan texto e indicadores neutros sin palabras explícitas.',
        },
      ],
      en: [
        {
          question: 'Does Cycle 4All ever upload my menstrual health data?',
          answer: 'Never. Internet permission is blocked at the Android manifest level. Everything stays locally on your phone with biometric lock, FLAG_SECURE, and AES-256-GCM backups.',
        },
        {
          question: 'Does it work well for irregular cycles and spotting?',
          answer: 'Yes. Spotting is tracked separately without resetting your cycle, estimates use true median and min–max range, and you can exclude atypical cycles.',
        },
        {
          question: 'Are the reminder and widget discreet?',
          answer: 'Yes. Both the optional local reminder and the 2×2 home widget use completely neutral labels with zero explicit wording.',
        },
      ],
    },
  },

  'medicinas-4all': {
    seoTitle: {
      es: 'Recordatorio de Medicamentos Familiar y Adulto Mayor Offline — Medicinas 4All',
      en: 'Offline Family Medication Reminder & Senior Mode App — Meds 4All',
    },
    seoDescription: {
      es: 'App gratis y sin anuncios para controlar pastillas de varios pacientes, Modo Adulto Mayor, citas médicas, archivo de recetas PDF y widget 4×2 con botón Tomada.',
      en: 'Free, ad-free offline app to manage medications for multiple family members with Senior Mode, appointments, medical PDF vault, and interactive 4×2 home widget.',
    },
    anchorText: {
      es: 'Recordatorio de medicamentos familiar offline con Modo Mayor',
      en: 'Offline family medication reminder with Senior Mode',
    },
    faqs: {
      es: [
        {
          question: '¿Puedo llevar los medicamentos de varios familiares (papá, mamá, hijos)?',
          answer: 'Sí. Soporta perfiles ilimitados con hoja clínica opcional (RH, EPS, alergias, contacto de emergencia) y tarjeta médica de emergencia en PDF.',
        },
        {
          question: '¿Cómo funciona el programador rápido "Comienza ya"?',
          answer: 'Indicas por ejemplo 30 pastillas cada 4 horas y la app calcula automáticamente todos los horarios, alarmas locales y el descuento de inventario.',
        },
        {
          question: '¿Puedo guardar recetas médicas y resultados de exámenes en PDF?',
          answer: 'Sí. Comparte cualquier PDF desde WhatsApp o tu EPS a Medicinas 4All para archivarlo por paciente de forma segura y offline.',
        },
      ],
      en: [
        {
          question: 'Can I track medications for multiple family members?',
          answer: 'Yes. Supports unlimited patient profiles with optional clinical details (blood type, insurance, allergies, emergency contact) and an Emergency Card PDF.',
        },
        {
          question: 'How does the "Start Now" quick scheduler work?',
          answer: 'Enter e.g. 30 pills every 4 hours and the app automatically builds every dose time, local alarm, and pill inventory countdown.',
        },
        {
          question: 'Can I store medical prescriptions and lab exam PDFs?',
          answer: 'Yes. Share any PDF directly into Meds 4All from WhatsApp or Files and assign it to the right patient in 1 tap.',
        },
      ],
    },
  },

  'estudio-4all': {
    seoTitle: {
      es: 'Editor de Fotos Offline Sin Anuncios ni Marcas de Agua (GPU) — Estudio 4All',
      en: 'Offline GPU Photo Editor No Ads No Watermarks (Android) — Photo Studio 4All',
    },
    seoDescription: {
      es: 'Editor de fotos para Android 100% offline con motor GPU OpenGL ES 2.0: 80 filtros originales, retoque natural, 12 ajustes Pro, stickers SVG y exportación limpia.',
      en: '100% offline Android photo editor powered by OpenGL ES 2.0 GPU shaders: 80 original filters, natural beauty retouch, 12 Pro sliders, SVG stickers, and watermark-free export.',
    },
    anchorText: {
      es: 'Editor de fotos offline GPU sin anuncios ni marcas de agua',
      en: 'Offline GPU photo editor no ads no watermarks',
    },
    faqs: {
      es: [
        {
          question: '¿Estudio 4All agrega marcas de agua o limita los filtros con suscripción?',
          answer: 'No. Los 80 filtros originales, 8 packs de stickers SVG, retoque natural y exportación hasta 4096 px son 100% gratis y sin marcas de agua.',
        },
        {
          question: '¿Funciona fluido en celulares Android de gama baja o media?',
          answer: 'Sí. Usa un motor nativo OpenGL ES 2.0 en Kotlin/GLSL con vista previa ligera y separación de frecuencias en 9 taps optimizada para GPUs Mali y Adreno.',
        },
        {
          question: '¿Mis fotos se suben a la nube para aplicar filtros o retoque?',
          answer: 'Nunca. Todo se procesa localmente en la GPU de tu dispositivo sin permiso de internet.',
        },
      ],
      en: [
        {
          question: 'Does Photo Studio 4All add watermarks or lock filters behind subscriptions?',
          answer: 'No. All 80 original filters, 8 SVG sticker packs, natural retouch, and full-res exports up to 4096 px are 100% free with zero watermarks.',
        },
        {
          question: 'Does it run smoothly on budget and mid-range Android phones?',
          answer: 'Yes. Powered by a native Kotlin/OpenGL ES 2.0 single-pass shader with 9-tap frequency separation tuned for Mali and Adreno GPUs.',
        },
        {
          question: 'Are my photos uploaded to any cloud server for editing?',
          answer: 'Never. Everything runs 100% locally on your phone’s GPU with internet permission blocked.',
        },
      ],
    },
  },
};

