// appsData.ts — Fuente de verdad para las 22 aplicaciones del ecosistema 4All en la web (100% Offline)
export interface AppFeature {
  title: string;
  description: string;
  icon: string;
}

export interface AppManualStep {
  step: number;
  title: string;
  description: string;
}

export interface AppPermission {
  name: string;
  usage: string;
}

export interface AppTechnicalSpec {
  label: string;
  value: string;
}

export interface AppData {
  slug: string;
  name: string;
  category: 'productivity' | 'utilities' | 'time-math';
  iconUrl: string;
  apkUrl: string;
  hasAccountOption: boolean;
  tagline: {
    es: string;
    en: string;
  };
  summary: {
    es: string;
    en: string;
  };
  accountBadge: {
    es: string;
    en: string;
  };
  accountExplanation: {
    es: string;
    en: string;
  };
  features: {
    es: AppFeature[];
    en: AppFeature[];
  };
  manualSteps: {
    es: AppManualStep[];
    en: AppManualStep[];
  };
  permissions: {
    es: AppPermission[];
    en: AppPermission[];
  };
  technicalSpecs: AppTechnicalSpec[];
}

export const LOCALIZED_APP_NAMES: Record<string, Record<string, string>> = {
  'apuntes-4all':      { es: 'Apuntes 4All',       en: 'Notes 4All',        pt: 'Notas 4All',        fr: 'Notes 4All',       de: 'Notizen 4All',     it: 'Note 4All' },
  'seguridad-4all':    { es: 'Seguridad 4All',     en: 'Vault 4All',        pt: 'Cofre 4All',        fr: 'Coffre 4All',      de: 'Tresor 4All',      it: 'Vault 4All' },
  'pdf-4all':          { es: 'PDF 4All',           en: 'PDF 4All',          pt: 'PDF 4All',          fr: 'PDF 4All',         de: 'PDF 4All',         it: 'PDF 4All' },
  'docs-4all':         { es: 'Docs 4All',          en: 'Docs 4All',         pt: 'Docs 4All',         fr: 'Docs 4All',        de: 'Docs 4All',        it: 'Docs 4All' },
  'notas-voz-4all':    { es: 'Notas de Voz 4All',  en: 'Voice Notes 4All',  pt: 'Notas de Voz 4All', fr: 'Notes Vocales 4All', de: 'Sprachnotizen 4All', it: 'Note Vocali 4All' },
  'qr-4all':           { es: 'QR 4All',            en: 'QR 4All',           pt: 'QR 4All',           fr: 'QR 4All',          de: 'QR 4All',          it: 'QR 4All' },
  'zip-4all':          { es: 'ZIP 4All',           en: 'ZIP 4All',          pt: 'ZIP 4All',          fr: 'ZIP 4All',         de: 'ZIP 4All',         it: 'ZIP 4All' },
  'fotos-ligeras-4all':{ es: 'Fotos Ligeras 4All', en: 'Lite Photos 4All',  pt: 'Fotos Leves 4All',  fr: 'Photos Lite 4All', de: 'Fotos Lite 4All',  it: 'Foto Lite 4All' },
  'lupa-4all':         { es: 'Lupa 4All',          en: 'Magnifier 4All',    pt: 'Lupa 4All',         fr: 'Loupe 4All',       de: 'Lupe 4All',        it: 'Lente 4All' },
  'reproductor-4all':  { es: 'Reproductor 4All',   en: 'Music Player 4All', pt: 'Player 4All',       fr: 'Lecteur 4All',     de: 'Musikplayer 4All', it: 'Lettore 4All' },
  'enfoque-4all':      { es: 'Enfoque 4All',       en: 'Focus 4All',        pt: 'Foco 4All',         fr: 'Focus 4All',       de: 'Fokus 4All',       it: 'Focus 4All' },
  'cuentas-4all':      { es: 'Cuentas 4All',       en: 'Calc 4All',         pt: 'Contas 4All',       fr: 'Calculs 4All',     de: 'Rechner 4All',     it: 'Calcoli 4All' },
  'medidas-4all':      { es: 'Medidas 4All',       en: 'Units 4All',        pt: 'Medidas 4All',      fr: 'Unités 4All',      de: 'Einheiten 4All',   it: 'Unità 4All' },
  'azar-4all':         { es: 'Azar 4All',          en: 'Random 4All',       pt: 'Sorteio 4All',      fr: 'Hasard 4All',      de: 'Zufall 4All',      it: 'Casuale 4All' },
  'festivos-4all':     { es: 'Festivos 4All',      en: 'Holidays 4All',     pt: 'Feriados 4All',     fr: 'Jours Fériés 4All',de: 'Feiertage 4All',   it: 'Festività 4All' },
  'cv-4all':           { es: 'CV 4All',            en: 'Resume 4All',       pt: 'Currículo 4All',    fr: 'CV 4All',          de: 'Lebenslauf 4All',  it: 'CV 4All' },
  'recetario-4all':    { es: 'Recetario 4All',     en: 'Recipes 4All',      pt: 'Receitas 4All',     fr: 'Recettes 4All',    de: 'Rezepte 4All',     it: 'Ricette 4All' },
  'ciclo-4all':        { es: 'Ciclo 4All',         en: 'Cycle 4All',        pt: 'Ciclo 4All',        fr: 'Cycle 4All',       de: 'Zyklus 4All',      it: 'Ciclo 4All' },
  'medicinas-4all':    { es: 'Medicinas 4All',     en: 'Meds 4All',         pt: 'Remédios 4All',     fr: 'Médicaments 4All', de: 'Medizin 4All',     it: 'Medicine 4All' },
  'estudio-4all':      { es: 'Estudio 4All',       en: 'Photo Studio 4All', pt: 'Estúdio 4All',      fr: 'Studio Photo 4All',de: 'Fotostudio 4All',  it: 'Studio Foto 4All' },
  'videos-ligeros-4all':{ es: 'Videos Ligeros 4All', en: 'Lite Videos 4All', pt: 'Vídeos Leves 4All', fr: 'Vidéos Lite 4All', de: 'Videos Lite 4All', it: 'Video Lite 4All' },
  'video-4all':        { es: 'Video 4All',          en: 'Video 4All',       pt: 'Vídeo 4All',        fr: 'Vidéo 4All',       de: 'Video 4All',       it: 'Video 4All' },
};

export function getLocalizedAppName(app: Pick<AppData, 'slug' | 'name'>, lang: string): string {
  const map = LOCALIZED_APP_NAMES[app.slug];
  if (!map) return app.name;
  return map[lang] ?? map.en ?? app.name;
}

