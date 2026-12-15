// appTranslations8.ts — Localized titles, taglines, summaries, and UI copy for the 8 priority SEO languages
// (en, es, pt, de, fr, it, hi, id)

export const PRIORITY_8_LOCALES = ['en', 'es', 'pt', 'de', 'fr', 'it', 'hi', 'id'] as const;
export type PriorityLocale = (typeof PRIORITY_8_LOCALES)[number];

export interface LocalizedAppCopy {
  name?: string;
  tagline: string;
  summary: string;
}

export const EXTRA_APP_COPY: Record<string, Partial<Record<Exclude<PriorityLocale, 'en' | 'es'>, LocalizedAppCopy>>> = {
  'apuntes-4all': {
    pt: {
      tagline: 'Bloco de notas ultrarrápido com cofre privado criptografado, Markdown e listas.',
      summary: 'Crie notas em Markdown, anexe fotos locais, organize tarefas e proteja notas sigilosas com criptografia AES-256-GCM e biometria, 100% offline.',
    },
    de: {
      tagline: 'Ultraschneller Notizblock mit verschlüsseltem Tresor, Markdown und Checklisten.',
      summary: 'Erstelle Markdown-Notizen, hänge lokale Fotos an, verwalte Aufgabenlisten und schütze private Einträge mit AES-256-GCM und Biometrie, 100% offline.',
    },
    fr: {
      tagline: 'Bloc-notes ultra-rapide avec coffre privé chiffré, Markdown et listes de tâches.',
      summary: 'Rédigez en Markdown, ajoutez des photos locales, créez des listes et protégez vos notes confidentielles par chiffrement AES-256-GCM et biométrie, 100% hors ligne.',
    },
    it: {
      tagline: 'Blocco note ultraveloce con cassaforte cifrata, Markdown e liste di controllo.',
      summary: 'Scrivi note in Markdown, allega foto locali, crea checklist e proteggi le note riservate con cifratura AES-256-GCM e biometria, 100% offline.',
    },
    hi: {
      name: 'Notes 4All',
      tagline: 'एन्क्रिप्टेड प्राइवेट वॉल्ट, Markdown और चेकलिस्ट के साथ तेज़ ऑफ़लाइन नोटपैड।',
      summary: 'Markdown नोट्स लिखें, लोकल फ़ोटो जोड़ें, टू-डू लिस्ट बनाएँ और AES-256-GCM एन्क्रिप्शन व बायोमेट्रिक्स से निजी नोट्स सुरक्षित रखें, 100% ऑफ़लाइन।',
    },
    id: {
      name: 'Catatan 4All',
      tagline: 'Buku catatan cepat dengan brankas terenkripsi, Markdown, dan daftar tugas.',
      summary: 'Tulis catatan Markdown, lampirkan foto lokal, buat daftar periksa, dan kunci catatan rahasia dengan enkripsi AES-256-GCM serta biometrik, 100% offline.',
    },
  },
  'seguridad-4all': {
    pt: {
      tagline: 'Gerador de senhas criptográfico e cofre local protegido por AES-256-GCM e biometria.',
      summary: 'Gere senhas fortes com entropia real, armazene credenciais offline no Android Keystore e exporte backups criptografados com PBKDF2.',
    },
    de: {
      tagline: 'Kryptografischer Passwort-Generator und lokaler Tresor mit AES-256-GCM & Biometrie.',
      summary: 'Erzeuge starke Passwörter lokal, speichere Zugangsdaten verschlüsselt im Android Keystore und erstelle geschützte PBKDF2-Backups – 100% offline.',
    },
    fr: {
      tagline: 'Générateur de mots de passe et coffre local chiffré AES-256-GCM avec biométrie.',
      summary: 'Créez des mots de passe robustes, stockez vos identifiants localement via Android Keystore et exportez des sauvegardes chiffrées PBKDF2, 100% hors ligne.',
    },
    it: {
      tagline: 'Generatore di password crittografico e vault locale con AES-256-GCM e biometria.',
      summary: 'Genera password sicure offline, custodisci le credenziali in Android Keystore ed esporta backup cifrati PBKDF2 senza server esterni.',
    },
    hi: {
      name: 'Vault 4All',
      tagline: 'AES-256-GCM और बायोमेट्रिक्स से सुरक्षित ऑफ़लाइन पासवर्ड जनरेटर और वॉल्ट।',
      summary: 'मजबूत पासवर्ड बनाएँ, Android Keystore में पासवर्ड सुरक्षित रखें और एन्क्रिप्टेड PBKDF2 बैकअप एक्सपोर्ट करें, बिना इंटरनेट या अकाउंट के।',
    },
    id: {
      name: 'Brankas 4All',
      tagline: 'Pembuat kata sandi kriptografis dan brankas lokal AES-256-GCM dengan biometrik.',
      summary: 'Buat kata sandi kuat secara lokal, simpan kredensial di Android Keystore, dan ekspor cadangan terenkripsi PBKDF2 tanpa cloud, 100% offline.',
    },
  },
  'pdf-4all': {
    pt: {
      tagline: 'Leitor PDF nativo, scanner de câmera e ferramentas para unir, dividir e comprimir.',
      summary: 'Abra PDFs direto do WhatsApp, digitalize documentos com a câmera, una, divida, gire, reordene páginas e aplique marcas d’água 100% offline.',
    },
    de: {
      tagline: 'Nativer PDF-Reader, Dokumentenscanner sowie Werkzeuge zum Zusammenfügen & Teilen.',
      summary: 'Öffne PDFs direkt aus WhatsApp, scanne Dokumente per Kamera, füge Dateien zusammen, teile, drehe, sortiere oder komprimiere PDFs 100% offline.',
    },
    fr: {
      tagline: 'Lecteur PDF natif, scanner caméra et outils pour fusionner, diviser et compresser.',
      summary: 'Ouvrez vos PDF depuis WhatsApp, numérisez des documents, fusionnez, divisez, pivotez, réorganisez les pages et ajoutez un filigrane 100% hors ligne.',
    },
    it: {
      tagline: 'Lettore PDF nativo, scanner fotocamera e strumenti per unire, dividere e comprimere.',
      summary: 'Apri PDF da WhatsApp, scansiona documenti con la fotocamera, unisci, dividi, ruota, riordina pagine e aggiungi filigrane 100% offline.',
    },
    hi: {
      name: 'PDF 4All',
      tagline: 'नेटिव PDF रीडर, कैमरा स्कैनर और मर्ज, स्प्लिट व कंप्रेस टूल्स।',
      summary: 'WhatsApp से सीधे PDF खोलें, दस्तावेज़ स्कैन करें, पेज जोड़ें, विभाजित करें, घुमाएँ और वॉटरमार्क लगाएँ — 100% ऑफ़लाइन और बिना विज्ञापन।',
    },
    id: {
      name: 'PDF 4All',
      tagline: 'Pembaca PDF native, pemindai kamera, serta alat gabung, pisah, dan kompres.',
      summary: 'Buka PDF langsung dari WhatsApp, pindai dokumen, gabungkan, pisahkan, putar, urutkan halaman, dan beri tanda air 100% offline.',
    },
  },
  'docs-4all': {
    pt: {
      tagline: 'Visualizador leve de Word (.docx), Excel (.xlsx), CSV e Markdown com exportação PDF.',
      summary: 'Abra planilhas e documentos direto de outros apps, pesquise texto, alterne abas do Excel e exporte para PDF limpo 100% offline.',
    },
    de: {
      tagline: 'Leichter Viewer für Word (.docx), Excel (.xlsx), CSV & Markdown mit PDF-Export.',
      summary: 'Öffne Dokumente direkt aus anderen Apps, durchsuche Inhalte, wechsle Excel-Tabellenblätter und exportiere als PDF – 100% offline.',
    },
    fr: {
      tagline: 'Visionneuse légère Word (.docx), Excel (.xlsx), CSV et Markdown avec export PDF.',
      summary: 'Ouvrez vos fichiers depuis WhatsApp ou vos dossiers, recherchez du texte, parcourez les feuilles Excel et exportez en PDF 100% hors ligne.',
    },
    it: {
      tagline: 'Visualizzatore leggero Word (.docx), Excel (.xlsx), CSV e Markdown con export PDF.',
      summary: 'Apri documenti direttamente da altre app, cerca testo, cambia fogli Excel ed esporta in PDF pulito 100% offline.',
    },
    hi: {
      name: 'Docs 4All',
      tagline: 'PDF एक्सपोर्ट के साथ हल्का Word (.docx), Excel (.xlsx), CSV और Markdown व्यूअर।',
      summary: 'बिना इंटरनेट के दस्तावेज़ और स्प्रेडशीट खोलें, टेक्स्ट खोजें, Excel शीट बदलें और साफ़ PDF में एक्सपोर्ट करें।',
    },
    id: {
      name: 'Docs 4All',
      tagline: 'Penampil ringan Word (.docx), Excel (.xlsx), CSV, dan Markdown dengan ekspor PDF.',
      summary: 'Buka dokumen langsung dari aplikasi lain, cari teks, ganti lembar Excel, dan ekspor ke PDF bersih secara 100% offline.',
    },
  },
  'notas-voz-4all': {
    pt: {
      tagline: 'Gravador de voz nítido com controle de velocidade, marcadores e organização local.',
      summary: 'Grave reuniões, aulas e ideias em áudio local de alta clareza, ajuste velocidade de reprodução e compartilhe gravações 100% offline.',
    },
    de: {
      tagline: 'Klarer Sprachrekorder mit Wiedergabegeschwindigkeit, Markierungen und Ordnern.',
      summary: 'Nimm Meetings, Vorlesungen und Ideen lokal auf, ändere das Wiedergabetempo und verwalte alle Aufnahmen 100% offline ohne Cloud.',
    },
    fr: {
      tagline: 'Enregistreur vocal clair avec contrôle de vitesse, repères et gestion locale.',
      summary: 'Enregistrez réunions, cours et idées en haute qualité locale, ajustez la vitesse de lecture et partagez vos audios 100% hors ligne.',
    },
    it: {
      tagline: 'Registratore vocale nitido con velocità regolabile, segnalibri e archivio locale.',
      summary: 'Registra riunioni, lezioni e idee localmente, modifica la velocità di riproduzione e condividi gli audio 100% offline.',
    },
    hi: {
      name: 'Voice Notes 4All',
      tagline: 'प्लेबैक स्पीड कंट्रोल और लोकल ऑर्गनाइज़ेशन के साथ साफ़ वॉइस रिकॉर्डर।',
      summary: 'मीटिंग, लेक्चर और विचार सीधे अपने फ़ोन में रिकॉर्ड करें, गति बदलें और बिना क्लाउड के 100% ऑफ़लाइन सेव करें।',
    },
    id: {
      name: 'Catatan Suara 4All',
      tagline: 'Perekam suara jernih dengan kontrol kecepatan dan penyimpanan lokal.',
      summary: 'Rekam rapat, kuliah, dan ide secara lokal dengan kualitas jelas, atur kecepatan putar, dan bagikan rekaman 100% offline.',
    },
  },
  'qr-4all': {
    pt: {
      tagline: 'Leitor e gerador de códigos QR para Wi-Fi, contatos, links e texto sem anúncios.',
      summary: 'Escaneie códigos QR instantaneamente com a câmera ou galeria, gere QR personalizados e salve na galeria 100% offline.',
    },
    de: {
      tagline: 'Werbefreier QR-Scanner & Generator für WLAN, Kontakte, Links und Text.',
      summary: 'Scanne QR-Codes sofort per Kamera oder Galerie, erstelle eigene QR-Codes für WLAN oder vCards und speichere sie 100% offline.',
    },
    fr: {
      tagline: 'Scanner et générateur de QR codes pour Wi-Fi, contacts, liens et texte sans pub.',
      summary: 'Scannez des QR codes instantanément via caméra ou galerie, créez vos propres QR et enregistrez-les 100% hors ligne.',
    },
    it: {
      tagline: 'Scanner e generatore QR per Wi-Fi, contatti, link e testo senza pubblicità.',
      summary: 'Scansiona codici QR da fotocamera o galleria, genera QR personalizzati per Wi-Fi o contatti e salvali 100% offline.',
    },
    hi: {
      name: 'QR 4All',
      tagline: 'Wi-Fi, संपर्क, लिंक और टेक्स्ट के लिए बिना विज्ञापन वाला QR स्कैनर और जनरेटर।',
      summary: 'कैमरा या गैलरी से तुरंत QR कोड स्कैन करें, कस्टम QR बनाएँ और 100% ऑफ़लाइन गैलरी में सेव करें।',
    },
    id: {
      name: 'QR 4All',
      tagline: 'Pemindai dan pembuat kode QR untuk Wi-Fi, kontak, tautan, dan teks tanpa iklan.',
      summary: 'Pindai kode QR secara instan dari kamera atau galeri, buat kode QR khusus, dan simpan ke galeri 100% offline.',
    },
  },
  'zip-4all': {
    pt: {
      tagline: 'Compactador e extrator ZIP offline com criptografia AES-256 e extração seletiva.',
      summary: 'Abra arquivos ZIP direto do WhatsApp, visualize o conteúdo antes de extrair, compacte com senha AES-256 e salve em Downloads 100% offline.',
    },
    de: {
      tagline: 'Offline-ZIP-Packer und Entpacker mit AES-256-Verschlüsselung & Einzelauswahl.',
      summary: 'Öffne ZIP-Archive direkt aus WhatsApp, prüfe Inhalte vor dem Entpacken, schütze Archive mit AES-256-Passwort und speichere sie 100% offline.',
    },
    fr: {
      tagline: 'Compresseur et extracteur ZIP hors ligne avec chiffrement AES-256 et aperçu.',
      summary: 'Ouvrez les fichiers ZIP depuis WhatsApp, choisissez les fichiers à extraire, protégez par mot de passe AES-256 et enregistrez 100% hors ligne.',
    },
    it: {
      tagline: 'Compressore ed estrattore ZIP offline con cifratura AES-256 ed estrazione selettiva.',
      summary: 'Apri archivi ZIP da WhatsApp, ispeziona i file prima di estrarli, comprimi con password AES-256 e salva in Download 100% offline.',
    },
    hi: {
      name: 'ZIP 4All',
      tagline: 'AES-256 एन्क्रिप्शन और सेलेक्टिव एक्सट्रैक्शन के साथ ऑफ़लाइन ZIP कंप्रेसर।',
      summary: 'WhatsApp से सीधे ZIP फ़ाइल खोलें, एक्सट्रैक्ट करने से पहले फ़ाइलें चुनें और AES-256 पासवर्ड के साथ सुरक्षित ZIP बनाएँ।',
    },
    id: {
      name: 'ZIP 4All',
      tagline: 'Kompresor dan ekstraktor ZIP offline dengan enkripsi AES-256 serta ekstrak selektif.',
      summary: 'Buka file ZIP langsung dari WhatsApp, pilih file sebelum mengekstrak, lindungi dengan sandi AES-256, dan simpan 100% offline.',
    },
  },
  'fotos-ligeras-4all': {
    pt: {
      tagline: 'Compressor e conversor de fotos em lote (JPG, PNG, WebP) 100% local no dispositivo.',
      summary: 'Reduza o tamanho de fotos em até 80% sem perda visual perceptível, ajuste resolução e economize espaço na galeria 100% offline.',
    },
    de: {
      tagline: 'Lokaler Stapel-Fotokompressor & Konverter (JPG, PNG, WebP) ohne Cloud-Upload.',
      summary: 'Verkleinere Fotos um bis zu 80% bei hoher Qualität, passe die Auflösung an und spare Speicherplatz 100% offline auf dem Gerät.',
    },
    fr: {
      tagline: 'Compresseur et convertisseur photo par lot (JPG, PNG, WebP) 100% local.',
      summary: 'Réduisez le poids de vos photos jusqu’à 80% sans perte visible, redimensionnez et libérez de l’espace 100% hors ligne.',
    },
    it: {
      tagline: 'Compressore e convertitore foto in blocco (JPG, PNG, WebP) 100% locale.',
      summary: 'Riduci il peso delle foto fino all’80% mantenendo alta qualità, ridimensiona le immagini e libera spazio 100% offline.',
    },
    hi: {
      name: 'Lite Photos 4All',
      tagline: 'JPG, PNG और WebP के लिए तेज़ ऑफ़लाइन बैच फ़ोटो कंप्रेसर और कन्वर्टर।',
      summary: 'क्वालिटी खोए बिना फ़ोटो का साइज़ 80% तक कम करें, रिज़ॉल्यूशन बदलें और फ़ोन की स्टोरेज बचाएँ — 100% ऑफ़लाइन।',
    },
    id: {
      name: 'Foto Ringan 4All',
      tagline: 'Kompresor dan konverter foto massal (JPG, PNG, WebP) 100% lokal di perangkat.',
      summary: 'Perkecil ukuran foto hingga 80% tanpa mengurangi ketajaman visual, ubah resolusi, dan hemat ruang penyimpanan 100% offline.',
    },
  },
  'lupa-4all': {
    pt: {
      tagline: 'Lupa digital com zoom de alta precisão, congelamento de imagem e lanterna integrada.',
      summary: 'Leia letras pequenas em remédios, rótulos e faturas com foco nítido, filtro de alto contraste e lanterna rápida 100% offline.',
    },
    de: {
      tagline: 'Digitale Lupe mit präzisem Zoom, Standbild-Funktion und integrierter Taschenlampe.',
      summary: 'Lies Kleingedrucktes auf Beipackzetteln, Etiketten und Rechnungen mit scharfem Fokus, Hochkontrast und LED-Licht – 100% offline.',
    },
    fr: {
      tagline: 'Loupe numérique avec zoom précis, arrêt sur image et lampe torche intégrée.',
      summary: 'Lisez les petits caractères sur notices, étiquettes et factures avec mise au point nette, contraste élevé et torche 100% hors ligne.',
    },
    it: {
      tagline: 'Lente d’ingrandimento digitale con zoom preciso, fermo immagine e torcia integrata.',
      summary: 'Leggi caratteri piccoli su etichette, bugiardini e scontrini con messa a fuoco nitida, alto contrasto e torcia 100% offline.',
    },
    hi: {
      name: 'Magnifier 4All',
      tagline: 'हाई-प्रिसिजन ज़ूम, फ़्रीज़ फ़्रेम और फ़्लैशलाइट के साथ डिजिटल मैग्निफ़ायर।',
      summary: 'दवाइयों के लेबल, बिल और छोटे अक्षरों को साफ़ फ़ोकस, हाई कंट्रास्ट और टॉर्च के साथ आसानी से पढ़ें — 100% ऑफ़लाइन।',
    },
    id: {
      name: 'Kaca Pembesar 4All',
      tagline: 'Kaca pembesar digital dengan zoom presisi, bekukan gambar, dan senter bawaan.',
      summary: 'Baca tulisan kecil pada label obat, struk, dan kemasan dengan fokus tajam, kontras tinggi, dan lampu senter 100% offline.',
    },
  },
  'reproductor-4all': {
    pt: {
      tagline: 'Player de música offline audiófilo com motor C++ Oboe, Android Auto, EQ 5 bandas e Widget.',
      summary: 'Ouça sua música local sem cortes com Android Auto nativo, widget 4×1 na tela inicial, normalizador de volume, mixer fade e equalizador de 5 bandas.',
    },
    de: {
      tagline: 'Audiophiler Offline-Musikplayer mit C++ Oboe Engine, Android Auto, 5-Band-EQ & Widget.',
      summary: 'Spiele lokale Musik ruckelfrei mit nativem Android Auto, 4×1-Startbildschirm-Widget, Lautstärke-Normalizer, Mixer-Fade und 5-Band-Equalizer.',
    },
    fr: {
      tagline: 'Lecteur audio hors ligne audiophile avec moteur C++ Oboe, Android Auto, EQ 5 bandes et Widget.',
      summary: 'Écoutez votre musique locale sans coupure avec Android Auto natif, widget 4×1, normaliseur de volume, fondu enchaîné et égaliseur 5 bandes.',
    },
    it: {
      tagline: 'Lettore musicale offline audiofilo con motore C++ Oboe, Android Auto, EQ 5 bande e Widget.',
      summary: 'Ascolta la tua musica locale senza interruzioni con Android Auto nativo, widget 4×1, normalizzatore volume, dissolvenza mixer ed EQ a 5 bande.',
    },
    hi: {
      name: 'Music Player 4All',
      tagline: 'C++ Oboe इंजन, Android Auto, 5-बैंड EQ और होम विजेट वाला ऑफ़लाइन म्यूज़िक प्लेयर।',
      summary: 'बिना विज्ञापन के लोकल संगीत सुनें — नेटिव Android Auto, 4×1 विजेट, वॉल्यूम नॉर्मलाइज़र, मिक्सर फ़ेड और 5-बैंड इक्वलाइज़र के साथ।',
    },
    id: {
      name: 'Pemutar Musik 4All',
      tagline: 'Pemutar musik offline dengan mesin C++ Oboe, Android Auto, EQ 5-band, dan Widget.',
      summary: 'Putar koleksi musik lokal tanpa jeda dengan Android Auto native, widget 4×1, normalisasi volume, mixer fade, dan equalizer 5-band.',
    },
  },
  'enfoque-4all': {
    pt: {
      tagline: 'Temporizador Pomodoro offline com sons ambientes locais e metas de estudo/trabalho.',
      summary: 'Mantenha o foco em blocos de trabalho e pausas com alertas locais, estatísticas de produtividade e zero distrações 100% offline.',
    },
    de: {
      tagline: 'Offline-Pomodoro-Timer mit lokalen Fokus-Klängen und Produktivitätsstatistiken.',
      summary: 'Arbeite konzentriert in klaren Fokus- und Pausenintervallen mit lokalen Benachrichtigungen und ohne Ablenkung – 100% offline.',
    },
    fr: {
      tagline: 'Minuteur Pomodoro hors ligne avec sons d’ambiance locaux et suivi de concentration.',
      summary: 'Enchaînez sessions de travail et pauses avec alertes locales, statistiques quotidiennes et zéro distraction, 100% hors ligne.',
    },
    it: {
      tagline: 'Timer Pomodoro offline con suoni ambientali locali e statistiche di concentrazione.',
      summary: 'Alterna sessioni di studio o lavoro e pause con avvisi locali e zero distrazioni, 100% offline.',
    },
    hi: {
      name: 'Focus 4All',
      tagline: 'लोकल एम्बिएंट साउंड्स और स्टडी ट्रैकिंग के साथ ऑफ़लाइन पोमोडोरो टाइमर।',
      summary: 'बिना किसी व्यवधान के काम और पढ़ाई के सत्र पूरा करें — लोकल अलर्ट और दैनिक फ़ोकस आँकड़ों के साथ, 100% ऑफ़लाइन।',
    },
    id: {
      name: 'Fokus 4All',
      tagline: 'Timer Pomodoro offline dengan suara fokus lokal dan statistik produktivitas.',
      summary: 'Jaga konsentrasi kerja atau belajar dengan sesi fokus terstruktur, pengingat lokal, dan tanpa gangguan 100% offline.',
    },
  },
  'cuentas-4all': {
    pt: {
      tagline: 'Calculadora cotidiana rápida para dividir contas, gorjetas, descontos e impostos.',
      summary: 'Calcule divisões em grupo, porcentagens, descontos e histórico de contas em segundos com precisão e 100% offline.',
    },
    de: {
      tagline: 'Schneller Alltagsrechner für Rechnungen teilen, Trinkgeld, Rabatte und Prozente.',
      summary: 'Teile Restaurantrechnungen fair auf, berechne Rabatte, Steuern und behalte deinen Rechenverlauf 100% offline im Blick.',
    },
    fr: {
      tagline: 'Calculatrice quotidienne pour partager l’addition, pourboires, remises et taxes.',
      summary: 'Partagez les frais entre amis, calculez pourcentages et remises en un instant avec historique local, 100% hors ligne.',
    },
    it: {
      tagline: 'Calcolatrice quotidiana per dividere il conto, mance, sconti e percentuali.',
      summary: 'Dividi le spese con gli amici, calcola sconti e tasse in pochi secondi con cronologia locale 100% offline.',
    },
    hi: {
      name: 'Calc 4All',
      tagline: 'बिल बाँटने, टिप, डिस्काउंट और रोज़मर्रा के हिसाब के लिए तेज़ ऑफ़लाइन कैलकुलेटर।',
      summary: 'दोस्तों के साथ बिल बाँटें, प्रतिशत और छूट सेकंडों में निकालें और लोकल हिस्ट्री सेव रखें — 100% ऑफ़लाइन।',
    },
    id: {
      name: 'Hitung 4All',
      tagline: 'Kalkulator harian cepat untuk patungan tagihan, tip, diskon, dan pajak.',
      summary: 'Bagi tagihan bersama teman, hitung diskon serta persentase dalam hitungan detik dengan riwayat lokal 100% offline.',
    },
  },
  'medidas-4all': {
    pt: {
      tagline: 'Conversor universal de unidades (comprimento, peso, temperatura, dados e culinária).',
      summary: 'Converta dezenas de unidades métricas e imperiais instantaneamente enquanto digita, sem anúncios e 100% offline.',
    },
    de: {
      tagline: 'Universeller Einheitenumrechner für Länge, Gewicht, Temperatur, Daten & Küche.',
      summary: 'Rechne metrische und imperiale Einheiten sofort beim Tippen um – werbefrei, leicht und 100% offline.',
    },
    fr: {
      tagline: 'Convertisseur universel d’unités (longueur, poids, température, données, cuisine).',
      summary: 'Convertissez instantanément dizaines d’unités métriques et impériales pendant la saisie, sans pub et 100% hors ligne.',
    },
    it: {
      tagline: 'Convertitore universale di unità (lunghezza, peso, temperatura, dati e cucina).',
      summary: 'Converti decine di unità metriche e imperiali all’istante mentre digiti, senza pubblicità e 100% offline.',
    },
    hi: {
      name: 'Units 4All',
      tagline: 'लंबाई, वज़न, तापमान, डेटा और रसोई माप के लिए यूनिवर्सल ऑफ़लाइन यूनिट कन्वर्टर।',
      summary: 'टाइप करते ही मीट्रिक और इम्पीरियल इकाइयों को तुरंत बदलें — बिना विज्ञापन के 100% ऑफ़लाइन।',
    },
    id: {
      name: 'Satuan 4All',
      tagline: 'Konverter satuan universal (panjang, berat, suhu, data, dan takaran dapur).',
      summary: 'Konversi puluhan satuan metrik dan imperial secara instan saat mengetik, tanpa iklan dan 100% offline.',
    },
  },
  'azar-4all': {
    pt: {
      tagline: 'Sorteador, roleta personalizável, dados 3D, cara ou coroa e números aleatórios.',
      summary: 'Tome decisões rápidas, faça sorteios justos em grupo, role dados ou gere números aleatórios 100% offline.',
    },
    de: {
      tagline: 'Glücksrad, Würfel, Münzwurf, Zufallszahlen und faire Gruppenauslosungen.',
      summary: 'Triff schnelle Entscheidungen, erstelle eigene Glücksräder, würfle oder ziehe zufällige Gewinner 100% offline.',
    },
    fr: {
      tagline: 'Roue de décision, dés, pile ou face, tirages au sort et nombres aléatoires.',
      summary: 'Prenez des décisions rapides, créez des roues personnalisées, lancez des dés ou tirez des équipes au sort 100% hors ligne.',
    },
    it: {
      tagline: 'Ruota della fortuna, dadi, testa o croce, sorteggi e numeri casuali offline.',
      summary: 'Prendi decisioni rapide, crea ruote personalizzate, lancia i dadi o estrai nomi casuali 100% offline.',
    },
    hi: {
      name: 'Random 4All',
      tagline: 'कस्टम स्पिन व्हील, पासा, सिक्का उछाल और रैंडम नंबर जनरेटर।',
      summary: 'तुरंत फ़ैसले लें, निष्पक्ष ड्रॉ करें, पासा फेंकें या रैंडम नंबर चुनें — 100% ऑफ़लाइन।',
    },
    id: {
      name: 'Acak 4All',
      tagline: 'Roda undian kustom, dadu, lempar koin, dan pembuat angka acak offline.',
      summary: 'Ambil keputusan cepat, buat undian adil, lempar dadu, atau pilih pemenang secara acak 100% offline.',
    },
  },
  'festivos-4all': {
    pt: {
      tagline: 'Calendário de feriados internacionais com contagem regressiva e ponte de folgas.',
      summary: 'Consulte feriados nacionais de vários países, veja quantos dias faltam para o próximo descanso e planeje viagens 100% offline.',
    },
    de: {
      tagline: 'Internationaler Feiertagskalender mit Countdown und Brückentag-Planer.',
      summary: 'Prüfe gesetzliche Feiertage vieler Länder, sieh den Countdown bis zum nächsten freien Tag und plane Urlaube 100% offline.',
    },
    fr: {
      tagline: 'Calendrier des jours fériés internationaux avec compte à rebours et ponts.',
      summary: 'Consultez les jours fériés par pays, voyez combien de jours restent avant le prochain repos et planifiez vos congés 100% hors ligne.',
    },
    it: {
      tagline: 'Calendario delle festività internazionali con conto alla rovescia e ponti.',
      summary: 'Consulta le festività nazionali per paese, scopri quanti giorni mancano alla prossima festa e pianifica le vacanze 100% offline.',
    },
    hi: {
      name: 'Holidays 4All',
      tagline: 'काउंटडाउन और लॉन्ग वीकेंड प्लानर के साथ अंतर्राष्ट्रीय छुट्टियों का कैलेंडर।',
      summary: 'विभिन्न देशों की राष्ट्रीय छुट्टियाँ देखें, अगली छुट्टी तक बचे दिन जानें और बिना इंटरनेट के योजना बनाएँ।',
    },
    id: {
      name: 'Hari Libur 4All',
      tagline: 'Kalender hari libur internasional dengan hitung mundur dan pengingat libur panjang.',
      summary: 'Cek hari libur nasional berbagai negara, lihat hitung mundur menuju libur berikutnya, dan rencanakan cuti 100% offline.',
    },
  },
  'cv-4all': {
    pt: {
      name: 'Currículo 4All',
      tagline: 'Criador de currículos 100% ATS, carta de apresentação e união de certificados em 1 PDF sem marca d’água.',
      summary: 'Crie currículos em 6 modelos (3 ATS + 3 modernos), verifique palavras-chave offline, guarde certificados localmente e una tudo em um único PDF.',
    },
    de: {
      name: 'Lebenslauf 4All',
      tagline: '100% ATS-Lebenslauf-Builder, Anschreiben und PDF-Zeugnis-Merger ohne Wasserzeichen.',
      summary: 'Erstelle Lebensläufe mit 6 Vorlagen (3 ATS + 3 modern), prüfe Keywords offline, speichere Nachweise lokal und verbinde alles in einem PDF.',
    },
    fr: {
      name: 'CV 4All',
      tagline: 'Créateur de CV 100% ATS, lettre de motivation et fusion de diplômes en 1 PDF sans filigrane.',
      summary: 'Créez des CV avec 6 modèles (3 ATS + 3 modernes), vérifiez vos mots-clés hors ligne, conservez vos diplômes localement et fusionnez le tout en un PDF.',
    },
    it: {
      name: 'CV 4All',
      tagline: 'Creatore di CV 100% ATS, lettera di presentazione e unione di certificati in 1 PDF senza filigrana.',
      summary: 'Crea curriculum con 6 modelli (3 ATS + 3 moderni), verifica le parole chiave offline, archivia i certificati in locale e uniscili in un unico PDF.',
    },
    hi: {
      name: 'Resume 4All',
      tagline: '100% ATS रिज़्यूमे बिल्डर, कवर लेटर और बिना वॉटरमार्क के PDF सर्टिफिकेट मर्जर।',
      summary: '6 टेम्पलेट्स में रिज़्यूमे बनाएँ, ऑफ़लाइन ATS कीवर्ड जाँचें, प्रमाणपत्र स्थानीय रूप से सहेजें और सबको एक साफ PDF में जोड़ें।',
    },
    id: {
      name: 'CV 4All',
      tagline: 'Pembuat CV 100% ATS, surat lamaran, dan penggabung sertifikat PDF tanpa watermark.',
      summary: 'Buat CV dengan 6 template (3 ATS + 3 modern), cocokkan kata kunci secara offline, simpan sertifikat lokal, dan gabungkan menjadi satu PDF.',
    },
  },
  'recetario-4all': {
    pt: {
      name: 'Receitas 4All',
      tagline: 'Livro de receitas familiar offline com fotos, notas de voz, escala de porções e PDF inteligente.',
      summary: 'Guarde receitas com até 6 fotos, utensílios, áudio de voz, modo cozinha com tela ativa e livros PDF inteligentes reimportáveis em 1 toque.',
    },
    de: {
      name: 'Rezepte 4All',
      tagline: 'Offline-Familienkochbuch mit Fotos, Sprachnotizen, Portionsrechner und smarten PDF-Büchern.',
      summary: 'Speichere Rezepte mit bis zu 6 Fotos, Utensilien, Sprachnotiz, Kochmodus mit aktivem Display und teilbaren PDF-Kochbüchern.',
    },
    fr: {
      name: 'Recettes 4All',
      tagline: 'Livre de recettes familial hors ligne avec photos, notes vocales, portions et PDF intelligents.',
      summary: 'Conservez vos recettes avec 6 photos, ustensiles, mémo vocal, mode cuisine écran allumé et livres PDF intelligents réimportables en 1 clic.',
    },
    it: {
      name: 'Ricette 4All',
      tagline: 'Ricettario di famiglia offline con foto, note vocali, dosi automatiche e libri PDF smart.',
      summary: 'Conserva ricette con 6 foto, utensili, note vocali, modalità cucina a schermo sempre attivo e libri PDF intelligenti reimportabili.',
    },
    hi: {
      name: 'Recipes 4All',
      tagline: 'फ़ोटो, वॉइस नोट्स, स्मार्ट सर्विंग स्केलर और PDF कुकबुक के साथ ऑफ़लाइन रेसिपी ऐप।',
      summary: 'परिवार की रेसिपी 6 फ़ोटो, वॉइस नोट, कुकिंग मोड और 1-टैप री-इंपोर्ट वाले स्मार्ट PDF बुक्स के साथ ऑफ़लाइन सहेजें।',
    },
    id: {
      name: 'Resep 4All',
      tagline: 'Buku resep keluarga offline dengan foto, catatan suara, skala porsi, dan buku PDF pintar.',
      summary: 'Simpan resep dengan 6 foto, peralatan, rekaman suara, mode memasak layar tetap menyala, dan buku PDF yang bisa diimpor ulang dalam 1 ketukan.',
    },
  },
  'ciclo-4all': {
    pt: {
      name: 'Ciclo 4All',
      tagline: 'Calendário menstrual 100% privado e discreto: zero nuvem, ciclos irregulares e widget 2×2.',
      summary: 'Sem contas, bloqueio biométrico + FLAG_SECURE, escape separado do fluxo real, relatório ginecológico em PDF e backup cifrado AES-256-GCM.',
    },
    de: {
      name: 'Zyklus 4All',
      tagline: '100% privater, diskreter Zykluskalender: ohne Cloud, unregelmäßige Zyklen und 2×2-Widget.',
      summary: 'Ohne Konto, Biometrie-Sperre + FLAG_SECURE, Schmierblutung getrennt, Gynäkologie-PDF-Bericht und AES-256-GCM-Backup.',
    },
    fr: {
      name: 'Cycle 4All',
      tagline: 'Suivi menstruel 100% privé et discret : zéro cloud, cycles irréguliers et widget 2×2.',
      summary: 'Sans compte, biométrie + FLAG_SECURE, spotting séparé, rapport gynécologique PDF, rappels neutres et sauvegarde chiffrée AES-256-GCM.',
    },
    it: {
      name: 'Ciclo 4All',
      tagline: 'Calendario mestruale 100% privato e discreto: zero cloud, cicli irregolari e widget 2×2.',
      summary: 'Senza account, blocco biometrico + FLAG_SECURE, spotting separato, report ginecologico PDF e backup cifrato AES-256-GCM.',
    },
    hi: {
      name: 'Cycle 4All',
      tagline: '100% निजी और गोपनीय पीरियड ट्रैकर: बिना क्लाउड, अनियमित चक्र और 2×2 विजेट।',
      summary: 'बायोमेट्रिक लॉक + FLAG_SECURE, अलग स्पॉटिंग लॉग, डॉक्टर PDF रिपोर्ट और AES-256-GCM एन्क्रिप्टेड बैकअप, पूरी तरह ऑफ़लाइन।',
    },
    id: {
      name: 'Siklus 4All',
      tagline: 'Pelacak siklus 100% privat dan diskret: tanpa cloud, siklus tidak teratur, dan widget 2×2.',
      summary: 'Tanpa akun, kunci biometrik + FLAG_SECURE, bercak terpisah, laporan medis PDF, pengingat netral, dan cadangan terenkripsi AES-256-GCM.',
    },
  },
  'medicinas-4all': {
    pt: {
      name: 'Remédios 4All',
      tagline: 'Controle familiar de medicamentos, Modo Sênior, consultas, cofre de receitas PDF e widget 4×2.',
      summary: 'Gerencie doses de vários pacientes offline com agendamento "Começar agora", botões gigantes, alertas de consultas e widget interativo 4×2.',
    },
    de: {
      name: 'Medizin 4All',
      tagline: 'Familien-Medikamentenplan, Seniorenmodus, Arzttermine, Rezept-PDF-Tresor und 4×2-Widget.',
      summary: 'Verwalte mehrere Patienten offline mit Sofort-Intervallplaner, großen Tasten, Termin-Alarmen, PDF-Archiv und interaktivem 4×2-Widget.',
    },
    fr: {
      name: 'Médicaments 4All',
      tagline: 'Suivi familial des médicaments, Mode Senior, rendez-vous, coffre d’ordonnances PDF et widget 4×2.',
      summary: 'Organisez les prises de toute la famille hors ligne : planificateur instantané, grands boutons, rendez-vous, PDF médicaux et widget 4×2.',
    },
    it: {
      name: 'Medicine 4All',
      tagline: 'Gestione farmaci familiare, Modalità Senior, visite, archivio ricette PDF e widget 4×2.',
      summary: 'Gestisci più pazienti offline con pianificatore rapido, pulsanti grandi, visite ed esami, ricette PDF e widget interattivo 4×2.',
    },
    hi: {
      name: 'Meds 4All',
      tagline: 'पारिवारिक दवा रिमाइंडर, सीनियर मोड, अपॉइंटमेंट्स, प्रिस्क्रिप्शन PDF वॉल्ट और 4×2 विजेट।',
      summary: 'कई मरीज़ों की दवाइयाँ ऑफ़लाइन मैनेज करें: ऑटो-शेड्यूलर, बड़े बटन, डॉक्टर अपॉइंटमेंट्स, PDF दस्तावेज़ और इंटरैक्टिव 4×2 विजेट।',
    },
    id: {
      name: 'Obat 4All',
      tagline: 'Pengingat obat keluarga, Mode Lansia, jadwal dokter, brankas resep PDF, dan widget 4×2.',
      summary: 'Kelola obat banyak pasien secara offline dengan penjadwal otomatis, tombol besar, pengingat pemeriksaan, arsip PDF, dan widget 4×2.',
    },
  },
  'estudio-4all': {
    pt: {
      name: 'Estúdio 4All',
      tagline: 'Editor de fotos GPU OpenGL ES 2.0: 80 filtros originais, retoque natural, stickers SVG e zero marcas d’água.',
      summary: 'Edite fotos com fluidez offline: motor GPU nativo, 80 filtros curados, 12 ajustes Pro, stickers SVG, molduras, texto e mosaico de privacidade.',
    },
    de: {
      name: 'Fotostudio 4All',
      tagline: 'OpenGL ES 2.0 GPU-Fotoeditor: 80 Original-Filter, natürliche Retusche, SVG-Sticker, ohne Wasserzeichen.',
      summary: 'Bearbeite Fotos flüssig offline: nativer GPU-Shader, 80 Filter, 12 Pro-Regler, SVG-Sticker, Rahmen, Text und Privatsphäre-Mosaik.',
    },
    fr: {
      name: 'Studio Photo 4All',
      tagline: 'Éditeur photo GPU OpenGL ES 2.0 : 80 filtres originaux, retouche naturelle, stickers SVG, sans filigrane.',
      summary: 'Retouchez vos photos hors ligne : moteur GPU natif, 80 filtres, 12 réglages Pro, stickers SVG, cadres, texte et mosaïque de confidentialité.',
    },
    it: {
      name: 'Studio Foto 4All',
      tagline: 'Editor foto GPU OpenGL ES 2.0: 80 filtri originali, ritocco naturale, sticker SVG e zero filigrane.',
      summary: 'Modifica foto fluidamente offline: motore GPU nativo, 80 filtri, 12 controlli Pro, sticker SVG, cornici, testo e mosaico privacy.',
    },
    hi: {
      name: 'Photo Studio 4All',
      tagline: 'OpenGL ES 2.0 GPU फ़ोटो एडिटर: 80 ओरिजिनल फ़िल्टर, नेचुरल रिटच, SVG स्टिकर और बिना वॉटरमार्क।',
      summary: 'लोकल GPU पर स्मूथ फ़ोटो एडिटिंग: 80 फ़िल्टर, 12 प्रो स्लाइडर्स, SVG स्टिकर, टेक्स्ट, फ़्रेम और प्राइवेसी मोज़ेक, 100% ऑफ़लाइन।',
    },
    id: {
      name: 'Studio Foto 4All',
      tagline: 'Editor foto GPU OpenGL ES 2.0: 80 filter asli, retouch alami, stiker SVG, tanpa watermark.',
      summary: 'Edit foto lancar secara offline: mesin GPU native, 80 filter, 12 kontrol Pro, stiker SVG, bingkai, teks, dan mozaik privasi.',
    },
  },
};

