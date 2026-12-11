/* i18n.js — site localisation for mmuradc.github.io
   ────────────────────────────────────────────────────────────────────────
   How it works
   • window.MMC_I18N holds every UI string in every supported language.
   • Each page marks text with data-i18n="key" (textContent) or
     data-i18n-attr="placeholder:key;title:key" (attributes).
   • applyI18n() walks those nodes and swaps the text; the chosen language
     lives in localStorage and can be forced with ?lang=xx.
   • Content that comes from INFO.md (bio, project descriptions) is *not*
     duplicated here: if data.js exposes a translations map for the current
     language, it is used; otherwise the English content stays.
   • No build step, no network: works from file:// and on GitHub Pages.     */

(function () {
  'use strict';

  const LANGS = [
    ['en', 'English'],
    ['tr', 'Türkçe'],
    ['zh', '中文'],
    ['hi', 'हिन्दी'],
    ['es', 'Español'],
    ['fr', 'Français'],
    ['ar', 'العربية'],
    ['bn', 'বাংলা'],
    ['ru', 'Русский'],
    ['pt', 'Português'],
    ['id', 'Indonesia'],
    ['de', 'Deutsch'],
    ['ja', '日本語'],
    ['ko', '한국어'],
    ['it', 'Italiano'],
    ['pl', 'Polski']
  ];
  const RTL = { ar: true };

  const S = {
    en: {
      'code.projects': "PROJECTS",
      'llx.title': "An Expansion Pack for llama.cpp",
      'llx.text': "It adds more to llama.cpp's web interface, especially for using models through their APIs, and still ships through llama-server.",
      'llx.github': "View on GitHub",
      'llx.about': "About llama.cpp",
      'llx.f1': "API providers",
      'llx.f2': "Workspaces",
      'llx.f3': "Side sections",
      'llx.f4': "Device sync",
      'llx.f5': "Notifications",
      'llx.f6': "Skills and memory",
      'llx.f7': "Split screen",
      'llx.f8': "Agent permission modes",
      'llx.copy': "Copy",
      'nav.main': 'MAIN', 'nav.about': 'ABOUT', 'nav.game': 'GAME', 'nav.code': 'CODE',
      'nav.lang': 'language',
      'index.welcome': 'welcome',
      'index.tagline': 'computer engineer',
      'index.hint': 'click the water — it hears you',
      'index.nav.about': 'about me', 'index.nav.game': 'game', 'index.nav.code': 'code',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'About Me — Muhammed Murad Chamaa',
      'about.heading': 'about me',
      'about.sub': 'computer engineer',
      'about.admin': 'for admin: this page reads',
      'about.admin2': '— to update it, run',
      'about.note': 'Most Original Software Award, TEKNOFEST 2025.',
      'about.blurb': 'Focused on game development, machine learning and quantum chip design, working mainly in Linux environments.',
      'about.nophoto': 'no photo yet',
      'about.nophoto2': '— add one to _assets —',
      'game.title': 'Games — Muhammed Murad Chamaa',
      'game.heading': 'GAME',
      'game.sub': 'arcade cabinet at dusk — the ping-pong table behind the cards never sleeps',
      'game.research': 'RESEARCH',
      'game.scroll': 'scroll ↓ — the table keeps playing on its own',
      'game.artpending': 'art pending',
      'code.title': 'Code — Muhammed Murad Chamaa',
      'code.heading': 'CODE',
      'code.sub': 'resume rows × the little shell — it knows its way around this repo',
      'code.placeholder': 'try: help',
      'code.select': 'Select an entry. Or type',
      'code.select2': 'in the terminal — it knows the way around here.',
      'code.scrollcue': 'scrollable description panel — long entries scroll in their box',
      'code.bar': 'murad@gazi:~/resume',
      'term.booting': 'booting . . . ok',
      'term.loading': 'loading resume . . . ok',
      'term.loggedin': 'user murad logged in',
      'term.help': 'available commands:',
      'term.help.ls': 'list files',
      'term.help.cat': 'read a file (e.g. cat resume.txt)',
      'term.help.whoami': "who's this guy",
      'term.help.links': 'contact / profiles',
      'term.help.clear': 'clear the screen',
      'term.help.more': 'everything also lives in the resume rows on the right →',
      'term.nosuchfile': 'no such file',
      'term.notfound': 'command not found (try'
    },
    tr: {
      'code.projects': "PROJELER",
      'llx.title': "llama.cpp için bir genişletme paketi",
      'llx.text': "llama.cpp'nin web arayüzüne yeni özellikler ekler, özellikle modelleri API'leri üzerinden kullanmak için; yine llama-server ile çalışır.",
      'llx.github': "GitHub'da gör",
      'llx.about': "llama.cpp hakkında",
      'llx.f1': "API sağlayıcıları",
      'llx.f2': "Çalışma alanları",
      'llx.f3': "Yan bölümler",
      'llx.f4': "Cihaz eşitleme",
      'llx.f5': "Bildirimler",
      'llx.f6': "Skill ve hafıza",
      'llx.f7': "Bölünmüş ekran",
      'llx.f8': "Ajan izin modları",
      'llx.copy': "Kopyala",
      'nav.main': 'ANA', 'nav.about': 'HAKKIMDA', 'nav.game': 'OYUN', 'nav.code': 'KOD',
      'nav.lang': 'dil',
      'index.welcome': 'merhaba',
      'index.tagline': 'bilgisayar mühendisi',
      'index.hint': 'suya tıkla — seni duyar',
      'index.nav.about': 'hakkımda', 'index.nav.game': 'oyun', 'index.nav.code': 'kod',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'Hakkımda — Muhammed Murad Chamaa',
      'about.heading': 'hakkımda',
      'about.sub': 'bilgisayar mühendisi',
      'about.admin': 'yönetici için: bu sayfa',
      'about.admin2': 'dosyasını okur, güncellemek için',
      'about.note': 'TEKNOFEST 2025 En Özgün Yazılım Ödülü.',
      'about.blurb': 'Oyun geliştirme, makine öğrenmesi ve kuantum çip tasarımına odaklanıyorum; ağırlıklı olarak Linux ortamında çalışıyorum.',
      'about.nophoto': 'henüz fotoğraf yok',
      'about.nophoto2': '— _assets klasörüne ekle —',
      'game.title': 'Oyunlar — Muhammed Murad Chamaa',
      'game.heading': 'OYUN',
      'game.sub': 'alacakaranlıkta atari dolabı — kartların arkasındaki pinpon masası hiç uyumaz',
      'game.research': 'ARAŞTIRMA',
      'game.scroll': 'kaydır ↓ — masa kendi kendine oynamaya devam eder',
      'game.artpending': 'görsel bekleniyor',
      'code.title': 'Kod — Muhammed Murad Chamaa',
      'code.heading': 'KOD',
      'code.sub': 'özgeçmiş satırları × küçük kabuk — bu depoyu iyi bilir',
      'code.placeholder': 'dene: help',
      'code.select': 'Bir satır seç. Ya da terminale',
      'code.select2': 'yaz — burada yolunu bilir.',
      'code.scrollcue': 'kaydırılabilir açıklama paneli — uzun satırlar kutusunda kayar',
      'code.bar': 'murad@gazi:~/ozgecmis',
      'term.booting': 'başlatılıyor . . . tamam',
      'term.loading': 'özgeçmiş yükleniyor . . . tamam',
      'term.loggedin': 'kullanıcı murad giriş yaptı',
      'term.help': 'kullanılabilir komutlar:',
      'term.help.ls': 'dosyaları listele',
      'term.help.cat': 'bir dosyayı oku (örn. cat resume.txt)',
      'term.help.whoami': 'bu adam da kim',
      'term.help.links': 'iletişim / profiller',
      'term.help.clear': 'ekranı temizle',
      'term.help.more': 'her şey sağdaki özgeçmiş satırlarında da var →',
      'term.nosuchfile': 'böyle bir dosya yok',
      'term.notfound': 'komut bulunamadı (dene'
    },
    zh: {
      'nav.main': '主页', 'nav.about': '关于', 'nav.game': '游戏', 'nav.code': '代码',
      'nav.lang': '语言',
      'index.welcome': '你好',
      'index.tagline': '计算机工程师',
      'index.hint': '点一下水面 —— 它能听见你',
      'index.nav.about': '关于我', 'index.nav.game': '游戏', 'index.nav.code': '代码',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': '关于我 — Muhammed Murad Chamaa',
      'about.heading': '关于我',
      'about.sub': '计算机工程师',
      'about.admin': '管理员：本页读取',
      'about.admin2': '如需更新请运行',
      'about.note': 'TEKNOFEST 2025 最具原创性软件奖。',
      'about.blurb': '专注于游戏开发、机器学习和量子芯片设计，主要在 Linux 环境下工作。',
      'about.nophoto': '还没有照片',
      'about.nophoto2': '— 放到 _assets 里 —',
      'game.title': '游戏 — Muhammed Murad Chamaa',
      'game.heading': '游戏',
      'game.sub': '黄昏里的街机柜 —— 卡片后面的乒乓球桌从不休息',
      'game.research': '研究',
      'game.scroll': '向下滚动 ↓ —— 球桌会自己一直打下去',
      'game.artpending': '图片待补',
      'code.title': '代码 — Muhammed Murad Chamaa',
      'code.heading': '代码',
      'code.sub': '简历行 × 小小终端 —— 它熟悉这个仓库',
      'code.placeholder': '试试：help',
      'code.select': '选择一条记录，或者在终端里输入',
      'code.select2': '—— 它认得这里的路。',
      'code.scrollcue': '可滚动说明面板 —— 长条目会在框内滚动',
      'code.bar': 'murad@gazi:~/简历',
      'term.booting': '启动中 . . . 完成',
      'term.loading': '正在加载简历 . . . 完成',
      'term.loggedin': '用户 murad 已登录',
      'term.help': '可用命令：',
      'term.help.ls': '列出文件',
      'term.help.cat': '读取文件（例如 cat resume.txt）',
      'term.help.whoami': '这是谁',
      'term.help.links': '联系方式 / 主页',
      'term.help.clear': '清屏',
      'term.help.more': '所有内容也在右侧的简历行里 →',
      'term.nosuchfile': '没有这个文件',
      'term.notfound': '未找到命令（试试'
    },
    hi: {
      'nav.main': 'मुख्य', 'nav.about': 'परिचय', 'nav.game': 'गेम', 'nav.code': 'कोड',
      'nav.lang': 'भाषा',
      'index.welcome': 'नमस्ते',
      'index.tagline': 'कंप्यूटर इंजीनियर',
      'index.hint': 'पानी पर क्लिक करें — यह सुनता है',
      'index.nav.about': 'मेरे बारे में', 'index.nav.game': 'गेम', 'index.nav.code': 'कोड',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'मेरे बारे में — Muhammed Murad Chamaa',
      'about.heading': 'मेरे बारे में',
      'about.sub': 'कंप्यूटर इंजीनियर',
      'about.admin': 'एडमिन के लिए: यह पेज पढ़ता है',
      'about.admin2': 'अपडेट करने के लिए चलाएँ',
      'about.note': 'TEKNOFEST 2025 में सबसे मौलिक सॉफ़्टवेयर पुरस्कार।',
      'about.blurb': 'गेम डेवलपमेंट, मशीन लर्निंग और क्वांटम चिप डिज़ाइन पर केंद्रित; मुख्य रूप से Linux परिवेश में कार्य।',
      'about.nophoto': 'अभी कोई फ़ोटो नहीं',
      'about.nophoto2': '— इसे _assets में डालें —',
      'game.title': 'गेम — Muhammed Murad Chamaa',
      'game.heading': 'गेम',
      'game.sub': 'शाम की आर्केड कैबिनेट — कार्डों के पीछे की पिंग-पॉन्ग टेबल कभी नहीं सोती',
      'game.research': 'शोध',
      'game.scroll': 'नीचे स्क्रॉल करें ↓ — टेबल खुद खेलती रहती है',
      'game.artpending': 'चित्र बाकी',
      'code.title': 'कोड — Muhammed Murad Chamaa',
      'code.heading': 'कोड',
      'code.sub': 'रिज़्यूमे पंक्तियाँ × छोटा शेल — यह इस रेपो को जानता है',
      'code.placeholder': 'आज़माएँ: help',
      'code.select': 'एक प्रविष्टि चुनें। या टर्मिनल में',
      'code.select2': 'लिखें — इसे यहाँ का रास्ता पता है।',
      'code.scrollcue': 'स्क्रॉल होने वाला विवरण पैनल — लंबी प्रविष्टियाँ बॉक्स में स्क्रॉल होती हैं',
      'code.bar': 'murad@gazi:~/resume',
      'term.booting': 'बूट हो रहा है . . . ठीक',
      'term.loading': 'रिज़्यूमे लोड हो रहा है . . . ठीक',
      'term.loggedin': 'उपयोगकर्ता murad लॉग इन हुआ',
      'term.help': 'उपलब्ध कमांड:',
      'term.help.ls': 'फ़ाइलें सूचीबद्ध करें',
      'term.help.cat': 'फ़ाइल पढ़ें (जैसे cat resume.txt)',
      'term.help.whoami': 'यह कौन है',
      'term.help.links': 'संपर्क / प्रोफ़ाइल',
      'term.help.clear': 'स्क्रीन साफ़ करें',
      'term.help.more': 'सब कुछ दाईं ओर रिज़्यूमे पंक्तियों में भी है →',
      'term.nosuchfile': 'ऐसी कोई फ़ाइल नहीं',
      'term.notfound': 'कमांड नहीं मिला (आज़माएँ'
    },
    es: {
      'nav.main': 'INICIO', 'nav.about': 'SOBRE MÍ', 'nav.game': 'JUEGOS', 'nav.code': 'CÓDIGO',
      'nav.lang': 'idioma',
      'index.welcome': 'hola',
      'index.tagline': 'ingeniero informático',
      'index.hint': 'haz clic en el agua — te escucha',
      'index.nav.about': 'sobre mí', 'index.nav.game': 'juegos', 'index.nav.code': 'código',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'Sobre mí — Muhammed Murad Chamaa',
      'about.heading': 'sobre mí',
      'about.sub': 'ingeniero informático',
      'about.admin': 'para el admin: esta página lee',
      'about.admin2': '— para actualizarla, ejecuta',
      'about.note': 'Premio al Software Más Original, TEKNOFEST 2025.',
      'about.blurb': 'Especializado en desarrollo de juegos, aprendizaje automático y diseño de chips cuánticos, principalmente en entornos Linux.',
      'about.nophoto': 'aún no hay foto',
      'about.nophoto2': '— añade una en _assets —',
      'game.title': 'Juegos — Muhammed Murad Chamaa',
      'game.heading': 'JUEGOS',
      'game.sub': 'máquina arcade al atardecer — la mesa de ping-pong tras las tarjetas nunca duerme',
      'game.research': 'INVESTIGACIÓN',
      'game.scroll': 'desplázate ↓ — la mesa sigue jugando sola',
      'game.artpending': 'arte pendiente',
      'code.title': 'Código — Muhammed Murad Chamaa',
      'code.heading': 'CÓDIGO',
      'code.sub': 'filas del currículum × el pequeño shell — conoce este repositorio',
      'code.placeholder': 'prueba: help',
      'code.select': 'Selecciona una entrada. O escribe',
      'code.select2': 'en la terminal — aquí sabe moverse.',
      'code.scrollcue': 'panel de descripción desplazable — las entradas largas se desplazan',
      'code.bar': 'murad@gazi:~/curriculum',
      'term.booting': 'iniciando . . . ok',
      'term.loading': 'cargando currículum . . . ok',
      'term.loggedin': 'usuario murad conectado',
      'term.help': 'comandos disponibles:',
      'term.help.ls': 'listar archivos',
      'term.help.cat': 'leer un archivo (p. ej. cat resume.txt)',
      'term.help.whoami': 'quién es este',
      'term.help.links': 'contacto / perfiles',
      'term.help.clear': 'limpiar la pantalla',
      'term.help.more': 'todo también está en las filas del currículum a la derecha →',
      'term.nosuchfile': 'no existe el archivo',
      'term.notfound': 'comando no encontrado (prueba'
    },
    fr: {
      'nav.main': 'ACCUEIL', 'nav.about': 'À PROPOS', 'nav.game': 'JEUX', 'nav.code': 'CODE',
      'nav.lang': 'langue',
      'index.welcome': 'bonjour',
      'index.tagline': 'ingénieur informatique',
      'index.hint': "clique sur l'eau — elle t'entend",
      'index.nav.about': 'à propos', 'index.nav.game': 'jeux', 'index.nav.code': 'code',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'À propos — Muhammed Murad Chamaa',
      'about.heading': 'à propos',
      'about.sub': 'ingénieur informatique',
      'about.admin': "pour l'admin : cette page lit",
      'about.admin2': '— pour la mettre à jour, lance',
      'about.note': 'Prix du logiciel le plus original, TEKNOFEST 2025.',
      'about.blurb': 'Spécialisation en développement de jeux, apprentissage automatique et conception de puces quantiques, principalement sous Linux.',
      'about.nophoto': 'pas encore de photo',
      'about.nophoto2': '— ajoute-la dans _assets —',
      'game.title': 'Jeux — Muhammed Murad Chamaa',
      'game.heading': 'JEUX',
      'game.sub': "borne d'arcade au crépuscule — la table de ping-pong derrière les cartes ne dort jamais",
      'game.research': 'RECHERCHE',
      'game.scroll': 'défile ↓ — la table continue de jouer toute seule',
      'game.artpending': 'image à venir',
      'code.title': 'Code — Muhammed Murad Chamaa',
      'code.heading': 'CODE',
      'code.sub': 'lignes de CV × le petit shell — il connaît ce dépôt',
      'code.placeholder': 'essaie : help',
      'code.select': 'Choisis une entrée. Ou tape',
      'code.select2': 'dans le terminal — il connaît le chemin.',
      'code.scrollcue': 'panneau descriptif défilant — les longues entrées défilent dans leur cadre',
      'code.bar': 'murad@gazi:~/cv',
      'term.booting': 'démarrage . . . ok',
      'term.loading': 'chargement du CV . . . ok',
      'term.loggedin': 'utilisateur murad connecté',
      'term.help': 'commandes disponibles :',
      'term.help.ls': 'lister les fichiers',
      'term.help.cat': 'lire un fichier (ex. cat resume.txt)',
      'term.help.whoami': "c'est qui ce type",
      'term.help.links': 'contact / profils',
      'term.help.clear': "effacer l'écran",
      'term.help.more': 'tout est aussi dans les lignes de CV à droite →',
      'term.nosuchfile': 'fichier introuvable',
      'term.notfound': 'commande introuvable (essaie'
    },
    ar: {
      'nav.main': 'الرئيسية', 'nav.about': 'نبذة', 'nav.game': 'ألعاب', 'nav.code': 'كود',
      'nav.lang': 'اللغة',
      'index.welcome': 'أهلاً',
      'index.tagline': 'مهندس حاسوب',
      'index.hint': 'انقر على الماء — إنه يسمعك',
      'index.nav.about': 'نبذة عني', 'index.nav.game': 'ألعاب', 'index.nav.code': 'كود',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'نبذة عني — Muhammed Murad Chamaa',
      'about.heading': 'نبذة عني',
      'about.sub': 'مهندس حاسوب',
      'about.admin': 'للمشرف: هذه الصفحة تقرأ',
      'about.admin2': 'لتحديثها شغّل',
      'about.note': 'جائزة البرمجية الأكثر أصالة، TEKNOFEST 2025.',
      'about.blurb': 'أركّز على تطوير الألعاب وتعلّم الآلة وتصميم الرقائق الكمية، وأعمل أساساً في بيئة لينكس.',
      'about.nophoto': 'لا توجد صورة بعد',
      'about.nophoto2': '— أضف واحدة إلى _assets —',
      'game.title': 'ألعاب — Muhammed Murad Chamaa',
      'game.heading': 'ألعاب',
      'game.sub': 'آلة أركيد عند الغروب — طاولة كرة الطاولة خلف البطاقات لا تنام أبداً',
      'game.research': 'أبحاث',
      'game.scroll': 'مرّر للأسفل ↓ — الطاولة تستمر باللعب وحدها',
      'game.artpending': 'الصورة قيد الإعداد',
      'code.title': 'الكود — Muhammed Murad Chamaa',
      'code.heading': 'الكود',
      'code.sub': 'أسطر السيرة × الطرفية الصغيرة — تعرف طريقها في هذا المستودع',
      'code.placeholder': 'جرّب: help',
      'code.select': 'اختر سطراً. أو اكتب',
      'code.select2': 'في الطرفية — تعرف الطريق هنا.',
      'code.scrollcue': 'لوحة وصف قابلة للتمرير — الأسطر الطويلة تتمرر داخل صندوقها',
      'code.bar': 'murad@gazi:~/السيرة',
      'term.booting': 'جارٍ الإقلاع . . . تم',
      'term.loading': 'جارٍ تحميل السيرة . . . تم',
      'term.loggedin': 'المستخدم murad سجّل الدخول',
      'term.help': 'الأوامر المتاحة:',
      'term.help.ls': 'سرد الملفات',
      'term.help.cat': 'قراءة ملف (مثال: cat resume.txt)',
      'term.help.whoami': 'من هذا الشخص',
      'term.help.links': 'التواصل / الملفات الشخصية',
      'term.help.clear': 'مسح الشاشة',
      'term.help.more': 'كل شيء موجود أيضاً في أسطر السيرة على اليمين →',
      'term.nosuchfile': 'لا يوجد ملف بهذا الاسم',
      'term.notfound': 'الأمر غير موجود (جرّب'
    },
    bn: {
      'nav.main': 'প্রধান', 'nav.about': 'পরিচিতি', 'nav.game': 'গেম', 'nav.code': 'কোড',
      'nav.lang': 'ভাষা',
      'index.welcome': 'স্বাগতম',
      'index.tagline': 'কম্পিউটার প্রকৌশলী',
      'index.hint': 'পানিতে ক্লিক করুন — এটি শোনে',
      'index.nav.about': 'আমার সম্পর্কে', 'index.nav.game': 'গেম', 'index.nav.code': 'কোড',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'আমার সম্পর্কে — Muhammed Murad Chamaa',
      'about.heading': 'আমার সম্পর্কে',
      'about.sub': 'কম্পিউটার প্রকৌশলী',
      'about.admin': 'অ্যাডমিনের জন্য: এই পাতা পড়ে',
      'about.admin2': 'হালনাগাদ করতে চালান',
      'about.note': 'TEKNOFEST 2025-এ সবচেয়ে মৌলিক সফটওয়্যার পুরস্কার।',
      'about.blurb': 'গেম ডেভেলপমেন্ট, মেশিন লার্নিং ও কোয়ান্টাম চিপ ডিজাইনে মনোনিবেশ; প্রধানত লিনাক্স পরিবেশে কাজ।',
      'about.nophoto': 'এখনো ছবি নেই',
      'about.nophoto2': '— _assets-এ একটি যোগ করুন —',
      'game.title': 'গেম — Muhammed Murad Chamaa',
      'game.heading': 'গেম',
      'game.sub': 'সন্ধ্যার আর্কেড কেবিনেট — কার্ডের পিছনের পিং-পং টেবিল কখনো ঘুমায় না',
      'game.research': 'গবেষণা',
      'game.scroll': 'স্ক্রল ↓ — টেবিল নিজে নিজেই খেলতে থাকে',
      'game.artpending': 'ছবি বাকি',
      'code.title': 'কোড — Muhammed Murad Chamaa',
      'code.heading': 'কোড',
      'code.sub': 'রেজুমে সারি × ছোট শেল — এই রিপো চেনে',
      'code.placeholder': 'চেষ্টা করুন: help',
      'code.select': 'একটি সারি বাছুন। অথবা টার্মিনালে',
      'code.select2': 'লিখুন — এখানকার পথ চেনে।',
      'code.scrollcue': 'স্ক্রলযোগ্য বিবরণ প্যানেল — লম্বা সারি বাক্সের ভিতরে স্ক্রল হয়',
      'code.bar': 'murad@gazi:~/resume',
      'term.booting': 'বুট হচ্ছে . . . ঠিক',
      'term.loading': 'রেজুমে লোড হচ্ছে . . . ঠিক',
      'term.loggedin': 'ব্যবহারকারী murad প্রবেশ করেছেন',
      'term.help': 'উপলব্ধ কমান্ড:',
      'term.help.ls': 'ফাইল তালিকা',
      'term.help.cat': 'ফাইল পড়ুন (যেমন cat resume.txt)',
      'term.help.whoami': 'এই লোকটি কে',
      'term.help.links': 'যোগাযোগ / প্রোফাইল',
      'term.help.clear': 'স্ক্রিন পরিষ্কার করুন',
      'term.help.more': 'সবকিছু ডানদিকের রেজুমে সারিতেও আছে →',
      'term.nosuchfile': 'এমন ফাইল নেই',
      'term.notfound': 'কমান্ড পাওয়া যায়নি (চেষ্টা করুন'
    },
    ru: {
      'nav.main': 'ГЛАВНАЯ', 'nav.about': 'ОБО МНЕ', 'nav.game': 'ИГРЫ', 'nav.code': 'КОД',
      'nav.lang': 'язык',
      'index.welcome': 'привет',
      'index.tagline': 'инженер-программист',
      'index.hint': 'нажми на воду — она слышит',
      'index.nav.about': 'обо мне', 'index.nav.game': 'игры', 'index.nav.code': 'код',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'Обо мне — Muhammed Murad Chamaa',
      'about.heading': 'обо мне',
      'about.sub': 'инженер-программист',
      'about.admin': 'для админа: эта страница читает',
      'about.admin2': '— чтобы обновить, запусти',
      'about.note': 'Награда за самое оригинальное ПО, TEKNOFEST 2025.',
      'about.blurb': 'Разработка игр, машинное обучение и проектирование квантовых чипов, преимущественно в среде Linux.',
      'about.nophoto': 'фото пока нет',
      'about.nophoto2': '— добавь его в _assets —',
      'game.title': 'Игры — Muhammed Murad Chamaa',
      'game.heading': 'ИГРЫ',
      'game.sub': 'аркадный автомат в сумерках — стол для пинг-понга за карточками никогда не спит',
      'game.research': 'ИССЛЕДОВАНИЯ',
      'game.scroll': 'прокрути ↓ — стол продолжает играть сам',
      'game.artpending': 'изображение готовится',
      'code.title': 'Код — Muhammed Murad Chamaa',
      'code.heading': 'КОД',
      'code.sub': 'строки резюме × маленькая оболочка — она знает этот репозиторий',
      'code.placeholder': 'попробуй: help',
      'code.select': 'Выбери строку. Или введи',
      'code.select2': 'в терминале — он здесь всё знает.',
      'code.scrollcue': 'прокручиваемая панель описания — длинные записи прокручиваются внутри',
      'code.bar': 'murad@gazi:~/резюме',
      'term.booting': 'загрузка . . . ок',
      'term.loading': 'загружаю резюме . . . ок',
      'term.loggedin': 'пользователь murad вошёл',
      'term.help': 'доступные команды:',
      'term.help.ls': 'список файлов',
      'term.help.cat': 'прочитать файл (напр. cat resume.txt)',
      'term.help.whoami': 'кто это вообще',
      'term.help.links': 'контакты / профили',
      'term.help.clear': 'очистить экран',
      'term.help.more': 'всё это есть и в строках резюме справа →',
      'term.nosuchfile': 'нет такого файла',
      'term.notfound': 'команда не найдена (попробуй'
    },
    pt: {
      'nav.main': 'INÍCIO', 'nav.about': 'SOBRE', 'nav.game': 'JOGOS', 'nav.code': 'CÓDIGO',
      'nav.lang': 'idioma',
      'index.welcome': 'olá',
      'index.tagline': 'engenheiro de computação',
      'index.hint': 'clique na água — ela escuta',
      'index.nav.about': 'sobre mim', 'index.nav.game': 'jogos', 'index.nav.code': 'código',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'Sobre mim — Muhammed Murad Chamaa',
      'about.heading': 'sobre mim',
      'about.sub': 'engenheiro de computação',
      'about.admin': 'para o admin: esta página lê',
      'about.admin2': '— para atualizá-la, execute',
      'about.note': 'Prêmio de Software Mais Original, TEKNOFEST 2025.',
      'about.blurb': 'Foco em desenvolvimento de jogos, aprendizado de máquina e projeto de chips quânticos, principalmente em ambiente Linux.',
      'about.nophoto': 'ainda sem foto',
      'about.nophoto2': '— adicione uma em _assets —',
      'game.title': 'Jogos — Muhammed Murad Chamaa',
      'game.heading': 'JOGOS',
      'game.sub': 'fliperama ao anoitecer — a mesa de ping-pong atrás dos cartões nunca dorme',
      'game.research': 'PESQUISA',
      'game.scroll': 'role ↓ — a mesa continua jogando sozinha',
      'game.artpending': 'arte pendente',
      'code.title': 'Código — Muhammed Murad Chamaa',
      'code.heading': 'CÓDIGO',
      'code.sub': 'linhas do currículo × o pequeno shell — ele conhece este repositório',
      'code.placeholder': 'tente: help',
      'code.select': 'Escolha uma entrada. Ou digite',
      'code.select2': 'no terminal — ele conhece o caminho.',
      'code.scrollcue': 'painel de descrição rolável — entradas longas rolam dentro da caixa',
      'code.bar': 'murad@gazi:~/curriculo',
      'term.booting': 'iniciando . . . ok',
      'term.loading': 'carregando currículo . . . ok',
      'term.loggedin': 'usuário murad conectado',
      'term.help': 'comandos disponíveis:',
      'term.help.ls': 'listar arquivos',
      'term.help.cat': 'ler um arquivo (ex. cat resume.txt)',
      'term.help.whoami': 'quem é esse cara',
      'term.help.links': 'contato / perfis',
      'term.help.clear': 'limpar a tela',
      'term.help.more': 'tudo também está nas linhas do currículo à direita →',
      'term.nosuchfile': 'arquivo não encontrado',
      'term.notfound': 'comando não encontrado (tente'
    },
    id: {
      'nav.main': 'UTAMA', 'nav.about': 'TENTANG', 'nav.game': 'GAME', 'nav.code': 'KODE',
      'nav.lang': 'bahasa',
      'index.welcome': 'halo',
      'index.tagline': 'insinyur komputer',
      'index.hint': 'klik airnya — ia mendengar',
      'index.nav.about': 'tentang saya', 'index.nav.game': 'game', 'index.nav.code': 'kode',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'Tentang Saya — Muhammed Murad Chamaa',
      'about.heading': 'tentang saya',
      'about.sub': 'insinyur komputer',
      'about.admin': 'untuk admin: halaman ini membaca',
      'about.admin2': '— untuk memperbaruinya, jalankan',
      'about.note': 'Penghargaan Perangkat Lunak Paling Orisinal, TEKNOFEST 2025.',
      'about.blurb': 'Berfokus pada pengembangan game, pembelajaran mesin, dan desain chip kuantum, terutama di lingkungan Linux.',
      'about.nophoto': 'belum ada foto',
      'about.nophoto2': '— tambahkan ke _assets —',
      'game.title': 'Game — Muhammed Murad Chamaa',
      'game.heading': 'GAME',
      'game.sub': 'mesin arkade saat senja — meja ping-pong di balik kartu tidak pernah tidur',
      'game.research': 'RISET',
      'game.scroll': 'gulir ↓ — mejanya terus bermain sendiri',
      'game.artpending': 'gambar menyusul',
      'code.title': 'Kode — Muhammed Murad Chamaa',
      'code.heading': 'KODE',
      'code.sub': 'baris resume × shell kecil — ia tahu seluk-beluk repo ini',
      'code.placeholder': 'coba: help',
      'code.select': 'Pilih satu entri. Atau ketik',
      'code.select2': 'di terminal — ia tahu jalannya.',
      'code.scrollcue': 'panel deskripsi yang bisa digulir — entri panjang menggulir di dalam kotak',
      'code.bar': 'murad@gazi:~/resume',
      'term.booting': 'memulai . . . ok',
      'term.loading': 'memuat resume . . . ok',
      'term.loggedin': 'pengguna murad masuk',
      'term.help': 'perintah tersedia:',
      'term.help.ls': 'daftar berkas',
      'term.help.cat': 'baca berkas (mis. cat resume.txt)',
      'term.help.whoami': 'siapa orang ini',
      'term.help.links': 'kontak / profil',
      'term.help.clear': 'bersihkan layar',
      'term.help.more': 'semuanya juga ada di baris resume di kanan →',
      'term.nosuchfile': 'berkas tidak ditemukan',
      'term.notfound': 'perintah tidak ditemukan (coba'
    },
    de: {
      'nav.main': 'START', 'nav.about': 'ÜBER MICH', 'nav.game': 'SPIELE', 'nav.code': 'CODE',
      'nav.lang': 'Sprache',
      'index.welcome': 'hallo',
      'index.tagline': 'Informatikingenieur',
      'index.hint': 'klick aufs Wasser — es hört dich',
      'index.nav.about': 'über mich', 'index.nav.game': 'spiele', 'index.nav.code': 'code',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'Über mich — Muhammed Murad Chamaa',
      'about.heading': 'über mich',
      'about.sub': 'Informatikingenieur',
      'about.admin': 'für den Admin: diese Seite liest',
      'about.admin2': '— zum Aktualisieren ausführen:',
      'about.note': 'Preis für die originellste Software, TEKNOFEST 2025.',
      'about.blurb': 'Schwerpunkte: Spieleentwicklung, maschinelles Lernen und Quantenchip-Design, überwiegend unter Linux.',
      'about.nophoto': 'noch kein Foto',
      'about.nophoto2': '— eins in _assets ablegen —',
      'game.title': 'Spiele — Muhammed Murad Chamaa',
      'game.heading': 'SPIELE',
      'game.sub': 'Spielhalle in der Dämmerung — der Tischtennistisch hinter den Karten schläft nie',
      'game.research': 'FORSCHUNG',
      'game.scroll': 'scrollen ↓ — der Tisch spielt von allein weiter',
      'game.artpending': 'Bild folgt',
      'code.title': 'Code — Muhammed Murad Chamaa',
      'code.heading': 'CODE',
      'code.sub': 'Lebenslauf-Zeilen × die kleine Shell — kennt sich hier aus',
      'code.placeholder': 'versuch: help',
      'code.select': 'Wähle einen Eintrag. Oder tippe',
      'code.select2': 'ins Terminal — hier kennt er sich aus.',
      'code.scrollcue': 'scrollbares Beschreibungsfeld — lange Einträge scrollen im Kasten',
      'code.bar': 'murad@gazi:~/lebenslauf',
      'term.booting': 'starte . . . ok',
      'term.loading': 'lade Lebenslauf . . . ok',
      'term.loggedin': 'Benutzer murad angemeldet',
      'term.help': 'verfügbare Befehle:',
      'term.help.ls': 'Dateien auflisten',
      'term.help.cat': 'Datei lesen (z. B. cat resume.txt)',
      'term.help.whoami': 'wer ist das',
      'term.help.links': 'Kontakt / Profile',
      'term.help.clear': 'Bildschirm leeren',
      'term.help.more': 'alles steht auch in den Lebenslauf-Zeilen rechts →',
      'term.nosuchfile': 'Datei nicht gefunden',
      'term.notfound': 'Befehl nicht gefunden (versuch'
    },
    ja: {
      'nav.main': 'ホーム', 'nav.about': '私について', 'nav.game': 'ゲーム', 'nav.code': 'コード',
      'nav.lang': '言語',
      'index.welcome': 'ようこそ',
      'index.tagline': 'コンピュータエンジニア',
      'index.hint': '水面をクリック — 聞こえています',
      'index.nav.about': '私について', 'index.nav.game': 'ゲーム', 'index.nav.code': 'コード',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': '私について — Muhammed Murad Chamaa',
      'about.heading': '私について',
      'about.sub': 'コンピュータエンジニア',
      'about.admin': '管理者向け：このページは',
      'about.admin2': 'を読みます。更新するには',
      'about.note': 'TEKNOFEST 2025 最優秀独創ソフトウェア賞。',
      'about.blurb': 'ゲーム開発、機械学習、量子チップ設計に注力し、主に Linux 環境で開発しています。',
      'about.nophoto': '写真はまだありません',
      'about.nophoto2': '— _assets に追加してください —',
      'game.title': 'ゲーム — Muhammed Murad Chamaa',
      'game.heading': 'ゲーム',
      'game.sub': '夕暮れのアーケード筐体 — カードの後ろの卓球台は決して眠らない',
      'game.research': '研究',
      'game.scroll': 'スクロール ↓ — 台はひとりで打ち続ける',
      'game.artpending': '画像準備中',
      'code.title': 'コード — Muhammed Murad Chamaa',
      'code.heading': 'コード',
      'code.sub': '経歴の行 × 小さなシェル — このリポジトリを知っている',
      'code.placeholder': '試す: help',
      'code.select': '項目を選ぶか、ターミナルに',
      'code.select2': 'と入力 — ここは道を知っています。',
      'code.scrollcue': 'スクロールできる説明パネル — 長い項目は枠内でスクロールします',
      'code.bar': 'murad@gazi:~/経歴',
      'term.booting': '起動中 . . . ok',
      'term.loading': '経歴を読み込み中 . . . ok',
      'term.loggedin': 'ユーザー murad がログインしました',
      'term.help': '使用できるコマンド:',
      'term.help.ls': 'ファイル一覧',
      'term.help.cat': 'ファイルを読む（例: cat resume.txt）',
      'term.help.whoami': 'この人は誰',
      'term.help.links': '連絡先 / プロフィール',
      'term.help.clear': '画面を消す',
      'term.help.more': 'すべて右側の経歴の行にもあります →',
      'term.nosuchfile': 'そのファイルはありません',
      'term.notfound': 'コマンドが見つかりません（試す'
    },
    ko: {
      'nav.main': '메인', 'nav.about': '소개', 'nav.game': '게임', 'nav.code': '코드',
      'nav.lang': '언어',
      'index.welcome': '환영합니다',
      'index.tagline': '컴퓨터 엔지니어',
      'index.hint': '물을 클릭하세요 — 듣고 있어요',
      'index.nav.about': '소개', 'index.nav.game': '게임', 'index.nav.code': '코드',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': '소개 — Muhammed Murad Chamaa',
      'about.heading': '소개',
      'about.sub': '컴퓨터 엔지니어',
      'about.admin': '관리자용: 이 페이지는',
      'about.admin2': '를 읽습니다. 갱신하려면',
      'about.note': 'TEKNOFEST 2025 가장 독창적인 소프트웨어상.',
      'about.blurb': '게임 개발, 머신러닝, 양자 칩 설계에 집중하며 주로 Linux 환경에서 작업합니다.',
      'about.nophoto': '아직 사진이 없습니다',
      'about.nophoto2': '— _assets 에 추가하세요 —',
      'game.title': '게임 — Muhammed Murad Chamaa',
      'game.heading': '게임',
      'game.sub': '해질녘의 아케이드 캐비닛 — 카드 뒤의 탁구대는 결코 잠들지 않습니다',
      'game.research': '연구',
      'game.scroll': '스크롤 ↓ — 탁구대는 스스로 계속 칩니다',
      'game.artpending': '이미지 준비 중',
      'code.title': '코드 — Muhammed Murad Chamaa',
      'code.heading': '코드',
      'code.sub': '이력서 행 × 작은 셸 — 이 저장소를 잘 압니다',
      'code.placeholder': '시도: help',
      'code.select': '항목을 선택하거나 터미널에',
      'code.select2': '입력하세요 — 여기 길을 압니다.',
      'code.scrollcue': '스크롤 가능한 설명 패널 — 긴 항목은 상자 안에서 스크롤됩니다',
      'code.bar': 'murad@gazi:~/이력서',
      'term.booting': '부팅 중 . . . 완료',
      'term.loading': '이력서 불러오는 중 . . . 완료',
      'term.loggedin': '사용자 murad 로그인',
      'term.help': '사용 가능한 명령:',
      'term.help.ls': '파일 목록',
      'term.help.cat': '파일 읽기 (예: cat resume.txt)',
      'term.help.whoami': '이 사람은 누구',
      'term.help.links': '연락처 / 프로필',
      'term.help.clear': '화면 지우기',
      'term.help.more': '모든 내용은 오른쪽 이력서 행에도 있습니다 →',
      'term.nosuchfile': '그런 파일이 없습니다',
      'term.notfound': '명령을 찾을 수 없습니다 (시도'
    },
    it: {
      'nav.main': 'HOME', 'nav.about': 'CHI SONO', 'nav.game': 'GIOCHI', 'nav.code': 'CODICE',
      'nav.lang': 'lingua',
      'index.welcome': 'ciao',
      'index.tagline': 'ingegnere informatico',
      'index.hint': "clicca sull'acqua — ti sente",
      'index.nav.about': 'chi sono', 'index.nav.game': 'giochi', 'index.nav.code': 'codice',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'Chi sono — Muhammed Murad Chamaa',
      'about.heading': 'chi sono',
      'about.sub': 'ingegnere informatico',
      'about.admin': "per l'admin: questa pagina legge",
      'about.admin2': '— per aggiornarla, esegui',
      'about.note': 'Premio per il software più originale, TEKNOFEST 2025.',
      'about.blurb': 'Attività in sviluppo di giochi, apprendimento automatico e progettazione di chip quantistici, principalmente in ambiente Linux.',
      'about.nophoto': 'ancora nessuna foto',
      'about.nophoto2': '— aggiungine una in _assets —',
      'game.title': 'Giochi — Muhammed Murad Chamaa',
      'game.heading': 'GIOCHI',
      'game.sub': 'cabinato arcade al crepuscolo — il tavolo da ping-pong dietro le schede non dorme mai',
      'game.research': 'RICERCA',
      'game.scroll': 'scorri ↓ — il tavolo continua a giocare da solo',
      'game.artpending': 'immagine in arrivo',
      'code.title': 'Codice — Muhammed Murad Chamaa',
      'code.heading': 'CODICE',
      'code.sub': 'righe del curriculum × la piccola shell — conosce questo repository',
      'code.placeholder': 'prova: help',
      'code.select': 'Scegli una voce. Oppure digita',
      'code.select2': 'nel terminale — qui sa come muoversi.',
      'code.scrollcue': 'pannello descrittivo scorrevole — le voci lunghe scorrono nel riquadro',
      'code.bar': 'murad@gazi:~/curriculum',
      'term.booting': 'avvio . . . ok',
      'term.loading': 'carico il curriculum . . . ok',
      'term.loggedin': 'utente murad connesso',
      'term.help': 'comandi disponibili:',
      'term.help.ls': 'elenca i file',
      'term.help.cat': 'leggi un file (es. cat resume.txt)',
      'term.help.whoami': 'chi è questo tizio',
      'term.help.links': 'contatti / profili',
      'term.help.clear': 'pulisci lo schermo',
      'term.help.more': 'tutto è anche nelle righe del curriculum a destra →',
      'term.nosuchfile': 'file inesistente',
      'term.notfound': 'comando non trovato (prova'
    },
    pl: {
      'nav.main': 'START',
      'nav.about': 'O MNIE',
      'nav.game': 'GRY',
      'nav.code': 'KOD',
      'nav.lang': 'język',
      'index.welcome': 'witaj',
      'index.tagline': 'inżynier informatyk',
      'index.hint': 'kliknij wodę — słyszy cię',
      'index.nav.about': 'o mnie',
      'index.nav.game': 'gry',
      'index.nav.code': 'kod',
      'title.index': 'Muhammed Murad Chamaa',
      'about.title': 'O mnie — Muhammed Murad Chamaa',
      'about.heading': 'o mnie',
      'about.sub': 'inżynier informatyk',
      'about.admin': 'dla administratora: ta strona czyta',
      'about.admin2': '— aby ją zaktualizować, uruchom',
      'about.note': 'Nagroda za najbardziej oryginalne oprogramowanie, TEKNOFEST 2025.',
      'about.blurb': 'Tworzenie gier, uczenie maszynowe i projektowanie chipów kwantowych, głównie w środowisku Linux.',
      'about.nophoto': 'brak zdjęcia',
      'about.nophoto2': '— dodaj je do _assets —',
      'game.title': 'Gry — Muhammed Murad Chamaa',
      'game.heading': 'GRY',
      'game.sub': 'automat o zmierzchu — stół do ping-ponga za kartami nigdy nie śpi',
      'game.research': 'BADANIA',
      'game.scroll': 'przewiń ↓ — stół gra dalej sam',
      'game.artpending': 'grafika wkrótce',
      'code.title': 'Kod — Muhammed Murad Chamaa',
      'code.heading': 'KOD',
      'code.sub': 'wiersze CV × mała powłoka — dobrze zna to repozytorium',
      'code.placeholder': 'spróbuj: help',
      'code.select': 'Wybierz pozycję. Albo wpisz',
      'code.select2': 'w terminalu — dobrze się tu orientuje.',
      'code.scrollcue': 'przewijany panel opisu — długie wpisy przewijają się w ramce',
      'code.bar': 'murad@gazi:~/cv',
      'term.booting': 'uruchamianie . . . ok',
      'term.loading': 'wczytywanie CV . . . ok',
      'term.loggedin': 'użytkownik murad zalogowany',
      'term.help': 'dostępne polecenia:',
      'term.help.ls': 'lista plików',
      'term.help.cat': 'czytaj plik (np. cat resume.txt)',
      'term.help.whoami': 'kto to jest',
      'term.help.links': 'kontakt / profile',
      'term.help.clear': 'wyczyść ekran',
      'term.help.more': 'wszystko jest też w wierszach CV po prawej →',
      'term.nosuchfile': 'nie ma takiego pliku',
      'term.notfound': 'nie znaleziono polecenia (spróbuj'
    }
  };/*LANGEND*/

  /* ── runtime ─────────────────────────────────────────────────────── */
  const LS_KEY = 'mmc-lang';

  function detect() {
    let forced = null;
    try { forced = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    if (forced && S[forced]) return forced;
    try {
      const saved = localStorage.getItem(LS_KEY);
      if (saved && S[saved]) return saved;
    } catch (e) {}
    // navigator.languages, longest-prefix match (e.g. pt-BR → pt, zh-Hant → zh)
    const nav = navigator.languages && navigator.languages.length
      ? navigator.languages : [navigator.language || 'en'];
    for (const tag of nav) {
      const low = String(tag).toLowerCase();
      if (S[low]) return low;
      const base = low.split('-')[0];
      if (S[base]) return base;
    }
    return 'en';
  }

  let lang = detect();

  function t(key) {
    const pack = S[lang] || S.en;
    return (pack && pack[key] !== undefined) ? pack[key] : (S.en[key] !== undefined ? S.en[key] : key);
  }

  /* translated INFO.md content, when data.js provides it */
  function content() {
    const D = window.SITE_DATA || {};
    const T = D.translations || {};
    return T[lang] || null;
  }

  function apply(root) {
    const scope = root || document;

    scope.querySelectorAll('[data-i18n]').forEach(el => {
      const v = t(el.getAttribute('data-i18n'));
      if (v !== undefined) el.textContent = v;
    });

    scope.querySelectorAll('[data-i18n-attr]').forEach(el => {
      el.getAttribute('data-i18n-attr').split(';').forEach(pair => {
        const i = pair.indexOf(':');
        if (i < 1) return;
        const attr = pair.slice(0, i).trim(), key = pair.slice(i + 1).trim();
        el.setAttribute(attr, t(key));
      });
    });

    const title = scope.querySelector ? scope.querySelector('title[data-i18n]') : null;
    if (title) document.title = t(title.getAttribute('data-i18n'));

    document.documentElement.lang = lang;
    document.documentElement.dir = RTL[lang] ? 'rtl' : 'ltr';

    // let page scripts re-render anything that builds strings itself
    document.dispatchEvent(new CustomEvent('mmc:lang', { detail: { lang: lang, t: t, content: content() } }));
  }

  function setLang(next) {
    if (!S[next]) return;
    lang = next;
    try { localStorage.setItem(LS_KEY, next); } catch (e) {}
    apply();
    syncSelect();
  }

  /* ── language selector in the nav ───────────────────────────────── */
  /* A custom dropdown instead of a native <select>: the native list ignores
     the site's palette and fonts. The menu lives in <body> (the nav has a
     backdrop-filter, which would turn position:fixed into nav-relative). */
  let pickerBtn = null, pickerMenu = null;

  function nameOf(code) {
    for (const [c, n] of LANGS) if (c === code) return n;
    return code;
  }

  function syncSelect() {
    if (!pickerBtn) return;
    pickerBtn.querySelector('.lang-cur').textContent = nameOf(lang);
    pickerBtn.setAttribute('aria-label', t('nav.lang') + ': ' + nameOf(lang));
    pickerBtn.parentNode.setAttribute('title', t('nav.lang'));
    pickerMenu.querySelectorAll('[role="option"]').forEach(li => {
      const on = li.dataset.code === lang;
      li.setAttribute('aria-selected', on ? 'true' : 'false');
      li.classList.toggle('on', on);
    });
  }

  function placeMenu() {
    const r = pickerBtn.getBoundingClientRect();
    const w = Math.min(308, window.innerWidth - 16);
    const rtl = document.documentElement.dir === 'rtl';
    let left = rtl ? r.left : r.right - w;
    left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
    const top = r.bottom + 8;
    pickerMenu.style.width = w + 'px';
    pickerMenu.style.left = left + 'px';
    pickerMenu.style.top = top + 'px';
    pickerMenu.style.maxHeight = Math.max(160, window.innerHeight - top - 12) + 'px';
  }

  function openMenu() {
    if (!pickerMenu.hidden) return;
    pickerMenu.hidden = false;
    pickerBtn.setAttribute('aria-expanded', 'true');
    placeMenu();
    const cur = pickerMenu.querySelector('.on') || pickerMenu.querySelector('[role="option"]');
    cur.focus({ preventScroll: false });
  }

  function closeMenu(refocus) {
    if (!pickerMenu || pickerMenu.hidden) return;
    pickerMenu.hidden = true;
    pickerBtn.setAttribute('aria-expanded', 'false');
    if (refocus) pickerBtn.focus();
  }

  function pick(code) {
    closeMenu(true);
    if (code !== lang) setLang(code);
  }

  function injectSelect() {
    if (document.querySelector('.lang-picker')) return;

    // index.html has no nav bar, so the picker floats in the corner there
    const host = document.querySelector('.site-nav');
    if (!host) {
      const float = document.createElement('div');
      float.className = 'lang-float';
      document.body.appendChild(float);
      buildPicker(float);
      return;
    }
    buildPicker(host);
  }

  function buildPicker(nav) {
    const wrap = document.createElement('div');
    wrap.className = 'lang-picker';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lang-btn';
    btn.id = 'lang-select';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="lang-globe" aria-hidden="true">◇</span>' +
                    '<span class="lang-cur"></span>' +
                    '<svg class="lang-chev" width="9" height="6" viewBox="0 0 9 6" aria-hidden="true">' +
                    '<path d="M1 1l3.5 3.5L8 1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    wrap.appendChild(btn);
    nav.appendChild(wrap);

    const menu = document.createElement('ul');
    menu.className = 'lang-menu';
    menu.setAttribute('role', 'listbox');
    menu.hidden = true;
    for (const [code, name] of LANGS) {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.tabIndex = -1;
      li.dataset.code = code;
      // each name in its own language/direction so every script renders right
      li.innerHTML = '<span class="lang-name"></span><span class="lang-code"></span>';
      const nm = li.querySelector('.lang-name');
      nm.textContent = name;
      nm.lang = code;
      nm.dir = RTL[code] ? 'rtl' : 'ltr';
      li.querySelector('.lang-code').textContent = code.toUpperCase();
      li.addEventListener('click', () => pick(code));
      menu.appendChild(li);
    }
    document.body.appendChild(menu);
    pickerBtn = btn; pickerMenu = menu;

    btn.addEventListener('click', () => (menu.hidden ? openMenu() : closeMenu(false)));
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openMenu(); }
    });
    menu.addEventListener('keydown', e => {
      const items = [...menu.querySelectorAll('[role="option"]')];
      const i = items.indexOf(document.activeElement);
      const go = n => { e.preventDefault(); items[(n + items.length) % items.length].focus(); };
      if (e.key === 'ArrowDown') go(i + 1);
      else if (e.key === 'ArrowUp') go(i - 1);
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(items.length - 1);
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i >= 0) pick(items[i].dataset.code); }
      else if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
      else if (e.key === 'Tab') closeMenu(false);
      else if (e.key.length === 1) {                      // type-ahead by first letter
        const k = e.key.toLowerCase();
        const hit = items.find((li, j) => j > i && li.textContent.toLowerCase().startsWith(k))
                 || items.find(li => li.textContent.toLowerCase().startsWith(k));
        if (hit) hit.focus();
      }
    });
    document.addEventListener('pointerdown', e => {
      if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) closeMenu(false);
    });
    window.addEventListener('resize', () => { if (!menu.hidden) placeMenu(); });
    window.addEventListener('scroll', () => closeMenu(false), { passive: true });
    syncSelect();
  }

  function boot() {
    injectSelect();
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.MMC_I18N = {
    langs: LANGS,
    strings: S,
    rtl: RTL,
    t: t,
    apply: apply,
    set: setLang,
    content: content,
    get lang() { return lang; }
  };
})();