export const APPS_DATA: AppData[] = [
  // ─────────────────────────────────────────────
  // PRODUCTIVIDAD (Acento Azul)
  // ─────────────────────────────────────────────
  {
    slug: 'apuntes-4all',
    name: 'Apuntes 4All',
    category: 'productivity',
    iconUrl: '/icons/apuntes-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/apuntes-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Bloc de notas ultrarrápido con bóveda privada cifrada, Markdown y listas interactivas.',
      en: 'Fast, local notepad with encrypted private vault, Markdown preview, and interactive checklists.',
    },
    summary: {
      es: 'Captura notas con vista Markdown, adjunta fotos locales, crea listas de tareas y protege notas confidenciales con cifrado 256-bit y biometría, 100% offline.',
      en: 'Capture Markdown notes, attach local photos, create checklists, and lock confidential notes with 256-bit encryption and biometrics, 100% offline.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'La aplicación opera al 100% de manera local y sin conexión. Tus notas, fotos adjuntas y carpetas privadas nunca salen de tu teléfono y puedes exportar o importar respaldos JSON cuando quieras.',
      en: 'The app runs 100% locally and offline. Your notes, attached photos, and private folders never leave your phone, and you can export or import JSON backups anytime.',
    },
    features: {
      es: [
        { title: 'Bóveda Privada Cifrada (256-bit)', description: 'Protege notas confidenciales con cifrado local y desbloqueo por huella dactilar o reconocimiento facial.', icon: '🔒' },
        { title: 'Vista Previa Markdown e Imágenes', description: 'Escribe con encabezados, negritas y listas, y adjunta fotografías guardadas en tu dispositivo.', icon: '📝' },
        { title: 'Listas de Chequeo Interactivas', description: 'Crea tareas con casillas marcables, tachado dinámico y contador de progreso.', icon: '✅' },
        { title: 'Búsqueda Global y Notas Fijadas', description: 'Encuentra cualquier nota en milisegundos y fija tus apuntes prioritarios arriba.', icon: '🔍' },
        { title: 'Respaldo y Restauración JSON', description: 'Exporta e importa copias de seguridad portátiles sin depender de servidores externos.', icon: '📦' },
      ],
      en: [
        { title: 'Encrypted Private Vault (256-bit)', description: 'Protect confidential notes with local encryption and fingerprint or face unlock.', icon: '🔒' },
        { title: 'Markdown Preview & Local Photos', description: 'Format headings, bold text, and lists, and attach images stored locally on your device.', icon: '📝' },
        { title: 'Interactive Checklists', description: 'Create tasks with checkboxes, dynamic strikethrough, and progress counter.', icon: '✅' },
        { title: 'Global Search & Pinned Notes', description: 'Find any note in milliseconds and pin priority notes at the top.', icon: '🔍' },
        { title: 'JSON Backup & Restore', description: 'Export and import portable backups with zero external servers.', icon: '📦' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Crear una Nota o Lista', description: 'Toca el botón "+" en la pantalla principal. Alterna entre editor, vista Markdown, fotos adjuntas o lista de tareas.' },
        { step: 2, title: 'Proteger en Bóveda Privada', description: 'Marca cualquier nota como privada para cifrarla localmente y requerir tu huella digital.' },
        { step: 3, title: 'Exportar o Restaurar Respaldo', description: 'Desde Ajustes genera un archivo JSON portátil o restaura una copia previa en tu nuevo teléfono.' },
      ],
      en: [
        { step: 1, title: 'Create a Note or List', description: 'Tap the "+" button on the home screen. Switch between editor, Markdown preview, photo attachments, or checklists.' },
        { step: 2, title: 'Lock in Private Vault', description: 'Mark any note as private to encrypt it locally behind your device biometrics.' },
        { step: 3, title: 'Export or Restore Backup', description: 'Generate a portable JSON backup from Settings or restore a previous copy on a new phone.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Biometría (Huella / Rostro)', usage: 'Acceso exclusivo y local para desbloquear la bóveda privada.' },
        { name: 'Galería y Almacenamiento Local', usage: 'Adjuntar fotos a tus notas y exportar/importar respaldos JSON.' },
      ],
      en: [
        { name: 'Biometrics (Fingerprint / Face)', usage: 'Exclusive local access to unlock the private vault.' },
        { name: 'Gallery & Local Storage', usage: 'Attach photos to notes and export/import JSON backups.' },
      ],
    },
    technicalSpecs: [
      { label: 'Procesamiento', value: '100% Local en CPU (0 permisos de red)' },
      { label: 'Cifrado Privado', value: 'AES-256-GCM autenticado + Android KeyStore' },
      { label: 'Formato de Backup', value: 'JSON portable (Importar/Exportar)' },
      { label: 'Cuentas / Nube', value: 'Ninguna (allowBackup desactivado)' },
    ],
  },
  {
    slug: 'seguridad-4all',
    name: 'Seguridad 4All',
    category: 'productivity',
    iconUrl: '/icons/seguridad-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/seguridad-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Generador de contraseñas y frases seguras con bóveda criptográfica ilimitada.',
      en: 'High-entropy password & passphrase generator with unlimited encrypted local vault.',
    },
    summary: {
      es: 'Genera claves o frases de 128 palabras, mide entropía en bits, limpia el portapapeles en 30s y guarda usuarios y notas en una bóveda cifrada offline.',
      en: 'Generate passwords or 128-word passphrases, measure bit entropy, auto-clear clipboard in 30s, and store credentials in an offline encrypted vault.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Toda la generación, cifrado con MAC y almacenamiento de tu bóveda ocurre exclusivamente en tu dispositivo. Sin cuentas ni servidores remotos; puedes crear respaldos locales cifrados.',
      en: 'All generation, MAC-authenticated encryption, and vault storage happen exclusively on your device. No accounts or remote servers; create encrypted local backups anytime.',
    },
    features: {
      es: [
        { title: 'Generador de Claves y Frases (Passphrase)', description: 'Crea claves aleatorias de alta entropía o frases memorables con diccionario de 128 palabras.', icon: '⚡' },
        { title: 'Bóveda Ilimitada con MAC y Biometría', description: 'Almacena usuario, contraseña y notas cifradas sin límite de 2 KB, protegidas con huella o reconocimiento facial.', icon: '🛡️' },
        { title: 'Limpieza Automática del Portapapeles', description: 'Borra la contraseña copiada del portapapeles tras 30 segundos para evitar fugas.', icon: '🧹' },
        { title: 'Respaldo Local Cifrado y Caducidad', description: 'Exporta e importa tu bóveda cifrada localmente y controla ciclos de renovación (30/90/180 días).', icon: '🔐' },
      ],
      en: [
        { title: 'Password & Passphrase Generator', description: 'Generate high-entropy random passwords or memorable passphrases from a 128-word dictionary.', icon: '⚡' },
        { title: 'Unlimited MAC-Verified Biometric Vault', description: 'Store username, password, and notes with no 2 KB limit, locked via fingerprint or face unlock.', icon: '🛡️' },
        { title: '30-Second Clipboard Auto-Clear', description: 'Automatically wipes copied passwords from your clipboard after 30 seconds.', icon: '🧹' },
        { title: 'Encrypted Local Backup & Expiry Alerts', description: 'Export/import encrypted vault backups locally and track 30/90/180-day renewal cycles.', icon: '🔐' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Elegir Modo de Generación', description: 'Selecciona contraseña aleatoria o frase segura (Passphrase) y ajusta la longitud y símbolos.' },
        { step: 2, title: 'Copiar con Seguridad', description: 'El medidor calcula la entropía en bits. Al copiar, el portapapeles se limpia automáticamente a los 30 segundos.' },
        { step: 3, title: 'Guardar en la Bóveda', description: 'Registra título, usuario, clave y notas bajo llave biométrica y exporta respaldos cifrados cuando necesites.' },
      ],
      en: [
        { step: 1, title: 'Choose Generator Mode', description: 'Pick random password or memorable passphrase and adjust length and character sets.' },
        { step: 2, title: 'Copy Safely', description: 'Check bit entropy and copy securely with automatic 30-second clipboard clearing.' },
        { step: 3, title: 'Save to Vault', description: 'Store title, username, password, and notes under biometric lock and export encrypted backups.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Biometría (expo-local-authentication)', usage: 'Desbloquear la bóveda cifrada en el dispositivo.' },
        { name: 'Almacén Seguro (expo-secure-store)', usage: 'Custodiar la llave maestra en el chip de seguridad local.' },
      ],
      en: [
        { name: 'Biometrics (expo-local-authentication)', usage: 'Unlock the local encrypted vault on the device.' },
        { name: 'Secure Storage (expo-secure-store)', usage: 'Protect the master key inside the hardware security chip.' },
      ],
    },
    technicalSpecs: [
      { label: 'Cálculo de Entropía', value: 'E = L * log2(N) + CSPRNG nativo' },
      { label: 'Cifrado de Bóveda', value: 'AES-256-GCM + PBKDF2-HMAC-SHA256 (120k)' },
      { label: 'Protección', value: 'Android KeyStore + allowBackup=false' },
      { label: 'Permisos de Red', value: '0 (INTERNET bloqueado en manifiesto)' },
    ],
  },
  {
    slug: 'pdf-4all',
    name: 'PDF 4All',
    category: 'productivity',
    iconUrl: '/icons/pdf-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/pdf-4all-v1.2.0/pdf-4all-v1.2.0.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Suite de 14 herramientas PDF en tu dispositivo — firmar, proteger AES-256, fotos ↔ PDF, numerar y desbloquear 100% offline.',
      en: '14-tool on-device PDF suite — sign, AES-256 protect, photos ↔ PDF, page numbers, and unlock 100% offline.',
    },
    summary: {
      es: 'Lee PDFs (incluso con contraseña), protege con AES-256 o quita contraseña, firma a mano (300 DPI), convierte fotos ↔ PDF, numera páginas, escanea, une, divide, organiza, optimiza, rota 90° y estampa marcas de agua 100% offline.',
      en: 'Read PDFs (including encrypted files), protect with AES-256 or unlock, hand-sign (300 DPI), convert photos ↔ PDF, add page numbers, scan, merge, split, organize, optimize, rotate 90°, and watermark 100% offline.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Esta aplicación no requiere ni utiliza cuentas. Toda la edición de tus documentos PDF ocurre localmente en la memoria de tu dispositivo para máxima privacidad.',
      en: 'This app requires zero accounts. All PDF document editing happens locally in your device memory for complete privacy.',
    },
    features: {
      es: [
        { title: '14 Herramientas PDF Completas', description: 'Leer, Proteger AES-256, Quitar Contraseña, Firmar a mano, Fotos a PDF, PDF a Imágenes HD, Numerar Páginas, Escanear, Unir, Dividir, Organizar, Optimizar, Rotar 90° y Marca de Agua.', icon: '🧰' },
        { title: 'Firma Manuscrita 300 DPI y Numeración', description: 'Dibuja y guarda tu firma local en tinta negra o azul para estamparla en cualquier página, o agrega numeración profesional (1, 1 / N, Pág. 1 / N).', icon: '✍️' },
        { title: 'Cifrado AES-256 y Desbloqueo Local', description: 'Protege documentos confidenciales con contraseña AES-256, abre PDFs cifrados y genera copias sin contraseña (si la conoces) sin subir nada a la nube.', icon: '🔒' },
        { title: 'Fotos a PDF y PDF a Imágenes JPG HD', description: 'Selecciona varias fotos y reordénalas en un PDF, o exporta cada página de un PDF en JPG HD directo a Pictures/PDF 4All.', icon: '🖼️' },
        { title: 'Guardado Directo y Edición Vectorial', description: 'Escanea con cámara, une, divide, reordena hojas, estampa marcas de agua y guarda en 1 toque en Downloads/PDF 4All.', icon: '📥' },
      ],
      en: [
        { title: '14 Complete PDF Tools', description: 'Read, Protect AES-256, Remove Password, Hand Sign, Photos to PDF, PDF to HD Images, Page Numbers, Scan, Merge, Split, Organize, Optimize, Rotate 90°, and Watermark.', icon: '🧰' },
        { title: '300 DPI Hand Signature & Page Numbers', description: 'Draw and save your local signature in black or navy ink to stamp on any page, or add clean page numbering (1, 1 / N, P. 1 / N).', icon: '✍️' },
        { title: 'AES-256 Encryption & Local Unlock', description: 'Lock confidential PDFs with AES-256 passwords, read encrypted statements, and create unlocked copies (with your known password) 100% offline.', icon: '🔒' },
        { title: 'Photos to PDF & PDF to HD JPG Images', description: 'Pick and reorder multiple photos into a single PDF, or export every PDF page as HD JPG straight to Pictures/PDF 4All.', icon: '🖼️' },
        { title: '1-Tap Save & Vector Editing', description: 'Scan with camera, merge, split, reorder pages, apply diagonal watermarks, and save straight to Downloads/PDF 4All.', icon: '📥' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Seleccionar Herramienta', description: 'Elige cualquiera de las 14 herramientas desde la pantalla principal (Firmar, Proteger AES-256, Fotos a PDF, PDF a Imágenes, Numerar, Unir, etc.).' },
        { step: 2, title: 'Cargar Archivos Locales', description: 'Selecciona documentos PDF o imágenes directamente del almacenamiento de tu teléfono.' },
        { step: 3, title: 'Procesar, Guardar y Compartir', description: 'El archivo se procesa en tu CPU y se guarda directo en Downloads/PDF 4All (o Pictures/PDF 4All para imágenes) o se comparte al instante.' },
      ],
      en: [
        { step: 1, title: 'Select Tool', description: 'Choose any of the 14 tools from the home screen (Sign, Protect AES-256, Photos to PDF, PDF to Images, Page Numbers, Merge, etc.).' },
        { step: 2, title: 'Pick Local Files', description: 'Select PDF documents or images directly from your phone storage.' },
        { step: 3, title: 'Process, Save & Share', description: 'The file is processed on CPU and saved straight to Downloads/PDF 4All (or Pictures/PDF 4All for images) or shared immediately.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Cámara y Galería', usage: 'Capturar o seleccionar fotografías de documentos físicos para convertirlas a PDF.' },
        { name: 'Almacenamiento Local', usage: 'Leer los archivos PDF seleccionados y guardar los documentos o imágenes procesadas.' },
      ],
      en: [
        { name: 'Camera & Gallery', usage: 'Capture or select photos of physical documents to convert into PDF.' },
        { name: 'Local Storage', usage: 'Read selected PDF files and save processed documents or exported images.' },
      ],
    },
    technicalSpecs: [
      { label: 'Motor PDF', value: 'Android PdfRenderer + Apache PDFBox (AES-256) + pdf-lib' },
      { label: 'Integración OS', value: 'Abrir con PDF 4All (WhatsApp / Archivos)' },
      { label: 'Herramientas', value: '14 utilidades PDF offline' },
      { label: 'Permisos de Red', value: '0 (INTERNET bloqueado en manifiesto)' },
    ],
  },
  {
    slug: 'docs-4all',
    name: 'Docs 4All',
    category: 'productivity',
    iconUrl: '/icons/docs-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/docs-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Visor ultraligero y seguro para Word, Excel, CSV, Markdown y texto plano.',
      en: 'Ultralight, secure offline viewer for Word, Excel, CSV, Markdown, and plain text.',
    },
    summary: {
      es: 'Abre archivos .docx, .xlsx, .csv, .txt y .md al instante con zoom de lectura, historial de recientes, buscador y exportación a PDF.',
      en: 'Open .docx, .xlsx, .csv, .txt, and .md files instantly with reading zoom, recent history, live search, and PDF export.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Funciona 100% desconectada y sin registro. Abre tus archivos directamente en memoria local con protección preventiva contra desbordamiento.',
      en: 'Works 100% disconnected with zero accounts. Reads your files directly in local memory with overflow protection.',
    },
    features: {
      es: [
        { title: '5 Formatos sin Suites Pesadas', description: 'Lee Word (.docx), Excel (.xlsx), hojas .csv, Markdown (.md) y texto plano (.txt) offline.', icon: '📄' },
        { title: 'Zoom de Fuente y Recientes', description: 'Ajusta el tamaño de letra de 12px a 24px y reabre tus documentos recientes con un toque.', icon: '🔎' },
        { title: 'Navegador de Hojas en Excel', description: 'Alterna fluidamente entre pestañas de libros .xlsx y busca texto en vivo.', icon: '📊' },
        { title: 'Exportación a PDF y Escudo 10 MB', description: 'Imprime o exporta cualquier documento a PDF con protección de RAM en archivos grandes.', icon: '🖨️' },
      ],
      en: [
        { title: '5 Formats Without Heavy Suites', description: 'Read Word (.docx), Excel (.xlsx), .csv tables, Markdown (.md), and plain text (.txt) offline.', icon: '📄' },
        { title: 'Font Zoom & Recent History', description: 'Adjust reading font size from 12px to 24px and reopen recent documents in one tap.', icon: '🔎' },
        { title: 'Excel Sheet Navigator', description: 'Switch seamlessly between workbook sheets (.xlsx) with live keyword search.', icon: '📊' },
        { title: 'PDF Export & 10 MB Memory Shield', description: 'Export any opened document to PDF with RAM protection on oversized files.', icon: '🖨️' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Abrir Documento', description: 'Pulsa "Abrir archivo" y elige un .docx, .xlsx, .csv, .md o .txt desde tu teléfono.' },
        { step: 2, title: 'Leer, Buscar y Ajustar Zoom', description: 'Usa los botones A-/A+ para ajustar la lectura y la barra de búsqueda para saltar a datos clave.' },
        { step: 3, title: 'Exportar a PDF', description: 'Presiona el botón de exportación para generar una copia PDF lista para compartir.' },
      ],
      en: [
        { step: 1, title: 'Open Document', description: 'Tap "Open File" and pick a .docx, .xlsx, .csv, .md, or .txt file from storage.' },
        { step: 2, title: 'Read, Search & Zoom', description: 'Use A-/A+ controls to adjust text size and search bar to jump to specific content.' },
        { step: 3, title: 'Export to PDF', description: 'Tap export to generate a clean PDF copy ready to share.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Almacenamiento de Archivos', usage: 'Seleccionar y abrir documentos desde las carpetas del teléfono.' },
      ],
      en: [
        { name: 'File Storage', usage: 'Pick and read documents from phone storage folders.' },
      ],
    },
    technicalSpecs: [
      { label: 'Formatos Soportados', value: '.docx, .xlsx, .csv, .txt, .md' },
      { label: 'Integración OS', value: 'Abrir con Docs 4All (WhatsApp / Archivos)' },
      { label: 'Exportación', value: 'expo-print (PDF nativo) + SheetJS 0.20.3' },
      { label: 'Permisos de Red', value: '0 (INTERNET bloqueado en manifiesto)' },
    ],
  },
  {
    slug: 'notas-voz-4all',
    name: 'Notas de Voz 4All',
    category: 'productivity',
    iconUrl: '/icons/notas-voz-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/notas-voz-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Grabadora de alta fidelidad con pausa/reanudar, categorías y recorte no destructivo.',
      en: 'High-fidelity voice recorder with pause/resume, category tags, and non-destructive trim.',
    },
    summary: {
      es: 'Graba reuniones y notas con pantalla apagada en M4A/AAC, pausa y reanuda, organiza con etiquetas, busca al instante y ajusta velocidad.',
      en: 'Record meetings with the screen off in M4A/AAC, pause and resume, organize with tags, search live, and control playback speed.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Todas tus grabaciones M4A, etiquetas y recortes se guardan exclusivamente en tu dispositivo. Sin cuentas, sin nube y sin límites artificiales de duración.',
      en: 'All your M4A recordings, category tags, and trims stay exclusively on your device. No accounts, no cloud, and no artificial time limits.',
    },
    features: {
      es: [
        { title: 'Grabación con Pausa y Pantalla Apagada', description: 'Pausa y reanuda sobre la marcha y graba horas continuas en segundo plano.', icon: '🎙️' },
        { title: 'Buscador en Vivo y Etiquetas', description: 'Clasifica tus audios por categoría (Trabajo, Personal, Ideas, Reuniones) y filtra al instante.', icon: '🏷️' },
        { title: 'Velocidad Variable (1x / 1.5x / 2x)', description: 'Acelera la escucha manteniendo el tono natural de la voz.', icon: '⏩' },
        { title: 'Recorte No Destructivo y Reinicio', description: 'Define puntos de inicio y fin sin dañar el archivo original, con botón de restablecer.', icon: '✂️' },
      ],
      en: [
        { title: 'Pause/Resume & Screen-Off Recording', description: 'Pause and resume on the fly and record continuous hours in the background.', icon: '🎙️' },
        { title: 'Live Search & Category Tags', description: 'Organize memos by category (Work, Personal, Ideas, Meetings) and filter instantly.', icon: '🏷️' },
        { title: 'Variable Speed (1x / 1.5x / 2x)', description: 'Speed up playback while preserving natural vocal pitch.', icon: '⏩' },
        { title: 'Non-Destructive Trim & Reset', description: 'Set start/end playback markers without altering the original file, with 1-tap reset.', icon: '✂️' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Grabar, Pausar y Reanudar', description: 'Toca el botón del micrófono. Puedes pausar, reanudar o apagar la pantalla sin cortar la grabación.' },
        { step: 2, title: 'Etiquetar y Buscar', description: 'Asigna título y categoría a tu nota de voz para encontrarla rápido en la lista.' },
        { step: 3, title: 'Escuchar, Recortar y Compartir', description: 'Ajusta la velocidad, marca el tramo útil y comparte el archivo M4A directamente.' },
      ],
      en: [
        { step: 1, title: 'Record, Pause & Resume', description: 'Tap the mic button. Pause, resume, or lock the screen without interrupting recording.' },
        { step: 2, title: 'Tag & Search', description: 'Assign a title and category tag to find any recording quickly.' },
        { step: 3, title: 'Play, Trim & Share', description: 'Change playback speed, set trim range, and share the M4A file directly.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Micrófono (expo-av)', usage: 'Capturar el audio ambiental durante las grabaciones.' },
        { name: 'Servicio en Segundo Plano', usage: 'Mantener la grabación activa con la pantalla bloqueada.' },
      ],
      en: [
        { name: 'Microphone (expo-av)', usage: 'Capture ambient sound during voice recordings.' },
        { name: 'Background Audio Service', usage: 'Keep recording active while the screen is locked.' },
      ],
    },
    technicalSpecs: [
      { label: 'Formato de Audio', value: 'M4A (AAC ultra-eficiente)' },
      { label: 'Segundo Plano', value: 'staysActiveInBackground: true' },
      { label: 'Límite de Duración', value: 'Sin límites artificiales' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },

  // ─────────────────────────────────────────────
  // UTILIDADES (Acento Turquesa)
  // ─────────────────────────────────────────────
  {
    slug: 'qr-4all',
    name: 'QR 4All',
    category: 'utilities',
    iconUrl: '/icons/qr-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/qr-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Generador y escáner QR con estilos, logos persistentes y respaldo JSON local.',
      en: 'QR generator & scanner with custom styling, persistent logos, and local JSON backup.',
    },
    summary: {
      es: 'Crea códigos QR estáticos en 10 formatos con gradientes, marcos y logos propios (Nivel H), escanea QR o códigos de barras y respalda tu historial offline.',
      en: 'Create static QR codes across 10 formats with gradients, frames, and custom logos (Level H), scan QR/barcodes, and back up locally.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'El escáner, el estudio de diseño QR, tus logos guardados y el historial funcionan 100% offline. Puedes exportar o restaurar tu historial en JSON cuando cambies de teléfono.',
      en: 'Scanner, QR design studio, saved logos, and history work 100% offline. Export or restore your history as JSON whenever you switch phones.',
    },
    features: {
      es: [
        { title: '10 Formatos QR Estáticos', description: 'Wi-Fi, URL, WhatsApp, Contactos vCard, Teléfono, Email, SMS, Bitcoin, PayPal y Texto.', icon: '🌐' },
        { title: 'Logos SVG y Galería Persistente', description: '10 iconos vectoriales integrados o tu propio logo guardado de forma permanente en el dispositivo.', icon: '🖼️' },
        { title: 'Colores, Gradientes y Marcos CTA', description: 'Gradientes bi-tono y marcos editables con corrección automática Nivel H (30%).', icon: '🎨' },
        { title: 'Escáner "Solo QR" o "QR + Barras"', description: 'Alterna modo de lectura para evitar falsos positivos, con cámara, flash o fotos de galería.', icon: '📷' },
        { title: 'Respaldo y Restauración JSON', description: 'Exporta e importa tus códigos QR favoritos sin depender de ninguna cuenta.', icon: '📦' },
      ],
      en: [
        { title: '10 Static QR Formats', description: 'Wi-Fi, URL, WhatsApp, vCard Contacts, Phone, Email, SMS, Bitcoin, PayPal, and Text.', icon: '🌐' },
        { title: 'SVG Presets & Persistent Gallery Logos', description: '10 built-in vector icons or your own custom logo stored permanently on device.', icon: '🖼️' },
        { title: 'Colors, Gradients & CTA Frames', description: 'Bi-tone gradients and editable frames with automatic Level H (30%) redundancy.', icon: '🎨' },
        { title: '"QR Only" or "QR + Barcodes" Scanner', description: 'Toggle scan mode to avoid accidental reads, using live camera, torch, or gallery photos.', icon: '📷' },
        { title: 'Local JSON Backup & Restore', description: 'Export and import your saved QR collection with zero accounts.', icon: '📦' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Elegir Formato', description: 'En la pestaña "Contenido" selecciona el tipo (Wi-Fi, WhatsApp, vCard, etc.) e ingresa los datos.' },
        { step: 2, title: 'Diseñar Estilo y Logo', description: 'En "Diseño" elige colores o gradientes, añade un icono SVG o tu logo propio y un marco con texto.' },
        { step: 3, title: 'Guardar, Compartir o Escanear', description: 'Exporta el PNG en alta definición o usa el escáner en modo Solo QR / QR + Barras.' },
      ],
      en: [
        { step: 1, title: 'Choose Format', description: 'In "Content" pick the format (Wi-Fi, WhatsApp, vCard, etc.) and fill in the fields.' },
        { step: 2, title: 'Customize Style & Logo', description: 'In "Design" pick colors or gradients, add an SVG preset or custom logo, and a CTA frame.' },
        { step: 3, title: 'Save, Share or Scan', description: 'Export HD PNG to gallery or use the scanner in QR Only / QR + Barcodes mode.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Cámara (expo-camera)', usage: 'Escanear códigos QR y códigos de barra en vivo.' },
        { name: 'Galería (expo-media-library / expo-image-picker)', usage: 'Escanear QR desde fotos, cargar logotipos y guardar imágenes generadas.' },
      ],
      en: [
        { name: 'Camera (expo-camera)', usage: 'Scan live QR codes and barcodes.' },
        { name: 'Photo Gallery', usage: 'Scan QR from photos, upload custom logos, and save generated codes.' },
      ],
    },
    technicalSpecs: [
      { label: 'Renderizado', value: 'Vectorial SVG (react-native-svg)' },
      { label: 'Redundancia', value: 'Reed-Solomon Level H (30%)' },
      { label: 'Respaldo', value: 'JSON local + logos persistentes' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },
  {
    slug: 'zip-4all',
    name: 'ZIP 4All',
    category: 'utilities',
    iconUrl: '/icons/zip-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/zip-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Compresor y extractor ZIP con cifrado AES-256 y extracción selectiva de archivos.',
      en: 'ZIP archiver and extractor with AES-256 encryption and selective file extraction.',
    },
    summary: {
      es: 'Comprime archivos con o sin contraseña AES-256, inspecciona el contenido de un ZIP y extrae todo o solo los archivos que selecciones.',
      en: 'Compress files with or without AES-256 password, inspect archive contents, and extract everything or only selected files.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Opera al 100% en el procesador y almacenamiento local. No requiere cuentas ni transmite archivos a ningún servidor exterior.',
      en: 'Runs 100% on your device CPU and local storage. Zero accounts required and no files ever leave your phone.',
    },
    features: {
      es: [
        { title: 'Cifrado Fuerte AES-256', description: 'Protege tus archivos comprimidos con contraseña segura de estándar bancario (zip4j nativo).', icon: '🔐' },
        { title: 'Inspección y Extracción Selectiva', description: 'Lista el contenido de un archivo ZIP antes de descomprimir y elige exactamente qué archivos extraer.', icon: '📂' },
        { title: 'Visor de Fotos y Texto Integrado', description: 'Previsualiza imágenes (.jpg, .png, .webp) y textos (.txt, .json, .csv, .md) dentro del flujo local.', icon: '🖼️' },
        { title: 'Métricas de Compresión', description: 'Comprueba el peso inicial, peso final y porcentaje exacto de espacio ahorrado.', icon: '📉' },
      ],
      en: [
        { title: 'Strong AES-256 Encryption', description: 'Protect your archives with bank-grade password encryption (native zip4j).', icon: '🔐' },
        { title: 'Archive Inspection & Selective Extract', description: 'List ZIP contents before unzipping and pick only the exact files you need.', icon: '📂' },
        { title: 'Built-in Photo & Text Preview', description: 'Preview images (.jpg, .png, .webp) and text (.txt, .json, .csv, .md) locally.', icon: '🖼️' },
        { title: 'Compression Metrics', description: 'Check initial size, final archive size, and exact saved space percentage.', icon: '📉' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Comprimir Archivos', description: 'Selecciona fotos o documentos de tu celular. Opcionalmente añade una contraseña AES-256.' },
        { step: 2, title: 'Inspeccionar un ZIP', description: 'Abre cualquier archivo .zip para listar su contenido interno sin extraer archivos innecesarios.' },
        { step: 3, title: 'Extraer Todo o Selectivo', description: 'Descomprime el archivo completo o selecciona elementos individuales para guardar o compartir.' },
      ],
      en: [
        { step: 1, title: 'Compress Files', description: 'Pick photos or documents from your device. Optionally secure with an AES-256 password.' },
        { step: 2, title: 'Inspect a ZIP', description: 'Open any .zip file to browse its internal contents before extracting.' },
        { step: 3, title: 'Extract All or Selective', description: 'Unzip the entire archive or select individual entries to save or share.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Almacenamiento Local', usage: 'Lectura y escritura de archivos comprimidos en carpetas del dispositivo.' },
      ],
      en: [
        { name: 'Local Storage', usage: 'Read and write archive files in local device folders.' },
      ],
    },
    technicalSpecs: [
      { label: 'Motor Nativo', value: 'zip4j (Apache 2.0) / SSZipArchive (MIT)' },
      { label: 'Seguridad', value: 'AES-256 Bit Encryption' },
      { label: 'Integración OS', value: 'Abrir con ZIP 4All + Guardar en Descargas (SAF)' },
      { label: 'Permisos de Red', value: '0 (INTERNET bloqueado en manifiesto)' },
    ],
  },
  {
    slug: 'fotos-ligeras-4all',
    name: 'Fotos Ligeras 4All',
    category: 'utilities',
    iconUrl: '/icons/fotos-ligeras-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/fotos-ligeras-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Compresor masivo de fotos con escudo de privacidad EXIF y rotación 90°.',
      en: 'Batch photo compressor with EXIF privacy shield and 90° rotation.',
    },
    summary: {
      es: 'Reduce el peso de tus fotos hasta un 90%, limpia metadatos GPS/EXIF automáticamente, rota 90° y compara nitidez antes/después.',
      en: 'Shrink photo sizes up to 90%, automatically strip GPS/EXIF metadata, rotate 90°, and compare sharpness before/after.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'La compresión y limpieza de metadatos EXIF se ejecutan 100% en la GPU/CPU de tu teléfono. Tus fotos privadas jamás salen del dispositivo.',
      en: 'Compression and EXIF metadata stripping run 100% on your device GPU/CPU. Your private photos never leave your phone.',
    },
    features: {
      es: [
        { title: 'Escudo de Privacidad EXIF', description: 'Al recomprimir elimina automáticamente coordenadas GPS y datos de cámara antes de compartir.', icon: '🛡️' },
        { title: 'Rotación 90° y Comparador Visual', description: 'Gira fotos mal orientadas antes de comprimir y verifica la calidad con deslizador antes/después.', icon: '🔄' },
        { title: 'Perfiles Inteligentes por Lote', description: 'Ajustes rápidos para WhatsApp, Correo (<2MB), Máximo Ahorro y Alta Calidad.', icon: '⚡' },
        { title: 'Álbum Dedicado en Galería', description: 'Guarda en "Fotos Ligeras" sin sobreescribir nunca tus originales.', icon: '📁' },
      ],
      en: [
        { title: 'EXIF Privacy Shield', description: 'Automatically strips GPS coordinates and camera metadata upon re-encoding before sharing.', icon: '🛡️' },
        { title: '90° Rotation & Visual Slider', description: 'Rotate misaligned photos before compression and verify clarity with before/after slider.', icon: '🔄' },
        { title: 'Smart Batch Presets', description: 'One-tap presets for WhatsApp, Email (<2MB), Max Savings, and High Quality.', icon: '⚡' },
        { title: 'Dedicated Gallery Album', description: 'Saves into "Fotos Ligeras" without ever overwriting your original shots.', icon: '📁' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Elegir Fotografías', description: 'Selecciona una o varias imágenes de tu galería.' },
        { step: 2, title: 'Rotar y Elegir Perfil', description: 'Gira 90° si lo necesitas y elige WhatsApp, Correo, Máximo Ahorro o calidad manual.' },
        { step: 3, title: 'Comparar y Guardar', description: 'Comprueba el ahorro en MB, confirma la limpieza EXIF y guarda o comparte.' },
      ],
      en: [
        { step: 1, title: 'Pick Photos', description: 'Select one or multiple images from your gallery.' },
        { step: 2, title: 'Rotate & Choose Preset', description: 'Rotate 90° if needed and pick WhatsApp, Email, Max Savings, or custom quality.' },
        { step: 3, title: 'Compare & Save', description: 'Check MB savings, verify EXIF protection, and save or share.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Galería de Fotos (expo-media-library)', usage: 'Leer imágenes originales y guardar las copias comprimidas en un álbum dedicado.' },
      ],
      en: [
        { name: 'Photo Gallery (expo-media-library)', usage: 'Read original photos and save compressed copies into a dedicated album.' },
      ],
    },
    technicalSpecs: [
      { label: 'Motor de Procesamiento', value: 'expo-image-manipulator (CPU/GPU)' },
      { label: 'Privacidad', value: 'Limpieza automática de EXIF / GPS' },
      { label: 'Formatos Soportados', value: 'JPG, PNG, WebP' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },
  {
    slug: 'lupa-4all',
    name: 'Lupa y Linterna 4All',
    category: 'utilities',
    iconUrl: '/icons/lupa-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/lupa-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Magnificador digital con presets 1x–4x, congelación nítida y filtros médicos.',
      en: 'Digital magnifier with 1x–4x presets, crisp freeze-frame, and medical contrast filters.',
    },
    summary: {
      es: 'Lee prospectos y letra pequeña con zoom táctil a una mano (1x/2x/3x/4x), foto congelada nítida, filtros de baja visión y linterna.',
      en: 'Read labels and fine print with one-hand 1x/2x/3x/4x zoom presets, crisp freeze-frame capture, low-vision filters, and torch.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Herramienta de visión asistida puramente local y sin internet. El permiso de galería solo se solicita bajo demanda si decides guardar una captura congelada.',
      en: 'Purely local assistive vision utility with zero internet usage. Gallery permission is requested on demand only when saving a frozen frame.',
    },
    features: {
      es: [
        { title: 'Presets de Zoom a Una Mano (1x–4x)', description: 'Salta instantáneamente a 1x, 2x, 3x o 4x o ajusta suavemente con el deslizador.', icon: '🔍' },
        { title: 'Congelación Nítida Real (Freeze Frame)', description: 'Captura un fotograma estático de alta claridad para leer sin pulso tembloroso y guardarlo si deseas.', icon: '❄️' },
        { title: 'Filtros Clínicos de Alto Contraste', description: 'Modo Amarillo/Negro, Invertido y Blanco y Negro para facilitar lectura con baja visión.', icon: '👁️' },
        { title: 'Linterna LED Integrada', description: 'Ilumina etiquetas y menús en ambientes oscuros con un solo toque.', icon: '🔦' },
      ],
      en: [
        { title: 'One-Hand Zoom Presets (1x–4x)', description: 'Jump straight to 1x, 2x, 3x, or 4x or fine-tune with the smooth slider.', icon: '🔍' },
        { title: 'Real Crisp Freeze Frame', description: 'Capture a steady high-clarity still frame to read comfortably and save on demand.', icon: '❄️' },
        { title: 'Clinical High-Contrast Filters', description: 'Yellow/Black, Inverted, and B&W modes tailored for low-vision reading.', icon: '👁️' },
        { title: 'Built-in LED Torch', description: 'Illuminate labels and dim restaurant menus with a single tap.', icon: '🔦' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Apuntar y Hacer Zoom', description: 'Apunta al texto y toca 1x, 2x, 3x o 4x (o desliza) mientras enciendes la linterna si hace falta.' },
        { step: 2, title: 'Congelar la Imagen', description: 'Toca "Congelar" para capturar una foto quieta y leer con comodidad.' },
        { step: 3, title: 'Aplicar Filtros o Guardar', description: 'Alterna filtros de contraste o guarda la captura en tu galería bajo demanda.' },
      ],
      en: [
        { step: 1, title: 'Aim & Zoom', description: 'Point at text and tap 1x, 2x, 3x, or 4x presets and toggle torch if dim.' },
        { step: 2, title: 'Freeze the Frame', description: 'Tap "Freeze" to capture a steady high-clarity frame for comfortable reading.' },
        { step: 3, title: 'Filter or Save', description: 'Switch contrast filters or save the frozen capture to your gallery on demand.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Cámara (expo-camera)', usage: 'Sensor de video en vivo para magnificación y control del LED de la linterna.' },
        { name: 'Galería (Bajo demanda)', usage: 'Solicitado únicamente si presionas Guardar sobre una imagen congelada.' },
      ],
      en: [
        { name: 'Camera (expo-camera)', usage: 'Live video sensor for magnification and LED flashlight control.' },
        { name: 'Photo Gallery (On demand)', usage: 'Requested only when you tap Save on a frozen capture.' },
      ],
    },
    technicalSpecs: [
      { label: 'Niveles de Zoom', value: 'Presets 1x/2x/3x/4x + continuo' },
      { label: 'Filtros Ópticos', value: 'Natural, Amarillo/Negro, Invertido, B&N' },
      { label: 'Operación', value: '100% Offline' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },
  {
    slug: 'reproductor-4all',
    name: 'Reproductor 4All',
    category: 'utilities',
    iconUrl: '/icons/reproductor-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/reproductor-4all-v1.1.0/reproductor-4all-v1.1.0.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Reproductor audiófilo offline con motor C++ Oboe, Mixer DJ Crossfade, visualizador Aurora, onda real y Android Auto.',
      en: 'Audiophile offline player with C++ Google Oboe engine, DJ Crossfade Mixer, Aurora visualizer, real per-track waveform, and Android Auto.',
    },
    summary: {
      es: 'Audio C++ de estudio con limitador estéreo transparente, Mixer DJ Dual-Deck (3s/5s), 5 visualizadores nativos 60–120 FPS (Aurora, Espectro, Onda real interactiva, Vinilo, Off), subcola prioritaria, buscador, carpetas ignoradas recursivas y Android Auto.',
      en: 'Studio-grade C++ audio with transparent stereo peak limiter, Dual-Deck DJ Crossfade (3s/5s), 5 native 60–120 FPS visualizers (Aurora, Spectrum, real interactive per-track waveform, Vinyl, Off), FIFO Play Next queue, live search, recursive ignored folders, and Android Auto.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Tu biblioteca musical, carpetas, listas de reproducción y perfiles de ecualización viven 100% en tu teléfono sin cuentas, sin suscripciones y sin internet.',
      en: 'Your music library, folders, playlists, and EQ profiles live 100% on your phone with zero accounts, zero subscriptions, and zero internet.',
    },
    features: {
      es: [
        { title: 'Motor C++ Oboe + Mixer DJ Crossfade Real', description: 'Limitador estéreo transparente sin distorsión en voces/brillos, EQ paramétrico de 5 bandas, normalizador y automezcla Dual-Deck (3s/5s) superponiendo 2 pistas.', icon: '🎚️' },
        { title: '5 Visualizadores 60–120 FPS (Aurora + Onda Real)', description: 'Anillo espectral circular Aurora con brillo difuminado GPU, Onda real única por canción con arrastre fluido, Espectro OLED, Vinilo y modo Off (0% CPU).', icon: '✨' },
        { title: 'Cola Inteligente + Subcola Prioritaria', description: 'Buscador instantáneo, orden visible en Aleatorio sin repetir, subcola "A continuación" (FIFO), guardar listas y carpetas ignoradas recursivas.', icon: '📁' },
        { title: 'Android Auto Nativo + Widgets 4×1 / 4×2', description: 'Explora tu cola y carpetas desde la pantalla del vehículo y controla tu música desde widgets nativos en pantalla de inicio.', icon: '🚗' },
      ],
      en: [
        { title: 'C++ Oboe Engine + True Dual-Deck DJ Crossfade', description: 'Transparent stereo peak limiter with crystal-clear highs, 5-band parametric EQ, loudness normalizer, and real 2-track overlapping Equal-Power automix (3s/5s).', icon: '🎚️' },
        { title: '5 Native 60–120 FPS Visualizers (Aurora + Real Waveform)', description: '64-ray radial Aurora FFT visualizer with GPU radial glow, unique real per-track interactive waveform with fluid drag seek, OLED Spectrum, Vinyl, and Off (0% CPU).', icon: '✨' },
        { title: 'Smart Queue + FIFO Play Next & Ignored Folders', description: 'Instant live search, visible shuffled order in Cycle mode, FIFO "Play Next" priority queue, saved playlists, and recursive ignored folders.', icon: '📁' },
        { title: 'Native Android Auto + Home Widgets', description: 'Browse queue and folders from your car head unit and control playback from native home-screen widgets.', icon: '🚗' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Explorar Carpetas o Canciones', description: 'La app escanea tu música local (FLAC, MP3, M4A, WAV) ignorando notas de voz de WhatsApp y grabaciones cortas.' },
        { step: 2, title: 'Elegir Preset de EQ y Visualizador', description: 'Ajusta las 5 bandas o elige Audífonos, Parlante o Auto, y cambia entre los 3 modos visuales.' },
        { step: 3, title: 'Conectar a Bluetooth o Android Auto', description: 'Disfruta reproducción en segundo plano con controles en pantalla de bloqueo y en el tablero de tu carro.' },
      ],
      en: [
        { step: 1, title: 'Browse Folders or Tracks', description: 'Automatically scans local music (FLAC, MP3, M4A, WAV) while filtering WhatsApp voice notes.' },
        { step: 2, title: 'Pick EQ Preset & Visualizer', description: 'Tune the 5 bands or pick Headphones, Speaker, or Car presets, and switch between 3 visual modes.' },
        { step: 3, title: 'Connect Bluetooth or Android Auto', description: 'Enjoy background playback with lockscreen controls and native car head-unit integration.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Audio / Almacenamiento Local', usage: 'Leer únicamente tus archivos de música locales.' },
        { name: 'Foreground Service (Audio)', usage: 'Mantener la música activa con pantalla bloqueada y Android Auto.' },
        { name: 'Bluetooth Connect', usage: 'Detectar audífonos o sistema de audio del vehículo para activar su perfil EQ.' },
      ],
      en: [
        { name: 'Local Audio Storage', usage: 'Read your local music files only.' },
        { name: 'Foreground Service (Audio)', usage: 'Keep music playing while locked and on Android Auto.' },
        { name: 'Bluetooth Connect', usage: 'Detect connected headphones or car stereo to apply matching EQ profile.' },
      ],
    },
    technicalSpecs: [
      { label: 'Motor C++', value: 'Google Oboe (Apache 2.0)' },
      { label: 'Android Auto', value: 'MediaBrowserServiceCompat nativo' },
      { label: 'Formatos Soportados', value: 'FLAC, MP3, AAC, M4A, WAV' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },

  // ─────────────────────────────────────────────
  // TIEMPO Y MATEMÁTICAS (Acento Ámbar)
  // ─────────────────────────────────────────────
  {
    slug: 'enfoque-4all',
    name: 'Enfoque 4All',
    category: 'time-math',
    iconUrl: '/icons/enfoque-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/enfoque-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Temporizador Pomodoro antidesfase con etiquetas de tarea, ambientes sonoros y rachas.',
      en: 'Drift-free Pomodoro timer with task tags, ambient soundscapes, and streak tracking.',
    },
    summary: {
      es: 'Enfócate por bloques etiquetando cada sesión, escucha ambientes offline, revisa tu matriz de constancia y exporta tus estadísticas en JSON.',
      en: 'Focus in blocks with active task tags, offline ambient sounds, GitHub-style consistency grid, and JSON stats export.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'El temporizador, los ambientes sonoros, el registro de sesiones y tus rachas operan 100% en tu dispositivo sin cuentas ni notificaciones push remotas.',
      en: 'Timer, ambient sounds, session logs, and streaks run 100% locally with zero accounts and zero remote push notifications.',
    },
    features: {
      es: [
        { title: 'Etiqueta de Tarea e Historial de Sesiones', description: 'Nombra en qué trabajas en cada bloque y consulta el registro de tus sesiones recientes.', icon: '🎯' },
        { title: 'Precisión Antidesfase (AppState)', description: 'Calcula el tiempo real aunque bloquees el teléfono o cambies de aplicación.', icon: '⏱️' },
        { title: 'Ambientes Sonoros Offline', description: 'Audio en bucle local (Lluvia, Olas, Café, Ruido Blanco) para concentrarte sin internet.', icon: '🌧️' },
        { title: 'Matriz de Racha y Exportación JSON', description: 'Visualiza tu constancia diaria estilo GitHub y comparte tus estadísticas locales.', icon: '🟩' },
      ],
      en: [
        { title: 'Active Task Tag & Session Log', description: 'Label what you are working on per block and review your recent completed sessions.', icon: '🎯' },
        { title: 'Drift-Free Precision (AppState)', description: 'Tracks exact elapsed time even when the screen locks or you switch apps.', icon: '⏱️' },
        { title: 'Offline Ambient Soundscapes', description: 'Looping local focus audio (Rain, Waves, Cafe, White Noise) without internet.', icon: '🌧️' },
        { title: 'Consistency Grid & JSON Export', description: 'Track daily streaks in a GitHub-style matrix and share your stats locally.', icon: '🟩' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Etiquetar Tarea y Ambiente', description: 'Escribe la tarea actual y elige silencio o un sonido relajante offline.' },
        { step: 2, title: 'Iniciar Bloque de Enfoque', description: 'Presiona "Comenzar" y trabaja sin distracciones hasta completar el intervalo.' },
        { step: 3, title: 'Revisar Racha o Exportar', description: 'Consulta tu cuadrícula de constancia y exporta tu historial en JSON cuando quieras.' },
      ],
      en: [
        { step: 1, title: 'Tag Task & Pick Sound', description: 'Enter your current task label and choose silence or an offline ambient track.' },
        { step: 2, title: 'Start Focus Block', description: 'Tap "Start" and work distraction-free until the interval completes.' },
        { step: 3, title: 'Review Streak or Export', description: 'Inspect your consistency grid and export your stats as JSON anytime.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Audio y Háptica Local', usage: 'Reproducir ambientes sonoros y avisos locales al completar sesiones.' },
      ],
      en: [
        { name: 'Local Audio & Haptics', usage: 'Play ambient soundscapes and local completion chimes.' },
      ],
    },
    technicalSpecs: [
      { label: 'Precisión', value: 'AppState Delta Drift-Free' },
      { label: 'Alertas', value: '100% Locales (Cero Push)' },
      { label: 'Estadísticas', value: 'Matriz de rachas + Exportar JSON' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },
  {
    slug: 'cuentas-4all',
    name: 'Cuentas 4All',
    category: 'time-math',
    iconUrl: '/icons/cuentas-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/cuentas-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Calculadora de propinas, comensales guardados y platos compartidos para restaurantes.',
      en: 'Tip calculator, saved diners, and shared dish splitter for restaurants.',
    },
    summary: {
      es: 'Divide la cuenta en 1 toque con propinas 0–20%, guarda comensales, reparte platos compartidos proporcionalmente y redondea efectivo.',
      en: 'Split checks in 1 tap with 0–20% tips, save diners, split shared dishes proportionally, and round cash totals.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Herramienta de cálculo instantáneo puramente local. No requiere registro, no recopila gastos y funciona sin conexión.',
      en: 'Purely local instant math tool. Zero registration, zero spending telemetry, and 100% offline.',
    },
    features: {
      es: [
        { title: 'Propinas en 1 Toque y Stepper', description: 'Píldoras rápidas (0% a 20%) y controles −/+ para ajustar personas al instante.', icon: '🧾' },
        { title: 'Comensales y Platos Compartidos', description: 'Asigna platos individuales o compartidos entre varios amigos repartiendo la propina proporcionalmente.', icon: '👥' },
        { title: 'Redondeo Inteligente de Efectivo', description: 'Aproxima al $10, $100, $500 o $1.000 más cercano para pagar fácil en efectivo.', icon: '🪙' },
        { title: 'Selector de Divisas y Resumen', description: 'Cambia de moneda ($, €, £, R$, Bs) y comparte el desglose por chat en un toque.', icon: '💱' },
      ],
      en: [
        { title: '1-Tap Tip Pills & Stepper', description: 'Quick 0%–20% tip pills and −/+ people stepper for instant calculations.', icon: '🧾' },
        { title: 'Saved Diners & Shared Dishes', description: 'Assign individual or shared dishes across multiple friends with proportional tips.', icon: '👥' },
        { title: 'Smart Cash Rounding', description: 'Rounds to the nearest $10, $100, or $1,000 to simplify physical cash change.', icon: '🪙' },
        { title: 'Currency Switcher & Share', description: 'Toggle currency symbols ($, €, £, R$, Bs) and share the split breakdown via chat.', icon: '💱' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Ingresar Total y Comensales', description: 'Escribe el monto total y usa −/+ para elegir cuántas personas dividen la cuenta.' },
        { step: 2, title: 'Ajustar Propina y Redondeo', description: 'Toca el porcentaje de propina y activa el redondeo si pagan en efectivo.' },
        { step: 3, title: 'Platos Individuales o Compartidos', description: 'En la pestaña Detallada asigna cada plato a uno o varios comensales y comparte el resumen.' },
      ],
      en: [
        { step: 1, title: 'Enter Total & Diners', description: 'Type the bill total and use −/+ to set how many people are splitting.' },
        { step: 2, title: 'Adjust Tip & Rounding', description: 'Tap your tip percentage and enable cash rounding if paying in cash.' },
        { step: 3, title: 'Individual or Shared Dishes', description: 'In Detailed mode assign dishes to one or multiple diners and share the summary.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Ninguno requerido', usage: 'No solicita acceso a cámara, contactos ni red.' },
      ],
      en: [
        { name: 'None Required', usage: 'No access requested to camera, contacts, or network.' },
      ],
    },
    technicalSpecs: [
      { label: 'Cálculo Matemático', value: 'IEEE 754 con corrección de redondeo' },
      { label: 'Modos', value: 'Equitativo + Comensales y Platos Compartidos' },
      { label: 'Operación', value: '100% Offline' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },
  {
    slug: 'medidas-4all',
    name: 'Medidas 4All',
    category: 'time-math',
    iconUrl: '/icons/medidas-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/medidas-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Conversor universal con 10 categorías físicas/digitales, favoritos y buscador.',
      en: 'Universal offline converter with 10 physical/digital categories, favorites, and search.',
    },
    summary: {
      es: 'Convierte 10 magnitudes (incluyendo Tiempo, Presión, Energía y Datos), fija conversiones favoritas y busca unidades al instante.',
      en: 'Convert across 10 categories (including Time, Pressure, Energy, and Data), pin favorite conversions, and search units instantly.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Utilidad matemática 100% desconectada. No solicita cuentas, no contiene anuncios y realiza todas las conversiones en milisegundos.',
      en: '100% offline mathematical utility. Zero accounts, zero ads, instant conversions in milliseconds.',
    },
    features: {
      es: [
        { title: '10 Categorías Completas Offline', description: 'Longitud, Masa, Temperatura, Volumen, Área, Velocidad, Datos, Tiempo, Presión y Energía.', icon: '📐' },
        { title: 'Conversiones Favoritas Fijadas', description: 'Guarda tus pares más usados (ej. °C ↔ °F o km ↔ mi) para acceder en un toque.', icon: '⭐' },
        { title: 'Buscador Rápido de Unidades', description: 'Filtra cualquier unidad por nombre o símbolo directamente dentro del selector.', icon: '🔍' },
        { title: 'Inversión Rápida y Copia Háptica', description: 'Invierte unidades (↔️) y copia resultados exactos al portapapeles en un toque.', icon: '🔄' },
      ],
      en: [
        { title: '10 Complete Offline Categories', description: 'Length, Mass, Temperature, Volume, Area, Speed, Data, Time, Pressure, and Energy.', icon: '📐' },
        { title: 'Pinned Favorite Conversions', description: 'Save your most-used pairs (e.g. °C ↔ °F or km ↔ mi) for 1-tap access.', icon: '⭐' },
        { title: 'Fast Unit Search', description: 'Filter any unit by name or symbol right inside the picker modal.', icon: '🔍' },
        { title: 'Quick Swap & Haptic Copy', description: 'Swap input/output units (↔️) and copy exact results to clipboard in one tap.', icon: '🔄' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Elegir Categoría o Favorito', description: 'Selecciona entre las 10 magnitudes o toca uno de tus pares fijados.' },
        { step: 2, title: 'Buscar Unidades y Escribir Valor', description: 'Usa el buscador del modal si necesitas una unidad específica; el cálculo es instantáneo.' },
        { step: 3, title: 'Fijar o Copiar Resultado', description: 'Toca la estrella para guardar como favorito o toca el resultado para copiarlo.' },
      ],
      en: [
        { step: 1, title: 'Pick Category or Favorite', description: 'Choose from 10 categories or tap a pinned favorite pair.' },
        { step: 2, title: 'Search Units & Type Value', description: 'Use the modal search bar to find units quickly; results update as you type.' },
        { step: 3, title: 'Pin or Copy Result', description: 'Tap the star to pin as favorite or tap the result to copy.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Portapapeles (expo-clipboard)', usage: 'Copiar los resultados calculados.' },
      ],
      en: [
        { name: 'Clipboard (expo-clipboard)', usage: 'Copy calculated values.' },
      ],
    },
    technicalSpecs: [
      { label: 'Magnitudes', value: '10 categorías (incl. Tiempo, Presión y Energía)' },
      { label: 'Precisión', value: 'Hasta 6 decimales dinámicos' },
      { label: 'Cálculo', value: '100% Local en CPU' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },
  {
    slug: 'azar-4all',
    name: 'Azar 4All',
    category: 'time-math',
    iconUrl: '/icons/azar-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/azar-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Ruleta 360° con opciones guardadas, dados, monedas y equipos Fisher-Yates.',
      en: '360° lucky wheel with saved options, dice, coin flip, and Fisher-Yates team sorter.',
    },
    summary: {
      es: 'Toma decisiones justas y divertidas: gira la ruleta guardando tus listas, lanza dados, tira monedas y arma equipos balanceados sin anuncios.',
      en: 'Make fair decisions: spin the wheel with persisted lists, roll dice, flip coins, and build balanced teams ad-free.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Aplicación 100% offline y sin cuentas. Tus listas de la ruleta se guardan localmente y todos los sorteos usan mezcla justa en tu dispositivo.',
      en: '100% offline app with zero accounts. Your wheel lists persist locally and all draws run fairly on your device.',
    },
    features: {
      es: [
        { title: 'Ruleta 360° con Memoria Local', description: 'Rueda animada con física suave que recuerda tus opciones entre sesiones.', icon: '🎡' },
        { title: 'Equipos Equilibrados (Fisher-Yates)', description: 'Baraja nombres con mezcla matemáticamente imparcial en 2, 3 o 4 equipos.', icon: '👥' },
        { title: 'Dados Poliédricos y Moneda', description: 'Animación fluida con respuesta háptica al tocar o agitar el teléfono.', icon: '🎲' },
        { title: 'Sorteo de Números Únicos', description: 'Genera números en rangos definidos sin repeticiones.', icon: '🔢' },
      ],
      en: [
        { title: '360° Wheel with Local Memory', description: 'Smooth physics wheel that remembers your custom options across sessions.', icon: '🎡' },
        { title: 'Balanced Teams (Fisher-Yates)', description: 'Shuffles names with unbiased Fisher-Yates algorithm into 2, 3, or 4 teams.', icon: '👥' },
        { title: 'Polyhedral Dice & Coin Flip', description: 'Smooth animations with calibrated haptic feedback on tap or shake.', icon: '🎲' },
        { title: 'Unique Number Draw', description: 'Generate unique random numbers within custom ranges with no duplicates.', icon: '🔢' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Elegir Modo de Sorteo', description: 'Selecciona entre Ruleta, Dados, Moneda, Números o Formador de Equipos.' },
        { step: 2, title: 'Configurar Opciones', description: 'Añade nombres a la ruleta (se guardan automáticamente) o elige las caras del dado.' },
        { step: 3, title: 'Tocar o Agitar', description: 'Presiona el botón de acción o agita el celular para realizar el sorteo.' },
      ],
      en: [
        { step: 1, title: 'Pick Draw Mode', description: 'Choose between Wheel, Dice, Coin, Numbers, or Team Sorter.' },
        { step: 2, title: 'Configure Options', description: 'Add wheel items (auto-saved locally) or pick dice faces.' },
        { step: 3, title: 'Tap or Shake', description: 'Tap the action button or shake your phone to trigger the draw.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Respuesta Háptica (expo-haptics)', usage: 'Vibraciones mecánicas de rebote al lanzar dados o girar monedas.' },
      ],
      en: [
        { name: 'Haptic Feedback (expo-haptics)', usage: 'Physical bounce vibrations on dice throws and coin flips.' },
      ],
    },
    technicalSpecs: [
      { label: 'Algoritmo', value: 'Fisher-Yates + RNG local' },
      { label: 'Animación', value: '60fps Reanimated / SVG' },
      { label: 'Publicidad', value: 'Cero anuncios' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },
  {
    slug: 'festivos-4all',
    name: 'Festivos 4All',
    category: 'time-math',
    iconUrl: '/icons/festivos-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/v1.0.4/festivos-4all-v1.0.4.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Calendario perpetuo de festivos multipaís con filtro "Solo Puentes" y calculadora de días hábiles.',
      en: 'Multi-country perpetual holiday calendar with Long Weekends filter and Business Days calculator.',
    },
    summary: {
      es: 'Consulta feriados oficiales en múltiples países, filtra puentes festivos, calcula días hábiles entre fechas y exporta a tu calendario offline.',
      en: 'Check official holidays across countries, filter long weekends, calculate business days between dates, and export to your calendar offline.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'El cálculo perpetuo de feriados, puentes y días hábiles se realiza matemáticamente en el dispositivo. Cero cuentas y cero conexión a internet.',
      en: 'Perpetual holiday, long-weekend, and business-day calculations run mathematically on device. Zero accounts and zero internet required.',
    },
    features: {
      es: [
        { title: 'Selector Multipaís Persistente', description: 'Cambia entre Colombia, México, Argentina, España, Chile, Perú, EE.UU. y más; recuerda tu país siempre.', icon: '🌎' },
        { title: 'Filtro "Solo Puentes" Festivos', description: 'Identifica en un toque todos los fines de semana largos del año para planear viajes.', icon: '🏖️' },
        { title: 'Calculadora de Días Hábiles', description: 'Calcula días laborables exactos entre dos fechas descontando fines de semana y festivos oficiales.', icon: '🧮' },
        { title: 'Cuenta Regresiva y Exportación', description: 'Muestra cuántos días faltan para el próximo feriado y expórtalos a tu calendario nativo.', icon: '📲' },
      ],
      en: [
        { title: 'Persistent Multi-Country Picker', description: 'Switch between Colombia, Mexico, Argentina, Spain, Chile, Peru, USA, and more; remembers your selection.', icon: '🌎' },
        { title: '"Long Weekends Only" Filter', description: 'Highlight all 3-day holiday weekends in one tap to plan trips effortlessly.', icon: '🏖️' },
        { title: 'Offline Business Days Calculator', description: 'Compute exact working days between two dates excluding weekends and official holidays.', icon: '🧮' },
        { title: 'Live Countdown & Calendar Export', description: 'See days remaining until the next holiday and export them to your native phone calendar.', icon: '📲' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Elegir País y Consultar Próximo Festivo', description: 'Toca la bandera superior para elegir tu país (queda guardado) y ver la cuenta regresiva.' },
        { step: 2, title: 'Filtrar Puentes o Calcular Días Hábiles', description: 'Activa "Solo Puentes" o abre la calculadora de días hábiles para fechas laborales.' },
        { step: 3, title: 'Exportar al Calendario Nativo', description: 'Presiona "Exportar" para añadir los feriados a tu Google o Apple Calendar.' },
      ],
      en: [
        { step: 1, title: 'Select Country & Next Holiday', description: 'Tap the top flag to pick your country (saved automatically) and view the countdown.' },
        { step: 2, title: 'Filter Long Weekends or Business Days', description: 'Toggle "Long Weekends Only" or use the offline Business Days calculator.' },
        { step: 3, title: 'Export to Native Calendar', description: 'Tap "Export" to add national holidays to your Google or Apple Calendar.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Calendario (expo-calendar)', usage: 'Guardar los eventos feriados en el calendario personal solo si tú lo solicitas.' },
      ],
      en: [
        { name: 'Calendar (expo-calendar)', usage: 'Save holiday events to your personal calendar only when you request it.' },
      ],
    },
    technicalSpecs: [
      { label: 'Motor de Festivos', value: 'Ley Emiliani + date-holidays (CC-BY-3.0)' },
      { label: 'Utilidades', value: 'Filtro Solo Puentes + Días Hábiles' },
      { label: 'Operación', value: '100% Offline Perpetuo' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },
  // ─────────────────────────────────────────────
  // OLA 2 — PRODUCTIVIDAD & UTILIDADES (v1.0.0)
  // ─────────────────────────────────────────────
  {
    slug: 'cv-4all',
    name: 'CV 4All',
    category: 'productivity',
    iconUrl: '/icons/cv-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/cv-4all-v1.0.0/cv-4all-v1.0.0.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Creador de hojas de vida 100% ATS, carta de presentación y unión con soportes PDF sin marcas de agua.',
      en: '100% ATS-ready resume builder, cover letter studio, and PDF credential packet merger with zero watermarks.',
    },
    summary: {
      es: 'Crea múltiples perfiles de currículum en 6 plantillas (3 ATS puras + 3 modernas), analiza palabras clave de la vacante offline, guarda certificados en bóveda local y únelos con tu CV en un solo PDF.',
      en: 'Build multiple tailored resumes across 6 templates (3 pure ATS + 3 modern), run an offline job-description keyword matcher, store certificates locally, and merge them with your CV into one clean PDF.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Tus datos laborales, fotografía, diplomas y certificados viven exclusivamente en el almacenamiento privado de tu teléfono. Nunca se suben a servidores de reclutamiento ni a terceros.',
      en: 'Your work history, photo, diplomas, and certificates live strictly in your phone’s private local storage. Nothing is ever uploaded to third-party servers.',
    },
    features: {
      es: [
        { title: '6 Plantillas (3 ATS Puras + 3 Modernas)', description: 'Harvard, Tech y Executive 100% legibles por filtros ATS, más 3 diseños visuales con color editable y foto opcional.', icon: '📄' },
        { title: 'Verificador ATS y Comparador Offline', description: 'Puntaje de compatibilidad ATS, vista de texto plano real y detector de palabras clave faltantes frente a la oferta.', icon: '🎯' },
        { title: 'Carta de Presentación Guiada', description: '3 estructuras profesionales adaptables a cualquier vacante con exportación limpia a PDF.', icon: '✉️' },
        { title: 'Bóveda de Soportes y Unión en 1 PDF', description: 'Recibe certificados desde WhatsApp/Archivos (Compartir a CV 4All), ordénalos y fúndelos con tu CV usando pdf-lib.', icon: '📎' },
        { title: 'Paquetes Guardados y Backup JSON', description: 'Conserva versiones finales de tus paquetes enviados y respalda todos tus perfiles en un archivo portátil.', icon: '📦' },
      ],
      en: [
        { title: '6 Templates (3 Pure ATS + 3 Modern)', description: 'Harvard, Tech, and Executive single-column ATS formats plus 3 modern layouts with editable accent and optional photo.', icon: '📄' },
        { title: 'Offline ATS Score & Keyword Matcher', description: 'Check ATS readiness, inspect exact plain-text extraction, and match missing keywords against any job description offline.', icon: '🎯' },
        { title: 'Guided Cover Letter Studio', description: '3 proven cover letter frameworks tailored to any role with clean PDF export.', icon: '✉️' },
        { title: 'Local Supports Vault & 1-PDF Merger', description: 'Send diplomas directly via Android Share, reorder them, and merge with your resume into a single PDF using pdf-lib.', icon: '📎' },
        { title: 'Saved Packets & Portable JSON Backup', description: 'Keep final merged application packets ready to resend and back up all resume profiles anytime.', icon: '📦' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Completa tu Perfil Laboral', description: 'Agrega experiencia, educación, idiomas y habilidades; puedes duplicar perfiles para distintas vacantes.' },
        { step: 2, title: 'Elige Plantilla y Verifica ATS', description: 'Selecciona Harvard/Tech/Executive o un diseño moderno y valida el puntaje ATS antes de exportar.' },
        { step: 3, title: 'Adjunta Soportes y Exporta en 1 PDF', description: 'Comparte tus diplomas a CV 4All, selecciona cuáles incluir y genera el PDF final sin marcas de agua.' },
      ],
      en: [
        { step: 1, title: 'Fill Your Career Profile', description: 'Add experience, education, languages, and skills; duplicate profiles for different roles.' },
        { step: 2, title: 'Pick a Template & Run ATS Check', description: 'Choose Harvard/Tech/Executive or a modern design and verify ATS readiness before exporting.' },
        { step: 3, title: 'Attach Certificates & Export 1 PDF', description: 'Share diplomas into Resume 4All, select which to attach, and export a clean watermark-free PDF.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Archivos / Galería (Bajo demanda)', usage: 'Importar foto opcional o certificados PDF cuando tú lo eliges.' },
      ],
      en: [
        { name: 'Files / Gallery (On-demand)', usage: 'Import an optional profile photo or PDF certificates only when you choose them.' },
      ],
    },
    technicalSpecs: [
      { label: 'Motor PDF', value: 'expo-print + pdf-lib (Unión vectorial local)' },
      { label: 'Integración Android', value: 'Compartir a CV 4All (ACTION_SEND nativo)' },
      { label: 'Privacidad', value: '0 permisos de red · 0 marcas de agua' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },
  {
    slug: 'recetario-4all',
    name: 'Recetario 4All',
    category: 'productivity',
    iconUrl: '/icons/recetario-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/recetario-4all-v1.0.0/recetario-4all-v1.0.0.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Libro de cocina familiar offline con fotos, notas de voz, escalador de porciones y libros PDF inteligentes.',
      en: 'Offline family cookbook with multi-photos, voice memos, smart portion scaler, and smart shareable PDF books.',
    },
    summary: {
      es: 'Conserva recetas de familia con hasta 6 fotos, lista de utensilios, nota de voz de la abuela, modo cocina con pantalla siempre encendida y libros PDF editables que se reimportan en 1 toque.',
      en: 'Preserve family recipes with up to 6 photos, utensils list, voice notes, keep-awake cooking mode, and smart PDF cookbooks with embedded data for 1-tap re-import.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Tus recetas, fotos optimizadas y audios de voz se guardan localmente en tu teléfono. Cuando compartes un PDF inteligente por WhatsApp, viaja directo de dispositivo a dispositivo.',
      en: 'Your recipes, optimized photos, and voice recordings stay locally on your device. Smart PDFs shared over messaging travel directly peer-to-peer with no cloud account.',
    },
    features: {
      es: [
        { title: 'Recetas Completas + Lista Rápida de Utensilios', description: 'Hasta 6 fotos auto-optimizadas, selector desplegable de utensilios y electrodomésticos (+ entrada manual), capítulos propios y nota de voz M4A.', icon: '🎙️' },
        { title: 'Escalador Inteligente de Porciones', description: 'Ajusta porciones y recalcula automáticamente cantidades y fracciones culinarias reales (¼, ½, ¾, ⅓, ⅔).', icon: '⚖️' },
        { title: 'Modo Cocina (Pantalla Encendida)', description: 'Ingredientes marcables, pasos grandes legibles a distancia y temporizador de ancho completo sin que se apague la pantalla.', icon: '👨‍🍳' },
        { title: 'Libros PDF Familiares (3 Estilos) + Audio', description: 'Genera recetarios PDF con portada ornamental (Clásico Familiar, Botánico, Editorial), índice y reimportación 1 toque que empareja PDF + audio incluso desde WhatsApp.', icon: '📖' },
        { title: 'Importador WhatsApp y Schema.org', description: 'Pega una receta enviada por chat o JSON estructurado y conviértela en ficha ordenada al instante.', icon: '📥' },
      ],
      en: [
        { title: 'Rich Recipes + Quick Utensils Picker', description: 'Up to 6 auto-optimized photos, quick multi-select utensils & appliances list (+ manual entry), custom chapters, and M4A voice memos.', icon: '🎙️' },
        { title: 'Smart Culinary Portion Scaler', description: 'Scale servings up or down with automatic real cooking fractions (¼, ½, ¾, ⅓, ⅔).', icon: '⚖️' },
        { title: 'Keep-Awake Cooking Mode', description: 'Checkable ingredients, large step-by-step instructions, and full-width built-in timer while keeping the screen awake.', icon: '👨‍🍳' },
        { title: 'Heirloom PDF Cookbooks (3 Styles) + Audio', description: 'Build ornamental PDF cookbooks with cover and index; 1-tap re-import auto-pairs PDF + voice note even when shared via WhatsApp.', icon: '📖' },
        { title: 'WhatsApp & Schema.org Importer', description: 'Paste plain-text recipes from chats or structured JSON and turn them into clean recipe cards instantly.', icon: '📥' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Crea o Importa tus Recetas', description: 'Añade ingredientes, pasos, fotos, utensilios y una nota de voz opcional, o pega una receta desde WhatsApp.' },
        { step: 2, title: 'Cocina sin Tocar la Pantalla', description: 'Escala las porciones y abre el Modo Cocina para tachar ingredientes y usar el temporizador.' },
        { step: 3, title: 'Arma y Comparte tu Libro PDF', description: 'Selecciona tus recetas favoritas, crea el libro PDF inteligente y compártelo junto con el audio.' },
      ],
      en: [
        { step: 1, title: 'Create or Import Recipes', description: 'Add ingredients, steps, photos, utensils, and an optional voice note—or paste a recipe from chat.' },
        { step: 2, title: 'Cook Hands-Free', description: 'Scale servings and enter Cooking Mode to check off ingredients with keep-awake and timer.' },
        { step: 3, title: 'Build & Share Smart PDF Books', description: 'Pick your favorite recipes, generate a smart PDF cookbook, and share PDF + audio together.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Micrófono (Opcional)', usage: 'Grabar notas de voz locales adjuntas a tus recetas (solo cuando pulsas grabar).' },
        { name: 'Galería (Bajo demanda)', usage: 'Seleccionar fotos de tus platos para guardarlas optimizadas localmente.' },
      ],
      en: [
        { name: 'Microphone (Optional)', usage: 'Record local voice notes attached to recipes only when you tap record.' },
        { name: 'Gallery (On-demand)', usage: 'Pick dish photos to optimize and store locally.' },
      ],
    },
    technicalSpecs: [
      { label: 'Audio y PDF', value: 'expo-audio M4A + pdf-lib (JSON incrustado)' },
      { label: 'Multi-compartir', value: 'Plugin nativo ClipData (PDF + Audio)' },
      { label: 'Optimización', value: 'Compresión automática 1080px / 680px' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },
  {
    slug: 'ciclo-4all',
    name: 'Ciclo 4All',
    category: 'utilities',
    iconUrl: '/icons/ciclo-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/ciclo-4all-v1.1.0/ciclo-4all-v1.1.0.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Calendario menstrual 100% privado con simbología lunar, 9 temas inmersivos, gráficas de 6 ciclos, modo embarazo y widget 2×2.',
      en: '100% private lunar period tracker with 9 immersive color themes, 6-cycle trend charts, pregnancy mode, and 2×2 widget.',
    },
    summary: {
      es: 'Diseñada para máxima privacidad sin cuentas ni internet: onboarding de 4 pasos con proyecciones a 6 meses, 9 temas completos de color, auditoría rápida de días, hoja diaria con 25 síntomas ilustrados y 6 módulos opcionales, modo embarazo ligero, biometría + FLAG_SECURE, informe ginecológico PDF y respaldo cifrado AES-256-GCM.',
      en: 'Engineered for absolute privacy with zero accounts or internet: 4-step onboarding with 6-month projections, 9 full-surface color themes, 1-tap period auditing, daily log with 25 iconized symptoms and 6 optional modules, lightweight pregnancy mode, biometric lock + FLAG_SECURE, gynecologist PDF report, and AES-256-GCM encrypted backups.',
    },
    accountBadge: {
      es: '100% Offline • Privacidad Extrema',
      en: '100% Offline • Extreme Privacy',
    },
    accountExplanation: {
      es: 'Tus datos de salud íntima jamás salen de tu dispositivo ni se sincronizan con la nube. Incluye cifrado AES-256-GCM + PBKDF2 (120.000 iteraciones) para respaldos y botón de borrado de emergencia.',
      en: 'Your intimate health records never leave your phone or touch any cloud server. Includes AES-256-GCM + PBKDF2 (120,000 iterations) encrypted backups and an emergency wipe option.',
    },
    features: {
      es: [
        { title: 'Calendario Lunar a 6 Meses y Auditoría Rápida', description: 'Proyecta 6 meses con media luna fértil, luna llena en ovulación y día del ciclo en cada celda; ajusta días al pasado o futuro en 1 toque con "Cambiar".', icon: '🌙' },
        { title: '9 Temas Inmersivos + Modo Embarazo Ligero', description: 'Personaliza fondo, tarjetas y acentos en 9 paletas completas (incluyendo Claro/Oscuro, Rosa, Lavanda y Ciruela) o activa Modo Embarazo (semanas, trimestre y FPP).', icon: '🎨' },
        { title: 'Registro Diario Visual y Gráficas de 6 Ciclos', description: 'Tira semanal, 25 síntomas con íconos pastel, 6 módulos ocultables (agua, moco cervical, peso/temp, tests, vida sexual, autoexamen) y barras de tendencia con promedio.', icon: '📊' },
        { title: 'Privacidad Real (Biometría + FLAG_SECURE + AES-256)', description: 'Bloqueo con huella/PIN, bloqueo de capturas, respaldo local cifrado AES-256-GCM y widget 2×2 100% discreto.', icon: '🛡️' },
        { title: 'Informe Clínico PDF para Ginecología', description: 'Exporta un resumen médico limpio con ciclos, fase lútea, síntomas frecuentes, vitales y notas listo para consulta.', icon: '🩺' },
      ],
      en: [
        { title: '6-Month Lunar Calendar & 1-Tap Period Audit', description: 'Projects 6 months with crescent fertile markers, glowing full moon ovulation peak, and cycle-day numbers; adjust past or future days effortlessly.', icon: '🌙' },
        { title: '9 Full-Surface Color Themes + Pregnancy Mode', description: 'Customize page background, cards, and accents across 9 complete themes (Light/Dark, Rose, Lavender, Plum, Sky, Coral, Sage) or switch to lightweight Pregnancy Mode.', icon: '🎨' },
        { title: 'Visual Daily Log & 6-Cycle Trend Charts', description: 'Weekly strip, 25 iconized symptoms, 6 toggleable modules (water, cervical mucus, weight/temp, tests, intimacy, breast exam), and bar charts with average line.', icon: '📊' },
        { title: 'True Privacy (Biometrics + FLAG_SECURE + AES-256)', description: 'Fingerprint/PIN lock, screenshot blocking, AES-256-GCM encrypted local backups, and a 100% discreet 2×2 widget.', icon: '🛡️' },
        { title: 'Clinical Gynecologist PDF Report', description: 'Export a clean medical summary with cycle lengths, luteal phase, top symptoms, vitals, and notes for doctor visits.', icon: '🩺' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Configura tu Ciclo en 4 Pasos', description: 'Indica duración habitual de período, ciclo y última fecha para ver el calendario proyectado a 6 meses al instante.' },
        { step: 2, title: 'Personaliza Tema, Módulos y Registra tu Día', description: 'Elige tu paleta de color en Ajustes, usa "¿Cómo te sientes hoy?" o "Cambiar" para ajustar días con un toque.' },
        { step: 3, title: 'Consulta Tendencias o Exporta tu Informe PDF', description: 'Revisa las gráficas de tus últimos 6 ciclos, activa Modo Embarazo si lo necesitas o exporta tu PDF médico / respaldo AES-256.' },
      ],
      en: [
        { step: 1, title: '4-Step Guided Onboarding', description: 'Set your typical period length, cycle length, and last start date to project the next 6 months immediately.' },
        { step: 2, title: 'Pick Your Theme & Log Your Day', description: 'Choose from 9 full color themes in Settings, log symptoms/water/vitals in Today, or tap Edit to adjust period days.' },
        { step: 3, title: 'Review Charts or Export Clinical PDF', description: 'Inspect 6-cycle bar charts, switch to Pregnancy Mode when needed, or export your gynecologist PDF / AES-256 backup.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Notificaciones Locales (Opcional)', usage: 'Mostrar recordatorios locales neutros con AlarmManager si tú los activas.' },
        { name: 'Biometría (Opcional)', usage: 'Desbloquear la app localmente con huella o PIN.' },
      ],
      en: [
        { name: 'Local Notifications (Optional)', usage: 'Display neutral local AlarmManager reminders only if you enable them.' },
        { name: 'Biometrics (Optional)', usage: 'Unlock the app locally with fingerprint or PIN.' },
      ],
    },
    technicalSpecs: [
      { label: 'Cifrado Backup', value: 'AES-256-GCM + PBKDF2-HMAC-SHA256 (120k)' },
      { label: 'Widget Nativo', value: '2×2 Discreto (Kotlin 0-KB)' },
      { label: 'Personalización', value: '9 Temas Completos + Modo Embarazo' },
      { label: 'Protección UI', value: 'Biometría + FLAG_SECURE + 0 INTERNET' },
    ],
  },
  {
    slug: 'medicinas-4all',
    name: 'Medicinas 4All',
    category: 'utilities',
    iconUrl: '/icons/medicinas-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/medicinas-4all-v1.0.0/medicinas-4all-v1.0.0.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Control familiar de medicamentos, Modo Mayor, formato 12h/24h, citas/exámenes, bóveda PDF y 2 widgets scrolleables (4×2 y 5×3).',
      en: 'Family medication tracker with Senior Mode, 12h/24h time format, appointments/exams, medical PDF vault, and 2 scrollable widgets (4×2 & 5×3).',
    },
    summary: {
      es: 'Organiza tomas de toda tu familia sin internet: calculadora "Comienza ya" (ej. 30 pastillas cada 4h), Modo Adulto Mayor con botones gigantes, horario 12h AM/PM o 24h, citas médicas, archivo de recetas PDF y 2 widgets scrolleables (4×2 y 5×3).',
      en: 'Manage medications for your whole family offline: "Start Now" interval auto-scheduler, giant-button Senior Mode, 12h AM/PM or 24h clock, appointments & lab exams, medical PDF vault, and 2 scrollable widgets (4×2 & 5×3).',
    },
    accountBadge: {
      es: '100% Offline • Salud Familiar Privada',
      en: '100% Offline • Private Family Health',
    },
    accountExplanation: {
      es: 'Los perfiles clínicos, medicamentos, recetas y exámenes de tu familia se almacenan exclusivamente en tu teléfono con bloqueo biométrico, FLAG_SECURE y respaldo cifrado AES-256-GCM.',
      en: 'Your family’s clinical profiles, medications, prescriptions, and lab results stay strictly on your phone with biometric lock, FLAG_SECURE, and AES-256-GCM encrypted backups.',
    },
    features: {
      es: [
        { title: 'Multipaís / Multi-Paciente + Hoja Clínica', description: 'Perfiles ilimitados con foto, RH, EPS/seguro, alergias, médico tratante, contacto de emergencia y Tarjeta PDF.', icon: '👨‍👩‍👧‍👦' },
        { title: 'Programador "Comienza Ya" + Inventario', description: 'Ingresa ej. 30 pastillas cada 4 horas y organiza automáticamente todos los horarios, alarmas locales y alerta de stock bajo.', icon: '⏰' },
        { title: 'Modo Adulto Mayor (A+), 12h/24h y 2 Widgets', description: 'Botones gigantes (YA LA TOMÉ / +15 MIN), horario 12h AM/PM o 24h, guía visual de pastilla y 2 widgets scrolleables (4×2 y 5×3) con citas de la semana.', icon: '💊' },
        { title: 'Citas Médicas y Exámenes con Alertas', description: 'Registra citas y laboratorios con notas de preparación (ej. ayuno) y recordatorios previos por AlarmManager.', icon: '📅' },
        { title: 'Bóveda de Recetas y Exámenes PDF', description: 'Comparte recetas desde WhatsApp/EPS directo a Medicinas 4All (carpeta general o por paciente) sin perderlas al limpiar Descargas.', icon: '📁' },
      ],
      en: [
        { title: 'Unlimited Family Profiles + Clinical Card', description: 'Optional photo, blood type, insurance, allergies, doctor, emergency contact, and printable Emergency PDF Card.', icon: '👨‍👩‍👧‍👦' },
        { title: '"Start Now" Auto-Scheduler + Stock Counter', description: 'Enter e.g. 30 pills every 4 hours to auto-build all times, local AlarmManager alerts, and low-stock warnings.', icon: '⏰' },
        { title: 'Senior Mode (A+), 12h/24h & 2 Scrollable Widgets', description: 'Giant TAKEN / +15 MIN buttons, 12h AM/PM or 24h toggle, pill visual aid, and 2 scrollable home widgets (4×2 & 5×3) with weekly appointments.', icon: '💊' },
        { title: 'Appointments & Lab Exams with Alerts', description: 'Track visits and lab tests with prep notes (e.g. fasting) and local advance reminders.', icon: '📅' },
        { title: 'Medical Document Vault (Share-To PDF)', description: 'Share prescriptions and lab PDFs directly from WhatsApp/Files into Unassigned or a patient’s private local folder.', icon: '📁' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Crea los Perfiles de tu Familia', description: 'Añade pacientes (tú, mamá, papá, hijos) y completa opcionalmente su hoja clínica de emergencia.' },
        { step: 2, title: 'Programa Medicinas o Citas en Segundos', description: 'Usa "Comienza ya" (cantidad + cada cuántas horas) o horario fijo; añade el widget 4×2 a tu pantalla de inicio.' },
        { step: 3, title: 'Guarda Recetas y Exámenes PDF', description: 'Comparte cualquier PDF médico a Medicinas 4All y asígnalo en 1 toque al paciente correspondiente.' },
      ],
      en: [
        { step: 1, title: 'Create Family Profiles', description: 'Add patients and optionally fill in their emergency clinical profile.' },
        { step: 2, title: 'Schedule Meds & Add the 4×2 Widget', description: 'Use "Start Now" (pill count + interval) or fixed times, and place the 4×2 widget on your home screen.' },
        { step: 3, title: 'Store Prescriptions & Lab PDFs', description: 'Share any medical PDF into Meds 4All and assign it to the right patient in 1 tap.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Alarmas y Notificaciones Locales', usage: 'Disparar recordatorios locales puntuales de tomas y citas sin internet.' },
        { name: 'Biometría (Opcional)', usage: 'Proteger historiales y activar modo discreto en el widget.' },
      ],
      en: [
        { name: 'Local Alarms & Notifications', usage: 'Fire punctual local medication and appointment alerts offline.' },
        { name: 'Biometrics (Optional)', usage: 'Lock medical records and enable discreet widget mode.' },
      ],
    },
    technicalSpecs: [
      { label: 'Alarmas & Share', value: 'AlarmManager + ACTION_SEND nativo Kotlin' },
      { label: 'Widgets Nativos', value: '2 Scrolleables: 4×2 Compacto y 5×3 Grande (12h/24h)' },
      { label: 'Cifrado Backup', value: 'AES-256-GCM + PBKDF2-HMAC-SHA256 (120k)' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },
  {
    slug: 'estudio-4all',
    name: 'Estudio 4All',
    category: 'utilities',
    iconUrl: '/icons/estudio-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/estudio-4all-v1.0.0/estudio-4all-v1.0.0.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Editor de fotos por GPU OpenGL ES 2.0: 92 filtros Split-Tone, Modo Belleza bilateral, stickers/textos girables y 0 marcas de agua.',
      en: 'OpenGL ES 2.0 GPU photo editor: 92 split-tone filters, bilateral beauty mode, rotatable stickers/text, and zero watermarks.',
    },
    summary: {
      es: 'Edita fotografías con fluidez en cualquier Android: motor GPU nativo persistente en Kotlin/GLSL con 92 filtros recalibrados, Modo Belleza bilateral YCbCr (13 taps), sliders táctiles, stickers y textos arrastrables/escalables/girables con exportación 1:1 y cero parpadeo.',
      en: 'Edit photos smoothly on any Android device: persistent Kotlin/OpenGL ES 2.0 shader engine with 92 split-tone filters, 13-tap YCbCr bilateral beauty mode, touch sliders, draggable/resizable/rotatable stickers & text with 1:1 export, and zero-flicker preview.',
    },
    accountBadge: {
      es: '100% Offline • Sin Marcas de Agua',
      en: '100% Offline • Zero Watermarks',
    },
    accountExplanation: {
      es: 'Todo el procesamiento de color, filtros y retoque se ejecuta en la GPU local de tu teléfono. Tus fotos nunca se suben a la nube y se exportan limpias a Pictures/Estudio 4All.',
      en: 'All color grading, filters, and retouching run strictly on your device’s local GPU. Your photos never touch the cloud and export cleanly to Pictures/Estudio 4All.',
    },
    features: {
      es: [
        { title: 'Motor GPU OpenGL ES 2.0 (Cero Parpadeo)', description: 'Contexto EGL persistente en hilo dedicado con doble buffer (antes/después instantáneo en 0 ms) y exportación hasta 4096 px.', icon: '⚡' },
        { title: '92 Filtros Split-Tone y Mis Recetas', description: 'Colecciones Retrato, 35mm, Cine, Comida, Viajes, B&N, Pastel y Clásicos con split-toning real, curva S y recetas propias.', icon: '🎨' },
        { title: 'Modo Belleza Bilateral + Sliders Táctiles', description: 'Detección de piel YCbCr y filtro bilateral de 13 taps para suavizar poros/imperfecciones e iluminar rostro sin borrar ojos ni cabello.', icon: '✨' },
        { title: 'Stickers SVG y Texto Interactivos (1:1)', description: 'Mueve, agranda, gira y borra con × sobre la foto; exportación nativa por AndroidX PathParser con posición, tamaño y ángulo exactos.', icon: '🖼️' },
        { title: 'Antes/Después y Deshacer/Rehacer Total', description: 'Comparación instantánea sin parpadeo e historial completo de Deshacer/Rehacer para filtros, ajustes, stickers y frases.', icon: '🔄' },
      ],
      en: [
        { title: 'OpenGL ES 2.0 GPU Engine (Zero Flicker)', description: 'Warm persistent EGL context with double-buffered 0 ms Before/After toggle and full-resolution export up to 4096 px.', icon: '⚡' },
        { title: '92 Split-Tone Filters & Saved Recipes', description: 'Portrait, 35mm, Cinema, Food, Travel, B&W, Pastel, and Classic collections with true split-toning, film S-curve, and custom recipes.', icon: '🎨' },
        { title: 'Bilateral Beauty Mode + Touch Sliders', description: '13-tap YCbCr skin-aware bilateral smoothing reduces blemishes/pores and brightens skin while keeping eyes and hair crisp.', icon: '✨' },
        { title: 'Interactive SVG Stickers & Text (1:1 Export)', description: 'Drag, resize, rotate, and 1-tap × delete directly on the photo; native AndroidX PathParser export matches preview 1:1.', icon: '🖼️' },
        { title: 'Instant Compare & Full Undo/Redo', description: 'Flicker-free Before/After compare and full Undo/Redo history covering filters, adjustments, stickers, and text.', icon: '🔄' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Elige una Foto de tu Galería', description: 'Abre cualquier fotografía; el motor GPU carga una vista previa fluida de 1080 px al instante.' },
        { step: 2, title: 'Aplica Filtros, Ajustes Pro o Stickers', description: 'Explora los 80 filtros, ajusta luz/color/retoque natural o añade texto, marcos y mosaico de privacidad.' },
        { step: 3, title: 'Exporta en Alta Resolución sin Marcas', description: 'Guarda directamente en Pictures/Estudio 4All a máxima calidad (hasta 4096 px) sin marcas de agua.' },
      ],
      en: [
        { step: 1, title: 'Pick a Photo from Your Gallery', description: 'Open any image; the GPU engine generates a smooth 1080 px live preview immediately.' },
        { step: 2, title: 'Apply Filters, Pro Sliders & Overlays', description: 'Browse 80 filters, dial in Pro sliders or natural retouch, and add stickers, text, frames, or privacy mosaic.' },
        { step: 3, title: 'Export Full-Res with Zero Watermarks', description: 'Save straight to Pictures/Estudio 4All at full quality (up to 4096 px) completely clean.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Galería (Solo escritura al guardar)', usage: 'Guardar la foto editada en Pictures/Estudio 4All mediante MediaStore.' },
      ],
      en: [
        { name: 'Gallery (Write-only on save)', usage: 'Save your edited photo to Pictures/Estudio 4All via MediaStore.' },
      ],
    },
    technicalSpecs: [
      { label: 'Motor Gráfico', value: 'Kotlin + OpenGL ES 2.0 (GLSL single-pass)' },
      { label: 'Catálogo', value: '92 filtros Split-Tone + Belleza 13-tap + 8 packs SVG' },
      { label: 'Exportación', value: 'MediaStore hasta 4096 px · 0 marcas de agua' },
      { label: 'Cuentas / Nube', value: 'Ninguna (100% Offline)' },
    ],
  },
  {
    slug: 'videos-ligeros-4all',
    name: 'Videos Ligeros 4All',
    category: 'utilities',
    iconUrl: '/icons/videos-ligeros-4all.png',
    apkUrl: 'https://github.com/RedStabros/apps-4all/releases/download/videos-ligeros-4all-v1.0.0/videos-ligeros-4all-v1.0.0.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Comprime, recorta y convierte videos a MP4, HEVC (-40%) o audio M4A hasta 80% más ligeros en 3 toques.',
      en: 'Compress, trim, and convert videos to MP4, HEVC (-40%), or M4A audio up to 80% lighter in 3 taps.',
    },
    summary: {
      es: 'Reduce drásticamente el peso de tus videos manteniendo la nitidez gracias a AndroidX Media3 por hardware. Incluye perfiles Ligero/Balanceado/Alta, 480p/720p/1080p/Original, recorte rápido, extracción de audio M4A e historial con acciones directas.',
      en: 'Dramatically shrink video size while preserving clarity via hardware-accelerated AndroidX Media3. Includes Light/Balanced/High profiles, 480p/720p/1080p/Original, quick trim, M4A audio extraction, and direct history actions.',
    },
    accountBadge: {
      es: '100% Offline • Sin Cuentas',
      en: '100% Offline • No Accounts',
    },
    accountExplanation: {
      es: 'Toda la compresión se ejecuta en el procesador de video de tu teléfono (MediaCodec). Tus videos nunca se suben a servidores externos y se guardan directo en Movies/Videos Ligeros 4All.',
      en: 'All compression runs locally on your phone’s hardware video encoder (MediaCodec). Your videos never leave your device and save straight to Movies/Videos Ligeros 4All.',
    },
    features: {
      es: [
        { title: 'Hasta -80% de Peso por Hardware', description: 'Motor nativo AndroidX Media3 Transformer con perfiles Ligero, Balanceado y Alta, resoluciones 480p/720p/1080p/Original y estimador de tamaño en vivo.', icon: '⚡' },
        { title: 'MP4 H.264, HEVC (H.265) y Audio M4A', description: 'Elige compatibilidad universal (H.264), ahorro extra del 40% con HEVC o extrae solo el audio en M4A hacia Music/Videos Ligeros 4All.', icon: '🎞️' },
        { title: 'Recorte Rápido y Silenciado', description: 'Recorta el inicio o final del clip con botones de precisión (±1s / ±5s) y silencia el audio si deseas aún menos peso.', icon: '✂️' },
        { title: 'Historial Inteligente con Acciones', description: 'Reproduce o comparte tus videos comprimidos directo desde el historial, con detección automática si fueron borrados o movidos.', icon: '📂' },
        { title: 'Blindado para Videos Largos', description: 'Mantiene la pantalla activa al procesar y verifica espacio libre en disco (StatFs) antes de comenzar.', icon: '🛡️' },
      ],
      en: [
        { title: 'Up to 80% Smaller via Hardware', description: 'Native AndroidX Media3 Transformer with Light, Balanced, and High profiles, 480p/720p/1080p/Original, and live size estimator.', icon: '⚡' },
        { title: 'MP4 H.264, HEVC (H.265) & M4A Audio', description: 'Choose universal compatibility (H.264), 40% extra savings with HEVC, or extract pure M4A audio into Music/Videos Ligeros 4All.', icon: '🎞️' },
        { title: 'Quick Trim & Audio Mute', description: 'Trim start and end with ±1s / ±5s precision buttons and optionally mute audio for maximum compression.', icon: '✂️' },
        { title: 'Smart History with Actions', description: 'Open or share compressed files right from history, with automatic detection if a file was deleted or moved.', icon: '📂' },
        { title: 'Hardened for Long Videos', description: 'Keeps screen awake during encoding and checks free disk space (StatFs) before starting.', icon: '🛡️' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Elige tu Video', description: 'Toca para abrir el selector nativo de galería (0 permisos invasivos) y ver peso y duración reales.' },
        { step: 2, title: 'Ajusta Formato, Peso y Recorte', description: 'Elige MP4, HEVC o M4A, calidad y resolución, y recorta tramos si lo necesitas.' },
        { step: 3, title: 'Comprime, Guarda y Comparte', description: 'Compara el ahorro Antes vs Después, guarda en Galería en 1 toque o comparte directo por WhatsApp.' },
      ],
      en: [
        { step: 1, title: 'Pick Your Video', description: 'Tap to open the native gallery picker (zero intrusive storage permissions) and inspect size and duration.' },
        { step: 2, title: 'Choose Format, Quality & Trim', description: 'Select MP4, HEVC, or M4A, pick compression level and resolution, and optionally trim.' },
        { step: 3, title: 'Compress, Save & Share', description: 'Compare Before vs After savings, save to Gallery in 1 tap, or share straight to WhatsApp.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Almacenamiento (MediaStore Write-Only)', usage: 'Guardar videos comprimidos o audios M4A en Movies / Music sin permisos invasivos.' },
      ],
      en: [
        { name: 'Storage (MediaStore Write-Only)', usage: 'Save compressed videos or M4A audio into Movies / Music without broad read permissions.' },
      ],
    },
    technicalSpecs: [
      { label: 'Motor Video', value: 'Kotlin + AndroidX Media3 Transformer (Hardware MediaCodec)' },
      { label: 'Formatos', value: 'MP4 (H.264) · MP4 (HEVC/H.265) · M4A (AAC)' },
      { label: 'Protecciones', value: 'StatFs Storage Guard + Keep-Screen-On' },
      { label: 'Permisos de Red', value: '0 (INTERNET bloqueado en manifiesto)' },
    ],
  },
  {
    slug: 'video-4all',
    name: 'Video 4All',
    category: 'utilities',
    iconUrl: '/icons/video-4all.png',
    apkUrl: 'https://github.com/RedStabros/video-4all/releases/download/v1.0.0/video-4all-v1.0.0.apk',
    hasAccountOption: false,
    tagline: {
      es: 'Editor de video multipista por GPU Media3 para redes sociales: 92 filtros, curvas de velocidad, PIP, SRT, voz en off y compresión HEVC.',
      en: 'Multi-track Media3 GPU social video editor: 92 filters, speed ramps, PIP, SRT subtitles, voiceover, and HEVC compression.',
    },
    summary: {
      es: 'Edita Reels, TikToks y Shorts 100% offline sin marcas de agua. Incluye preview TextureView en vivo (rotar, espejo, transiciones y pantalla completa), gestor de capas arrastrable con Z-order, 92 filtros GPU, importador .srt, voz en off sincronizada y exportación flexible en 480p/720p/1080p, H.264, HEVC o audio M4A.',
      en: 'Edit Reels, TikToks, and Shorts 100% offline with zero watermarks. Features live TextureView preview (rotate, mirror, animated transitions, fullscreen), draggable Z-order layers manager, 92 GPU filters, .srt importer, synced voiceover, and flexible 480p/720p/1080p, H.264, HEVC, or M4A export.',
    },
    accountBadge: {
      es: '100% Offline • Sin Marcas de Agua',
      en: '100% Offline • Zero Watermarks',
    },
    accountExplanation: {
      es: 'Todo el renderizado multipista, shaders GPU y exportación ocurre en tu dispositivo mediante AndroidX Media3 (Apache 2.0). Tus proyectos se guardan localmente con respaldo atómico .bak y nunca salen de tu teléfono.',
      en: 'All multi-track rendering, GPU shaders, and exports run on-device via AndroidX Media3 (Apache 2.0). Your projects are saved locally with atomic .bak backups and never leave your phone.',
    },
    features: {
      es: [
        { title: 'Edición Multipista GPU (AndroidX Media3)', description: 'Corta, divide, duplica, congela fotogramas, rota, refleja en espejo, aplica transiciones GPU y ajusta curvas de velocidad sin marcas de agua.', icon: '🎬' },
        { title: '92 Filtros Split-Tone y Capas con Z-Order', description: 'Controla jerarquía de clips, textos, stickers vectoriales SVG, PIP y subtítulos .srt desde un gestor de pistas arrastrable.', icon: '🎨' },
        { title: 'Voz en Off, Música y Preview Pantalla Completa', description: 'Graba voz en off o extrae audio de videos, ajusta mezcla en vivo y revisa todo en pantalla completa con TextureView.', icon: '🎙️' },
        { title: 'Exportación Pro y Compresión Integrada', description: 'Exporta en 480p/720p/1080p a 30/60 FPS, calidad Alta/Balanceada/Ligera, MP4 H.264, HEVC (-40%) o solo audio M4A.', icon: '⚡' },
        { title: 'Blindado para Proyectos Largos', description: 'Guardado atómico con copia .bak, detección de archivos faltantes, reciclado de bitmaps, StatFs y pantalla siempre activa al exportar.', icon: '🛡️' },
      ],
      en: [
        { title: 'Multi-Track GPU Editing (AndroidX Media3)', description: 'Trim, split, duplicate, freeze-frame, rotate, mirror, apply GPU transitions, and dial speed ramps with zero watermarks.', icon: '🎬' },
        { title: '92 Split-Tone Filters & Z-Order Layers', description: 'Manage clips, text, vector SVG stickers, PIP, and .srt subtitles from a draggable multi-track layers manager.', icon: '🎨' },
        { title: 'Voiceover, Music & Fullscreen Preview', description: 'Record voiceovers or extract audio from videos, mix levels live, and review everything fullscreen on TextureView.', icon: '🎙️' },
        { title: 'Pro Export & Built-in Compression', description: 'Export in 480p/720p/1080p at 30/60 FPS, High/Balanced/Light bitrate, MP4 H.264, HEVC (-40%), or M4A audio-only.', icon: '⚡' },
        { title: 'Hardened for Long Projects', description: 'Atomic .bak project storage, missing-media detection, overlay bitmap recycling, StatFs disk guard, and keep-screen-on export.', icon: '🛡️' },
      ],
    },
    manualSteps: {
      es: [
        { step: 1, title: 'Crea un Proyecto y Formato', description: 'Elige 9:16, 4:5, 1:1 o 16:9 e importa tus clips y fotos desde tu galería.' },
        { step: 2, title: 'Edita Clips, Audio, Filtros y Capas', description: 'Ajusta cortes, filtros GPU, textos, stickers, voz en off y el orden de tus capas.' },
        { step: 3, title: 'Exporta en tu Calidad Ideal', description: 'Elige resolución, FPS y formato (H.264, HEVC o M4A) y guarda directo en Movies/Video 4All.' },
      ],
      en: [
        { step: 1, title: 'Create a Project & Aspect Ratio', description: 'Pick 9:16, 4:5, 1:1, or 16:9 and import your video clips and photos from gallery.' },
        { step: 2, title: 'Edit Clips, Audio, Filters & Layers', description: 'Fine-tune trims, GPU filters, text, stickers, voiceovers, and layer hierarchy.' },
        { step: 3, title: 'Export in Your Ideal Format', description: 'Pick resolution, FPS, and format (H.264, HEVC, or M4A) and save straight to Movies/Video 4All.' },
      ],
    },
    permissions: {
      es: [
        { name: 'Cámara y Micrófono (Opcionales)', usage: 'Grabar voz en off o capturar clips cuando tú lo solicites.' },
        { name: 'Galería (MediaStore)', usage: 'Importar clips y guardar tus videos exportados en Movies/Video 4All.' },
      ],
      en: [
        { name: 'Camera & Microphone (Optional)', usage: 'Record voiceovers or capture clips only when requested.' },
        { name: 'Gallery (MediaStore)', usage: 'Import clips and save exported videos to Movies/Video 4All.' },
      ],
    },
    technicalSpecs: [
      { label: 'Motor Video', value: 'Kotlin + AndroidX Media3 Transformer + OpenGL ES' },
      { label: 'Repositorio', value: 'github.com/RedStabros/video-4all (Dedicado)' },
      { label: 'Exportación', value: '480p/720p/1080p · H.264 / HEVC / M4A' },
      { label: 'Permisos de Red', value: '0 (INTERNET bloqueado en manifiesto)' },
    ],
  },
];
