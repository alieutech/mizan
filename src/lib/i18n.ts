export type Lang = 'en' | 'ar'

export interface Translations {
  surahs: string
  search: string
  saved: string
  heroTitle: string
  heroSub: string
  placeholder: string
  findVerses: string
  finding: string
  searchAgain: string
  yourCollection: string
  emptyTitle: string
  emptySub: string
  browseQuran: string
  allSurahsSub: string
  allSurahs: string
  surah: string
  searchQuran: string
  searchSub: string
  searchPlaceholder: string
  noResults: string
  votd: string
  tafsir: string
  ibnKathir: string
  play: string
  pause: string
  copy: string
  copied: string
  onboardingTitle: string
  onboardingSub: string
  tryOne: string
  getStarted: string
  onboardingPrompts: string[]
  privacy: string
  terms: string
  hackathon: string
  save: string
  savedFor: string
  savedHere: string
  loading: string
  noTafsir: string
  noTranslation: string
  audioFailed: string
  orChoose: string
  aiNote: string
  listNote: string
  sources: string
  ayahCount: string
  makkah: string
  madinah: string
  urgent: string
  errors: Record<'invalid' | 'too-many' | 'no-theme' | 'no-match' | 'no-quran' | 'offline', string>
}

const en: Translations = {
  surahs: 'Surahs',
  search: 'Search',
  saved: 'Saved',
  heroTitle: "The Quran has a verse\nfor what you're carrying.",
  heroSub: 'Write what you are going through, or choose a subject, and read ayahs about it.',
  placeholder: "Share what you're carrying — a struggle, a question, a feeling, a moment of gratitude…",
  findVerses: 'Find My Verses',
  finding: 'Finding ayahs…',
  searchAgain: 'New search',
  yourCollection: 'Your Collection',
  emptyTitle: 'Your collection is empty.',
  emptySub: 'Press the bookmark on an ayah to keep it here.',
  browseQuran: 'Browse the Quran',
  allSurahsSub: 'All 114 Surahs — tap to read',
  allSurahs: 'All Surahs',
  surah: 'Surah',
  searchQuran: 'Search the Quran',
  searchSub: 'Search by keyword across all verses',
  searchPlaceholder: 'For example: patience, mercy, light',
  noResults: 'No results found for',
  votd: 'Verse of the Day',
  tafsir: 'Tafsir',
  ibnKathir: 'Tafsir Ibn Kathir (abridged)',
  play: 'Play',
  pause: 'Pause',
  copy: 'Copy',
  copied: 'Copied',
  onboardingTitle: 'Welcome to Mizan',
  onboardingSub: 'Write what you are going through, or choose a subject. Mizan shows you ayahs about it, with a translation, tafsir and recitation.',
  tryOne: 'Try one of these',
  getStarted: 'Get Started',
  onboardingPrompts: [
    "I'm feeling overwhelmed and don't know where to turn",
    "I'm struggling to forgive someone who hurt me",
    "I'm scared about the future and what lies ahead",
    "I'm grateful for a blessing and want to reflect",
  ],
  privacy: 'Privacy Policy',
  terms: 'Terms of Service',
  hackathon: 'Built for the Quran Foundation Hackathon',
  save: 'Save',
  savedFor: 'Saved for:',
  savedHere: 'Saved on this device only.',
  loading: 'Loading…',
  noTafsir: 'There is no tafsir for this ayah in our source.',
  noTranslation: 'The translation could not be loaded.',
  audioFailed: 'The recitation could not be played.',
  orChoose: 'Or choose a subject',
  aiNote: 'What you write is sent to Claude, an AI, only to find its subject. The ayahs come from our own list. AI does not write any ayah, translation or explanation. Please leave out names.',
  listNote: 'This list of ayahs is a draft that a scholar has not checked yet. Mizan does not give rulings: for those, ask a scholar.',
  sources: 'Quran text, translation (Saheeh International), tafsir (Ibn Kathir) and recitation (Mishary Alafasy) from Quran Foundation.',
  ayahCount: 'Ayahs:',
  makkah: 'Makkah',
  madinah: 'Madinah',
  urgent: 'If you might hurt yourself, or someone is hurting you, please do not stay alone with it. Call the emergency number of your country, or go to someone you trust now.',
  errors: {
    invalid: 'Please write a few words, 600 characters at most.',
    'too-many': 'That was many searches in a short time. Please wait a few minutes, or choose a subject below the box.',
    'no-theme': 'We could not find a subject for this. Try other words, or choose a subject below the box.',
    'no-match': 'We cannot read messages right now. You can still choose a subject below the box.',
    'no-quran': 'This could not be loaded from Quran Foundation. Please try again in a while.',
    offline: 'There is no connection. Please check your internet and try again.',
  },
}