export const DETAIL_PAGE_UI: Record<PriorityLocale, {
  titleSuffix: string;
  backToApps: string;
  breadcrumbHome: string;
  breadcrumbApps: string;
  offlineBadge: string;
  downloadApk: string;
  obtainiumBtn: string;
  sha256Label: string;
  copySha: string;
  copiedSha: string;
  sectionManualTitle: string;
  sectionManualSub: string;
  sectionStepsTitle: string;
  sectionAccountTitle: string;
  sectionPermissionsTitle: string;
  sectionSpecsTitle: string;
  relatedAppsTitle: string;
  permissionSafe: string;
  noAccountBadge: string;
  catProductivity: string;
  catUtilities: string;
  catTimeMath: string;
}> = {
  es: {
    titleSuffix: 'App Android Offline Gratis (APK) · 4All',
    backToApps: 'Volver a todas las apps',
    breadcrumbHome: 'Inicio',
    breadcrumbApps: 'Apps',
    offlineBadge: '100% Sin Conexión',
    downloadApk: 'Descargar APK Oficial',
    obtainiumBtn: 'Añadir en Obtainium',
    sha256Label: 'SHA-256 (Verificación del APK)',
    copySha: 'Copiar',
    copiedSha: '¡Copiado!',
    sectionManualTitle: '¿Qué puedes hacer con esta app? (Manual de Funciones)',
    sectionManualSub: 'Todas las herramientas operan de forma autónoma en el CPU de tu dispositivo.',
    sectionStepsTitle: 'Guía de Uso Paso a Paso',
    sectionAccountTitle: 'Privacidad y Almacenamiento Local',
    sectionPermissionsTitle: 'Permisos del Dispositivo y Privacidad',
    sectionSpecsTitle: 'Especificaciones Técnicas',
    relatedAppsTitle: 'Más herramientas de',
    permissionSafe: 'Privacidad garantizada: ningún dato sale de tu teléfono.',
    noAccountBadge: '100% Offline • Sin Cuentas',
    catProductivity: 'Productividad',
    catUtilities: 'Utilidades',
    catTimeMath: 'Tiempo y Matemáticas',
  },
  en: {
    titleSuffix: 'Free Offline Android App (APK) · 4All',
    backToApps: 'Back to all apps',
    breadcrumbHome: 'Home',
    breadcrumbApps: 'Apps',
    offlineBadge: '100% Offline',
    downloadApk: 'Download Official APK',
    obtainiumBtn: 'Add in Obtainium',
    sha256Label: 'SHA-256 (APK Verification)',
    copySha: 'Copy',
    copiedSha: 'Copied!',
    sectionManualTitle: 'What can you do with this app? (Feature Manual)',
    sectionManualSub: 'All operations run autonomously on your local device CPU.',
    sectionStepsTitle: 'Step-by-Step User Guide',
    sectionAccountTitle: 'Privacy & Local Storage',
    sectionPermissionsTitle: 'Device Permissions & Privacy',
    sectionSpecsTitle: 'Technical Specifications',
    relatedAppsTitle: 'More tools in',
    permissionSafe: 'Guaranteed privacy: zero data ever leaves your device.',
    noAccountBadge: '100% Offline • No Accounts',
    catProductivity: 'Productivity',
    catUtilities: 'Utilities',
    catTimeMath: 'Time & Math',
  },
  pt: {
    titleSuffix: 'App Android Offline Grátis (APK) · 4All',
    backToApps: 'Voltar para todos os apps',
    breadcrumbHome: 'Início',
    breadcrumbApps: 'Apps',
    offlineBadge: '100% Offline',
    downloadApk: 'Baixar APK Oficial',
    obtainiumBtn: 'Adicionar no Obtainium',
    sha256Label: 'SHA-256 (Verificação do APK)',
    copySha: 'Copiar',
    copiedSha: 'Copiado!',
    sectionManualTitle: 'O que você pode fazer com este app? (Manual)',
    sectionManualSub: 'Todas as funções rodam localmente na CPU do seu dispositivo.',
    sectionStepsTitle: 'Guia Passo a Passo',
    sectionAccountTitle: 'Privacidade e Armazenamento Local',
    sectionPermissionsTitle: 'Permissões do Dispositivo e Privacidade',
    sectionSpecsTitle: 'Especificações Técnicas',
    relatedAppsTitle: 'Mais ferramentas em',
    permissionSafe: 'Privacidade garantida: nenhum dado sai do seu celular.',
    noAccountBadge: '100% Offline • Sem Contas',
    catProductivity: 'Produtividade',
    catUtilities: 'Utilitários',
    catTimeMath: 'Tempo e Cálculo',
  },
  de: {
    titleSuffix: 'Kostenlose Offline-Android-App (APK) · 4All',
    backToApps: 'Zurück zu allen Apps',
    breadcrumbHome: 'Startseite',
    breadcrumbApps: 'Apps',
    offlineBadge: '100% Offline',
    downloadApk: 'Offizielle APK herunterladen',
    obtainiumBtn: 'In Obtainium hinzufügen',
    sha256Label: 'SHA-256 (APK-Prüfsumme)',
    copySha: 'Kopieren',
    copiedSha: 'Kopiert!',
    sectionManualTitle: 'Was kann diese App? (Funktionshandbuch)',
    sectionManualSub: 'Alle Vorgänge laufen vollständig lokal auf deinem Gerät.',
    sectionStepsTitle: 'Schritt-für-Schritt-Anleitung',
    sectionAccountTitle: 'Datenschutz & Lokaler Speicher',
    sectionPermissionsTitle: 'Geräteberechtigungen & Datenschutz',
    sectionSpecsTitle: 'Technische Daten',
    relatedAppsTitle: 'Weitere Tools in',
    permissionSafe: 'Garantierter Datenschutz: Keine Daten verlassen dein Gerät.',
    noAccountBadge: '100% Offline • Ohne Konto',
    catProductivity: 'Produktivität',
    catUtilities: 'Werkzeuge',
    catTimeMath: 'Zeit & Mathe',
  },
  fr: {
    titleSuffix: 'App Android Hors Ligne Gratuite (APK) · 4All',
    backToApps: 'Retour à toutes les apps',
    breadcrumbHome: 'Accueil',
    breadcrumbApps: 'Apps',
    offlineBadge: '100% Hors Ligne',
    downloadApk: 'Télécharger l’APK officiel',
    obtainiumBtn: 'Ajouter dans Obtainium',
    sha256Label: 'SHA-256 (Vérification APK)',
    copySha: 'Copier',
    copiedSha: 'Copié !',
    sectionManualTitle: 'Que pouvez-vous faire avec cette app ? (Manuel)',
    sectionManualSub: 'Toutes les opérations s’exécutent localement sur votre appareil.',
    sectionStepsTitle: 'Guide étape par étape',
    sectionAccountTitle: 'Confidentialité et stockage local',
    sectionPermissionsTitle: 'Autorisations et confidentialité',
    sectionSpecsTitle: 'Spécifications techniques',
    relatedAppsTitle: 'Plus d’outils dans',
    permissionSafe: 'Confidentialité garantie : aucune donnée ne quitte votre téléphone.',
    noAccountBadge: '100% Hors Ligne • Sans Compte',
    catProductivity: 'Productivité',
    catUtilities: 'Utilitaires',
    catTimeMath: 'Temps et Calcul',
  },
  it: {
    titleSuffix: 'App Android Offline Gratuita (APK) · 4All',
    backToApps: 'Torna a tutte le app',
    breadcrumbHome: 'Home',
    breadcrumbApps: 'App',
    offlineBadge: '100% Offline',
    downloadApk: 'Scarica APK Ufficiale',
    obtainiumBtn: 'Aggiungi in Obtainium',
    sha256Label: 'SHA-256 (Verifica APK)',
    copySha: 'Copia',
    copiedSha: 'Copiato!',
    sectionManualTitle: 'Cosa puoi fare con questa app? (Manuale)',
    sectionManualSub: 'Tutte le funzioni girano interamente in locale sul tuo dispositivo.',
    sectionStepsTitle: 'Guida Passo dopo Passo',
    sectionAccountTitle: 'Privacy e Archiviazione Locale',
    sectionPermissionsTitle: 'Permessi del Dispositivo e Privacy',
    sectionSpecsTitle: 'Specifiche Tecniche',
    relatedAppsTitle: 'Altri strumenti in',
    permissionSafe: 'Privacy garantita: nessun dato lascia mai il tuo telefono.',
    noAccountBadge: '100% Offline • Senza Account',
    catProductivity: 'Produttività',
    catUtilities: 'Utilità',
    catTimeMath: 'Tempo e Calcolo',
  },
  hi: {
    titleSuffix: 'मुफ़्त ऑफ़लाइन Android ऐप (APK) · 4All',
    backToApps: 'सभी ऐप्स पर वापस जाएँ',
    breadcrumbHome: 'होम',
    breadcrumbApps: 'ऐप्स',
    offlineBadge: '100% ऑफ़लाइन',
    downloadApk: 'आधिकारिक APK डाउनलोड करें',
    obtainiumBtn: 'Obtainium में जोड़ें',
    sha256Label: 'SHA-256 (APK सत्यापन)',
    copySha: 'कॉपी करें',
    copiedSha: 'कॉपी हुआ!',
    sectionManualTitle: 'इस ऐप से आप क्या कर सकते हैं? (फ़ीचर गाइड)',
    sectionManualSub: 'सभी सुविधाएँ सीधे आपके फ़ोन पर बिना इंटरनेट के चलती हैं।',
    sectionStepsTitle: 'चरण-दर-चरण गाइड',
    sectionAccountTitle: 'गोपनीयता और लोकल स्टोरेज',
    sectionPermissionsTitle: 'डिवाइस अनुमतियाँ और गोपनीयता',
    sectionSpecsTitle: 'तकनीकी विवरण',
    relatedAppsTitle: 'अधिक टूल्स:',
    permissionSafe: 'पूरी गोपनीयता: कोई भी डेटा आपके फ़ोन से बाहर नहीं जाता।',
    noAccountBadge: '100% ऑफ़लाइन • बिना अकाउंट',
    catProductivity: 'उत्पादकता',
    catUtilities: 'उपयोगिताएँ',
    catTimeMath: 'समय और गणित',
  },
  id: {
    titleSuffix: 'Aplikasi Android Offline Gratis (APK) · 4All',
    backToApps: 'Kembali ke semua aplikasi',
    breadcrumbHome: 'Beranda',
    breadcrumbApps: 'Aplikasi',
    offlineBadge: '100% Offline',
    downloadApk: 'Unduh APK Resmi',
    obtainiumBtn: 'Tambah di Obtainium',
    sha256Label: 'SHA-256 (Verifikasi APK)',
    copySha: 'Salin',
    copiedSha: 'Disalin!',
    sectionManualTitle: 'Apa yang bisa dilakukan aplikasi ini? (Panduan Fitur)',
    sectionManualSub: 'Semua proses berjalan secara lokal di perangkat Anda tanpa internet.',
    sectionStepsTitle: 'Panduan Langkah demi Langkah',
    sectionAccountTitle: 'Privasi & Penyimpanan Lokal',
    sectionPermissionsTitle: 'Izin Perangkat & Privasi',
    sectionSpecsTitle: 'Spesifikasi Teknis',
    relatedAppsTitle: 'Alat lainnya di',
    permissionSafe: 'Privasi terjamin: tidak ada data yang keluar dari ponsel Anda.',
    noAccountBadge: '100% Offline • Tanpa Akun',
    catProductivity: 'Produktivitas',
    catUtilities: 'Utilitas',
    catTimeMath: 'Waktu & Hitung',
  },
};

export function isPriorityLocale(lang: string): lang is PriorityLocale {
  return (PRIORITY_8_LOCALES as readonly string[]).includes(lang);
}

const ANDROID_PACKAGE_IDS: Record<string, string> = {
  'qr-4all': 'com.apps4all.qr',
  'festivos-4all': 'com.apps4all.festivos',
};

export function getObtainiumAppUrl(slug: string): string {
  const repoUrl =
    slug === 'video-4all'
      ? 'https://github.com/RedStabros/video-4all'
      : 'https://github.com/RedStabros/apps-4all';
  const cfg = {
    id: ANDROID_PACKAGE_IDS[slug] ?? `com.apps4all.${slug.replace(/-/g, '')}`,
    url: repoUrl,
    author: 'RedStabros',
    name: slug,
    additionalSettings: JSON.stringify({
      apkFilterRegEx: `${slug}-.*\\.apk$`,
      includePrereleases: true,
    }),
  };
  const deepLink = `obtainium://app/${encodeURIComponent(JSON.stringify(cfg))}`;
  return `https://apps.obtainium.imranr.dev/redirect?r=${encodeURIComponent(deepLink)}`;
}