const ar: Translations = {
  surahs: 'السور',
  search: 'بحث',
  saved: 'المحفوظات',
  heroTitle: 'في القرآن آية\nلما تحمله في قلبك.',
  heroSub: 'اكتب ما تمر به، أو اختر موضوعًا، واقرأ آيات فيه.',
  placeholder: 'شارك ما يثقل عليك — صراع، سؤال، شعور، أو لحظة امتنان…',
  findVerses: 'ابحث عن آياتي',
  finding: 'جارٍ البحث…',
  searchAgain: 'بحث جديد',
  yourCollection: 'مجموعتك',
  emptyTitle: 'مجموعتك فارغة.',
  emptySub: 'اضغط علامة الحفظ عند الآية لتبقى هنا.',
  browseQuran: 'تصفح القرآن',
  allSurahsSub: 'جميع السور الـ١١٤ — اضغط للقراءة',
  allSurahs: 'جميع السور',
  surah: 'سورة',
  searchQuran: 'ابحث في القرآن',
  searchSub: 'بحث بالكلمات الرئيسية في جميع الآيات',
  searchPlaceholder: 'مثال: صبر، رحمة، نور',
  noResults: 'لا توجد نتائج لـ',
  votd: 'آية اليوم',
  tafsir: 'تفسير',
  ibnKathir: 'تفسير ابن كثير (مختصر، بالإنجليزية)',
  play: 'تشغيل',
  pause: 'إيقاف',
  copy: 'نسخ',
  copied: 'تم النسخ',
  onboardingTitle: 'أهلاً بك في ميزان',
  onboardingSub: 'اكتب ما تمر به أو اختر موضوعًا، فيعرض لك ميزان آيات فيه، مع ترجمة إنجليزية وتفسير وتلاوة.',
  tryOne: 'جرّب أحد هذه',
  getStarted: 'ابدأ',
  onboardingPrompts: [
    'أشعر بالإرهاق ولا أعرف إلى أين أتجه',
    'أعاني في العفو عن شخص آذاني',
    'أخاف من المستقبل وما يخبئه',
    'أنا ممتنّ لنعمة وأريد التأمل',
  ],
  privacy: 'سياسة الخصوصية',
  terms: 'شروط الخدمة',
  hackathon: 'مبني لهاكاثون مؤسسة القرآن',
  save: 'حفظ',
  savedFor: 'حُفظت من أجل:',
  savedHere: 'محفوظة على هذا الجهاز فقط.',
  loading: 'جارٍ التحميل…',
  noTafsir: 'لا يوجد تفسير لهذه الآية في مصدرنا.',
  noTranslation: 'تعذّر تحميل الترجمة.',
  audioFailed: 'تعذّر تشغيل التلاوة.',
  orChoose: 'أو اختر موضوعًا',
  aiNote: 'يُرسَل ما تكتبه إلى Claude، وهو ذكاء اصطناعي، لمعرفة موضوعه فقط. أما الآيات فمن قائمتنا، ولا يكتب الذكاء الاصطناعي أي آية أو ترجمة أو شرح. نرجو عدم ذكر الأسماء.',
  listNote: 'قائمة الآيات هذه مسودة لم يراجعها عالم بعد. ولا يقدّم ميزان فتاوى، فاسأل عنها أهل العلم.',
  sources: 'نص القرآن والترجمة (صحيح إنترناشيونال) والتفسير (ابن كثير) والتلاوة (مشاري العفاسي) من مؤسسة القرآن (Quran Foundation).',
  ayahCount: 'عدد الآيات:',
  makkah: 'مكية',
  madinah: 'مدنية',
  urgent: 'إن كنت قد تؤذي نفسك، أو كان أحد يؤذيك، فلا تبقَ وحدك مع ذلك. اتصل برقم الطوارئ في بلدك، أو اذهب الآن إلى شخص تثق به.',
  errors: {
    invalid: 'اكتب بضع كلمات، بحد أقصى 600 حرف.',
    'too-many': 'أجريت عمليات بحث كثيرة في وقت قصير. انتظر بضع دقائق، أو اختر موضوعًا أسفل المربع.',
    'no-theme': 'لم نجد موضوعًا لهذا. جرّب كلمات أخرى، أو اختر موضوعًا أسفل المربع.',
    'no-match': 'لا يمكننا قراءة الرسائل الآن. ما زال بإمكانك اختيار موضوع أسفل المربع.',
    'no-quran': 'تعذّر التحميل من مؤسسة القرآن. حاول مرة أخرى بعد قليل.',
    offline: 'لا يوجد اتصال. تحقق من الإنترنت وحاول مرة أخرى.',
  },
}

export const translations: Record<Lang, Translations> = { en, ar }
