export type ItemType = 'app' | 'service-product';

export type ProductCategoryId =
  | 'all'
  | 'smart-education'
  | 'school-education'
  | 'kids-education'
  | 'productivity-health'
  | 'charity-adhkar'
  | 'excel-sheets'
  | 'digital-services';

export type ReleaseStatus =
  | 'in-development'
  | 'beta'
  | 'web-live'
  | 'play-store-ready'
  | 'published';

export type ReleaseChannel = 'stable' | 'beta' | 'alpha' | 'dev';

export type ReleaseFileFormat =
  | 'APK'
  | 'AAB'
  | 'XLSX'
  | 'PDF'
  | 'ZIP'
  | 'WEB'
  | 'OTHER';

export interface ProductRelease {
  version: string;
  date: string;
  channel?: ReleaseChannel;
  versionCode?: number;
  minAndroid?: string;
  fileFormat?: ReleaseFileFormat;
  fileSizeMb?: number;
  sha256?: string;
  downloadUrl?: string | null;
  googlePlayUrl?: string | null;
  notesAr?: string[];
  notesEn?: string[];
}

export interface ChangelogEntry {
  version: string;
  date: string;
  titleAr: string;
  titleEn: string;
  notesAr: string[];
  notesEn: string[];
}

export interface ProductCategory {
  id: ProductCategoryId;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
  descriptionEn: string;
  scope: 'all' | ItemType;
}

export interface StoreProduct {
  id: string;
  slug: string;
  index: string;
  itemType: ItemType;
  category: Exclude<ProductCategoryId, 'all'>;
  nameAr: string;
  nameEn: string;
  displayTitleAr: string;
  displayTitleEn: string;
  shortDescAr: string;
  shortDescEn: string;
  /** Legacy alias kept synced with fullDescriptionAr/En for backward compatibility */
  fullDescAr: string;
  fullDescEn: string;
  fullDescriptionAr: string;
  fullDescriptionEn: string;
  featuresAr: string[];
  featuresEn: string[];
  /** Official icon/logo URL or relative path; falls back cleanly to monogram badge when null */
  iconUrl: string | null;
  accentHex: string;
  surfaceHex: string;
  textHex: string;
  iconText: string;
  version: string;
  platforms: Array<'Android' | 'Web' | 'Excel / Sheets' | 'Service'>;
  androidFormat: string;
  releaseStatus: ReleaseStatus;
  /** Kept for compatibility with earlier components */
  googlePlayStatus: ReleaseStatus;
  statusLabelAr: string;
  statusLabelEn: string;
  lastUpdated: string;
  changelog: ChangelogEntry[];
  /**
   * Optional real URLs to enable once items launch.
   * Keep null until officially verified — never insert placeholder/fake URLs.
   */
  webLaunchUrl: string | null;
  /** Optional live preview model links for service products */
  previewUrl1?: string | null;
  previewUrl2?: string | null;
  googlePlayUrl: string | null;
  apkDownloadUrl: string | null;
  /** Optional versioned release archive (undefined until real downloadable builds exist) */
  releases?: ProductRelease[];
  /** Optional Android integer build number (versionCode) */
  versionCode?: number;
  /** Optional downloadable artifact size in MB */
  fileSizeMb?: number;
  /** Optional 64-character hex SHA-256 checksum for primary downloadable file */
  sha256?: string;
  /** Optional minimum supported Android version */
  minAndroid?: string;
  /** Optional release channel classification */
  channel?: ReleaseChannel;
  /** Optional download URL or safe relative path for digital products (Excel/PDF/ZIP) */
  digitalDownloadUrl?: string | null;
  /** Optional hosting/provenance note (e.g., GitHub Releases, Google Drive) */
  sourceNote?: string;
  endorsement: 'A WADDAH AI Product';
  audienceAr: string;
  audienceEn: string;
  previewImagePath: string;
  /** Original storefront price label, preserved for catalog cards and details. */
  priceLabelAr?: string;
  priceLabelEn?: string;
  legacyTagAr?: string;
  legacyTagEn?: string;
  previewDescriptionAr?: string;
  previewDescriptionEn?: string;
  packagesAr?: Array<{ name: string; price: string; description: string }>;
  packagesEn?: Array<{ name: string; price: string; description: string }>;
  /** Optional second promotional card image for multi-model services */
  previewImagePath2?: string | null;
}

export const RELEASE_STATUS_META: Record<
  ReleaseStatus,
  { labelAr: string; labelEn: string }
> = {
  'in-development': {
    labelAr: 'قيد التطوير',
    labelEn: 'In Development',
  },
  beta: {
    labelAr: 'نسخة تجريبية (Beta)',
    labelEn: 'Beta Testing',
  },
  'web-live': {
    labelAr: 'متاح على الويب',
    labelEn: 'Web Live',
  },
  'play-store-ready': {
    labelAr: 'جاهز لمتجر Google Play',
    labelEn: 'Play Store Ready',
  },
  published: {
    labelAr: 'منشور ومتاح',
    labelEn: 'Published',
  },
};

const PLATFORM_LABELS_AR: Record<StoreProduct['platforms'][number], string> = {
  Android: 'Android',
  Web: 'الويب',
  'Excel / Sheets': 'Excel / Sheets',
  Service: 'خدمة رقمية',
};

export function formatPlatform(
  platform: StoreProduct['platforms'][number],
  lang: 'ar' | 'en'
): string {
  return lang === 'ar' ? PLATFORM_LABELS_AR[platform] ?? platform : platform;
}

const ANDROID_FORMAT_LABELS_AR: Record<string, string> = {
  'AAB Preparing': 'جاري تجهيز حزمة AAB',
  'APK / AAB Planned': 'حزمة APK / AAB مخطط لها',
  'Web + Android Planned': 'الويب + Android مخطط له',
  'Excel / Google Sheets': 'Excel / Google Sheets',
  'Digital Service': 'خدمة رقمية',
  'Technical Service': 'خدمة تقنية',
  'Digital Product': 'منتج رقمي',
  Planned: 'مخطط',
};

export function formatAndroidFormat(format: string, lang: 'ar' | 'en'): string {
  if (lang === 'en') return format;
  return ANDROID_FORMAT_LABELS_AR[format] ?? format;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: 'all',
    labelAr: 'الكل',
    labelEn: 'All',
    descriptionAr: 'جميع التطبيقات والمنتجات الرقمية والخدمات المعتمدة تحت علامة WADDAH AI.',
    descriptionEn: 'All applications, digital products, and services endorsed under WADDAH AI.',
    scope: 'all',
  },
  {
    id: 'smart-education',
    labelAr: 'التعليم الذكي',
    labelEn: 'Smart Education',
    descriptionAr: 'أدوات ذكية تساعد المعلمين والمهنيين في بناء وتنظيم المحتوى التعليمي.',
    descriptionEn: 'Intelligent tools empowering educators with structured teaching workflows.',
    scope: 'app',
  },
  {
    id: 'school-education',
    labelAr: 'التعليم المدرسي',
    labelEn: 'School Education',
    descriptionAr: 'مساعدات دراسية منهجية تدعم الطلاب في المذاكرة اليومية والفهم العميق.',
    descriptionEn: 'Structured tutoring utilities supporting daily student study sessions.',
    scope: 'app',
  },
  {
    id: 'kids-education',
    labelAr: 'تعليم الأطفال',
    labelEn: 'Kids Education',
    descriptionAr: 'تجارب تعليمية آمنة ودافئة مصممة للأطفال وأولياء الأمور.',
    descriptionEn: 'Safe, warm, parent-trusted early learning experiences for children.',
    scope: 'app',
  },
  {
    id: 'productivity-health',
    labelAr: 'الإنتاجية والصحة الرقمية',
    labelEn: 'Productivity & Digital Health',
    descriptionAr: 'حلول هادئة ومنضبطة لاستعادة التركيز والسيطرة على الوقت الرقمي.',
    descriptionEn: 'Calm, disciplined utilities built to restore focus and digital wellbeing.',
    scope: 'app',
  },
  {
    id: 'charity-adhkar',
    labelAr: 'الصدقة الجارية والأذكار',
    labelEn: 'Charity & Adhkar',
    descriptionAr: 'منصة هادئة للصدقة الجارية والتذكير بالأذكار اليومية بصورة مريحة وموثوقة.',
    descriptionEn: 'A serene platform dedicated to ongoing charity and automated daily remembrance.',
    scope: 'app',
  },
  {
    id: 'excel-sheets',
    labelAr: 'قوالب Excel و Sheets',
    labelEn: 'Excel & Sheets Tools',
    descriptionAr: 'أنظمة وجداول ذكية لإدارة الإعلانات والمخزون والأرباح والمبيعات والتجارة الإلكترونية.',
    descriptionEn: 'Practical spreadsheet systems and toolkits for ads, inventory, profit, and e-commerce.',
    scope: 'service-product',
  },
  {
    id: 'digital-services',
    labelAr: 'الخدمات التقنية والرقمية',
    labelEn: 'Digital & Tech Services',
    descriptionAr: 'خدمات احترافية تشمل السيرة الذاتية الذكية وأنظمة وتجهيزات الشبكات.',
    descriptionEn: 'Professional digital services covering smart CVs and hotspot network systems.',
    scope: 'service-product',
  },
];

/**
 * Single source of truth for the WADDAH AI Catalog:
 * - 5 Official Applications (itemType: 'app')
 * - 7 Excel / Google Sheets Digital Tools (itemType: 'service-product')
 * - 2 Professional Digital Services (itemType: 'service-product')
 * Zero wedding/dowry items. All live URLs remain null until verified.
 */
export const STORE_PRODUCTS: StoreProduct[] = [
  // ===========================================================================
  // 5 OFFICIAL APPLICATIONS (itemType: 'app')
  // ===========================================================================
  {
    id: 'arabic-teacher-pro',
    slug: 'arabic-teacher-pro',
    index: '01',
    itemType: 'app',
    category: 'smart-education',
    nameAr: 'المعلم العربي المحترف',
    nameEn: 'Arabic Teacher Pro',
    displayTitleAr: 'المعلم العربي المحترف',
    displayTitleEn: 'Arabic Teacher Pro',
    shortDescAr:
      'بيئة ذكية لدعم المعلمين العرب في إعداد الدروس والتخطيط التربوي وبناء المحتوى التعليمي المنظّم.',
    shortDescEn:
      'An intelligent workspace supporting Arabic educators with structured lesson planning and educational content preparation.',
    fullDescAr:
      'تم تصميم تطبيق «المعلم العربي المحترف» ليمنح المعلم أدوات عملية واضحة ترفع جودة التخطيط الدراسي وتوفر الوقت في إعداد الأنشطة والتقييمات وأوراق العمل، مع الحفاظ على لغة عربية سليمة وتجربة استخدام هادئة وموثوقة على الهاتف والويب.',
    fullDescEn:
      'Arabic Teacher Pro provides practical, structured workflows that help Arabic educators save preparation time and craft clearer lesson plans, classroom activities, worksheets, and assessments across mobile and web.',
    fullDescriptionAr:
      'تم تصميم تطبيق «المعلم العربي المحترف» ليمنح المعلم أدوات عملية واضحة ترفع جودة التخطيط الدراسي وتوفر الوقت في إعداد الأنشطة والتقييمات وأوراق العمل، مع الحفاظ على لغة عربية سليمة وتجربة استخدام هادئة وموثوقة على الهاتف والويب.',
    fullDescriptionEn:
      'Arabic Teacher Pro provides practical, structured workflows that help Arabic educators save preparation time and craft clearer lesson plans, classroom activities, worksheets, and assessments across mobile and web.',
    featuresAr: [
      'إعداد خطط الدروس والأنشطة التعليمية بطريقة منظمة.',
      'صياغة تعليمية عربية واضحة ومناسبة للمراحل الدراسية المختلفة.',
      'توليد نماذج أسئلة وتقييمات سريعة قابلة للتخصيص.',
      'واجهة خفيفة ومريحة للاستخدام اليومي على أجهزة Android والويب.',
      'هوية تعليمية مستقلة مدعومة باعتماد A WADDAH AI Product.',
    ],
    featuresEn: [
      'Structured lesson plan and classroom activity workflows.',
      'Clear Arabic educational phrasing tailored for teaching contexts.',
      'Customizable quick assessment and quiz preparation templates.',
      'Lightweight interface built for daily Android and web use.',
      'Independent academic identity carrying A WADDAH AI Product.',
    ],
    iconUrl: './app-icons/al-muallim-pro.png',
    accentHex: '#2F6F5E',
    surfaceHex: '#10201C',
    textHex: '#F2F7F5',
    iconText: 'م ع',
    version: '1.0.0-dev',
    platforms: ['Android', 'Web'],
    androidFormat: 'AAB Preparing',
    releaseStatus: 'in-development',
    googlePlayStatus: 'in-development',
    statusLabelAr: 'قيد التطوير والتجهيز لمتجر Google Play',
    statusLabelEn: 'In Development · Preparing for Google Play',
    lastUpdated: '2026-12-23',
    changelog: [
      {
        version: '1.0.0-dev',
        date: '2026-12-23',
        titleAr: 'اعتماد البطاقة الرسمية وتحديث سجل الإصدار',
        titleEn: 'Official catalog listing & release record initialized',
        notesAr: [
          'إدراج التطبيق ضمن كتالوج WADDAH AI الرسمي مع توحيد بيانات المنصات.',
          'تجهيز بنية الأيقونة ووصف المزايا ومسار الإعداد لحزمة Android (AAB).',
        ],
        notesEn: [
          'Registered in the official WADDAH AI catalog with unified platform metadata.',
          'Prepared icon slot, capability specifications, and Android AAB release path.',
        ],
      },
      {
        version: '0.9.0-prep',
        date: '2026-12-10',
        titleAr: 'تثبيت الهوية البصرية المستقلة للمعلم العربي',
        titleEn: 'Independent visual identity baseline locked',
        notesAr: [
          'تحديد لوحة الألوان التعليمية الهادئة وختم الاعتماد A WADDAH AI Product.',
        ],
        notesEn: [
          'Finalized calm academic accent palette and A WADDAH AI Product endorsement.',
        ],
      },
    ],
    webLaunchUrl: 'https://remix-remix-648694958321.europe-west1.run.app/',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'المعلمون، المشرفون التربويون، وصنّاع المحتوى التعليمي',
    audienceEn: 'Teachers, educators, and curriculum planners',
    previewImagePath: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
  },
  {
    id: 'al-muallim-ai',
    slug: 'al-muallim-ai',
    index: '02',
    itemType: 'app',
    category: 'school-education',
    nameAr: 'المدرس الذكي – AL-MUALLIM AI',
    nameEn: 'AL-MUALLIM AI – Smart Tutor',
    displayTitleAr: 'المدرس الذكي – AL-MUALLIM AI',
    displayTitleEn: 'AL-MUALLIM AI – Smart Tutor',
    shortDescAr:
      'مساعد دراسي ذكي وواضح يدعم طلاب المدارس في فهم الدروس والمراجعة اليومية بأسلوب متدرج.',
    shortDescEn:
      'A focused, responsive tutoring companion guiding school students through concepts and structured daily revision.',
    fullDescAr:
      'يجمع تطبيق «المدرس الذكي – AL-MUALLIM AI» بين الوضوح الأكاديمي وسهولة الوصول عبر الهاتف لتبسيط المفاهيم المدرسية ومرافقة الطالب خطوة بخطوة في المراجعة اليومية وحل التدريبات، مع واجهة هادئة تركز على الفهم والاستيعاب.',
    fullDescEn:
      'AL-MUALLIM AI combines academic clarity with straightforward mobile usability to break down school topics step by step, guiding students through daily revision and practice exercises without distracting clutter.',
    fullDescriptionAr:
      'يجمع تطبيق «المدرس الذكي – AL-MUALLIM AI» بين الوضوح الأكاديمي وسهولة الوصول عبر الهاتف لتبسيط المفاهيم المدرسية ومرافقة الطالب خطوة بخطوة في المراجعة اليومية وحل التدريبات، مع واجهة هادئة تركز على الفهم والاستيعاب.',
    fullDescriptionEn:
      'AL-MUALLIM AI combines academic clarity with straightforward mobile usability to break down school topics step by step, guiding students through daily revision and practice exercises without distracting clutter.',
    featuresAr: [
      'تبسيط المفاهيم الدراسية بأسلوب متدرج وسهل المتابعة.',
      'تنظيم جلسات المراجعة اليومية بوضوح على شاشات الهاتف.',
      'تدريبات تفاعلية قصيرة تساعد على تثبيت الفهم قبل الاختبارات.',
      'هوية مدرسية متزنة تتناغم مع الأزرق التقني للعلامة الأم.',
      'جاهزية لهيكلة Google Play عبر حزم Android القياسية.',
    ],
    featuresEn: [
      'Step-by-step concept explanations built for student comprehension.',
      'Clear daily study session organization on mobile screens.',
      'Short revision drills to reinforce mastery ahead of exams.',
      'Balanced visual tone harmonizing with Deep Tech Blue.',
      'Structured for standard Android / Google Play deployment.',
    ],
    iconUrl: './app-icons/al-muallim-ai.png',
    accentHex: '#2D6BA3',
    surfaceHex: '#0F1C2A',
    textHex: '#F3F7FB',
    iconText: 'AM',
    version: '1.0.0-beta',
    platforms: ['Android', 'Web'],
    androidFormat: 'APK / AAB Planned',
    releaseStatus: 'beta',
    googlePlayStatus: 'beta',
    statusLabelAr: 'نسخة تجريبية قيد الفحص والتجهيز الداخلي',
    statusLabelEn: 'Beta · Internal Testing & Preparation',
    lastUpdated: '2026-12-22',
    changelog: [
      {
        version: '1.0.0-beta',
        date: '2026-12-22',
        titleAr: 'الانتقال إلى مرحلة الاختبار الداخلي (Beta)',
        titleEn: 'Advanced to internal beta testing phase',
        notesAr: [
          'مراجعة وضوح الخط العربي وسلاسة التنقل بين المواد المدرسية على الجوال.',
          'تحديث بطاقة الإصدار داخل مركز التحميل مع توثيق جاهزية البنية.',
        ],
        notesEn: [
          'Reviewed Arabic legibility and subject navigation ergonomics on mobile.',
          'Updated Download Center release metadata and readiness records.',
        ],
      },
    ],
    webLaunchUrl: 'https://alhjwrywdah86-ship-it.github.io/al-muallim-ai1/',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'طلاب المدارس بمختلف المراحل الدراسية',
    audienceEn: 'School students and daily learners',
    previewImagePath: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
  },
  {
    id: 'nour-kids-ai',
    slug: 'nour-kids-ai',
    index: '03',
    itemType: 'app',
    category: 'kids-education',
    nameAr: 'NOUR KIDS AI',
    nameEn: 'NOUR KIDS AI',
    displayTitleAr: 'NOUR KIDS AI',
    displayTitleEn: 'NOUR KIDS AI',
    shortDescAr:
      'تجربة تعليمية تفاعلية دافئة وآمنة تساعد الأطفال على التعلم المبكر والاستكشاف بثقة وإشراف الأسرة.',
    shortDescEn:
      'A warm, safe, interactive early-learning experience helping children discover and learn under parent confidence.',
    fullDescAr:
      'يحافظ تطبيق NOUR KIDS AI على شخصية مرئية دافئة ومبسطة بعيدة عن التشتيت البصري، ليقدم للطفل أنشطة تعليمية هادفة ومتدرجة تنمي المهارات الأساسية بلغة قريبة من عمره، مع إبراز اعتماد WADDAH AI في مساحة معلومات أولياء الأمور.',
    fullDescEn:
      'NOUR KIDS AI preserves a calm, child-friendly visual identity free from visual noise, offering guided early-learning activities that build foundational skills while presenting WADDAH AI trust inside parent information and store metadata.',
    fullDescriptionAr:
      'يحافظ تطبيق NOUR KIDS AI على شخصية مرئية دافئة ومبسطة بعيدة عن التشتيت البصري، ليقدم للطفل أنشطة تعليمية هادفة ومتدرجة تنمي المهارات الأساسية بلغة قريبة من عمره، مع إبراز اعتماد WADDAH AI في مساحة معلومات أولياء الأمور.',
    fullDescriptionEn:
      'NOUR KIDS AI preserves a calm, child-friendly visual identity free from visual noise, offering guided early-learning activities that build foundational skills while presenting WADDAH AI trust inside parent information and store metadata.',
    featuresAr: [
      'بيئة تعلم مبكر بسيطة ومناسبة لاستيعاب الأطفال.',
      'هوية بصرية دافئة مستقلة عن الألوان الداكنة للعلامة الأم.',
      'أنشطة تعليمية متدرجة تراعي سرعة تعلم الطفل.',
      'إبراز اعتماد WADDAH AI ضمن نطاق أولياء الأمور وصفحة المتجر.',
      'تصميم متجاوب مهيأ للهواتف الذكية والأجهزة اللوحية.',
    ],
    featuresEn: [
      'Calm, age-appropriate early-learning interface.',
      'Independent warm identity distinct from the parent dark canvas.',
      'Progressive learning activities paced for young children.',
      'WADDAH AI trust mark positioned for parents and store listings.',
      'Responsive layout suited for phones and tablets.',
    ],
    iconUrl: './app-icons/nour-kids-ai.png',
    accentHex: '#D97B3F',
    surfaceHex: '#241812',
    textHex: '#FFF8F3',
    iconText: 'NK',
    version: '1.0.0-dev',
    platforms: ['Android', 'Web'],
    androidFormat: 'APK / AAB Planned',
    releaseStatus: 'in-development',
    googlePlayStatus: 'in-development',
    statusLabelAr: 'قيد التطوير والتجهيز لمتجر Google Play',
    statusLabelEn: 'In Development · Preparing for Google Play',
    lastUpdated: '2026-12-20',
    changelog: [
      {
        version: '1.0.0-dev',
        date: '2026-12-20',
        titleAr: 'تهيئة هيكل الأنشطة والهوية الدافئة',
        titleEn: 'Early-learning activity architecture & warm theme prepared',
        notesAr: [
          'تثبيت نظام البطاقات المبسطة الملائمة للأطفال وتجهيز مساحة الأيقونة الرسمية.',
        ],
        notesEn: [
          'Defined simplified child-friendly card layouts and reserved official icon slot.',
        ],
      },
    ],
    webLaunchUrl: 'https://alhjwrywdah86-ship-it.github.io/nour-kids/',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'الأطفال في مراحل التعلم المبكر وأولياء الأمور',
    audienceEn: 'Young learners and families',
    previewImagePath: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
  },
  {
    id: 'regain-control',
    slug: 'regain-control',
    index: '04',
    itemType: 'app',
    category: 'productivity-health',
    nameAr: 'استعد السيطرة | Digital Freedom',
    nameEn: 'Digital Freedom',
    displayTitleAr: 'استعد السيطرة | Digital Freedom',
    displayTitleEn: 'Digital Freedom – Take Back Control',
    shortDescAr:
      'برنامج عملي لمدة 30 يوماً لبناء عادات رقمية متوازنة، وتقليل التشتت، واستعادة الوقت والتركيز.',
    shortDescEn:
      'A practical 30-day program to build healthier digital habits, reduce distractions, and reclaim your time and focus.',
    fullDescAr:
      'استعد السيطرة – Digital Freedom هو برنامج عملي لمدة 30 يوماً يساعدك على بناء عادات رقمية أكثر توازناً، وتقليل التشتت الناتج عن الاستخدام المفرط للهاتف، واستعادة وقتك وتركيزك لما يهمك حقاً. من خلال تحدٍ يومي، وجلسات تركيز، ومخطط لتنظيم الأولويات، ومكتبة رقمية تضم 10 ملفات PDF موزعة على 5 موضوعات، لكل موضوع نسخة عربية وأخرى إنجليزية، يمنحك التطبيق مساحة عملية لمتابعة تقدمك وتطوير علاقتك بالتقنية خطوة بخطوة. التطبيق ثنائي اللغة بالكامل، ويدعم تبديل لغة الواجهة والمحتوى بين العربية والإنجليزية.',
    fullDescEn:
      'Digital Freedom – Take Back Control is a practical 30-day program designed to help you build healthier digital habits, reduce distractions, and reclaim your time and focus. Through a daily challenge, focused work sessions, a daily planner, and a digital library featuring 10 PDF files across five topics—with one Arabic and one English edition for each topic—the app gives you practical tools to track your progress and create a more balanced relationship with technology. The entire app is bilingual, with Arabic and English interface and content switching.',
    fullDescriptionAr:
      'استعد السيطرة – Digital Freedom هو برنامج عملي لمدة 30 يوماً يساعدك على بناء عادات رقمية أكثر توازناً، وتقليل التشتت الناتج عن الاستخدام المفرط للهاتف، واستعادة وقتك وتركيزك لما يهمك حقاً. من خلال تحدٍ يومي، وجلسات تركيز، ومخطط لتنظيم الأولويات، ومكتبة رقمية تضم 10 ملفات PDF موزعة على 5 موضوعات، لكل موضوع نسخة عربية وأخرى إنجليزية، يمنحك التطبيق مساحة عملية لمتابعة تقدمك وتطوير علاقتك بالتقنية خطوة بخطوة. التطبيق ثنائي اللغة بالكامل، ويدعم تبديل لغة الواجهة والمحتوى بين العربية والإنجليزية.',
    fullDescriptionEn:
      'Digital Freedom – Take Back Control is a practical 30-day program designed to help you build healthier digital habits, reduce distractions, and reclaim your time and focus. Through a daily challenge, focused work sessions, a daily planner, and a digital library featuring 10 PDF files across five topics—with one Arabic and one English edition for each topic—the app gives you practical tools to track your progress and create a more balanced relationship with technology. The entire app is bilingual, with Arabic and English interface and content switching.',
    featuresAr: [
      'تحدي 30 يوماً: خطوات يومية قابلة للتطبيق ومتابعة الأيام المكتملة والمتتالية.',
      'مؤقت التركيز: تخصيص جلسات للعمل على مهمة واحدة وتقليل التشتت.',
      'المخطط اليومي: تنظيم اليوم وترتيب الأولويات.',
      'مكتبة رقمية: 10 ملفات PDF موزعة على 5 موضوعات؛ لكل موضوع نسخة عربية ونسخة إنجليزية، بإجمالي 5 عربية و5 إنجليزية.',
      'إعادة ضبط التركيز: مساحة لاستراحة واعية قصيرة.',
      'إنجازاتي: متابعة التقدم والإنجازات خلال الرحلة.',
      'دعم العربية والإنجليزية: تبديل لغة التطبيق من داخل الواجهة، مع عرض الواجهة والمحتوى باللغة المختارة.',
      'متابعة التقدم: عرض الأيام المكتملة، والأيام المتتالية، ودقائق التركيز.',
    ],
    featuresEn: [
      '30-Day Challenge: Practical daily steps with completed-day and streak tracking.',
      'Focus Timer: Dedicated sessions for concentrating on one task and reducing distractions.',
      'Daily Planner: Organize your day and prioritize important tasks.',
      'Digital Library: 10 PDF files across five topics, with one Arabic and one English edition for each topic.',
      'Focus Reset: Short, mindful breaks to refresh your attention.',
      'My Achievements: Track your progress and accomplishments.',
      'Bilingual Interface: Switch between Arabic and English; the interface and content follow the selected language.',
      'Progress Tracking: Monitor completed days, streaks, and focus minutes.',
    ],
    iconUrl: './app-icons/regain-control.png',
    accentHex: '#8E6FA8',
    surfaceHex: '#181421',
    textHex: '#F6F4FA',
    iconText: 'س',
    version: '1.0.0-dev',
    platforms: ['Android', 'Web'],
    androidFormat: 'APK + Web',
    releaseStatus: 'beta',
    googlePlayStatus: 'beta',
    statusLabelAr: 'نسخة تجريبية متاحة للويب وAndroid',
    statusLabelEn: 'Beta version available on Web and Android',
    lastUpdated: '2026-12-18',
    changelog: [
      {
        version: '1.0.0-dev',
        date: '2026-12-18',
        titleAr: 'تأسيس نظام التركيز وتصميم الواجهات الهادئة',
        titleEn: 'Focus routines framework & calm UI defined',
        notesAr: [
          'إدراج التطبيق ضمن كتالوج WADDAH AI وتحديد نطاق الإصدار الأول على Android.',
        ],
        notesEn: [
          'Added application to WADDAH AI catalog with initial Android target scope.',
        ],
      },
    ],
    webLaunchUrl: 'https://alhjwrywdah86-ship-it.github.io/-digital-freedom-bundle/app',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'كل من يرغب في تقليل التشتت وبناء عادات رقمية أكثر توازناً',
    audienceEn: 'Anyone seeking less distraction and healthier digital habits',
    previewImagePath: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
  },
  {
    id: 'athar-ai',
    slug: 'athar-ai',
    index: '05',
    itemType: 'app',
    category: 'charity-adhkar',
    nameAr: 'منصة أثر طيب – ATHAR AI',
    nameEn: 'ATHAR AI – Ongoing Charity & Adhkar',
    displayTitleAr: 'منصة أثر طيب – ATHAR AI',
    displayTitleEn: 'ATHAR AI – Ongoing Charity & Adhkar',
    shortDescAr:
      'منصة روحانية هادئة مخصصة للصدقة الجارية والأذكار التلقائية اليومية بأسلوب مبسط وخالٍ من الإعلانات المزعجة.',
    shortDescEn:
      'A serene platform dedicated to ongoing charity (Sadaqah Jariyah) and automated daily remembrance (Adhkar) with a calm, distraction-free design.',
    fullDescAr:
      'تقدم منصة «أثر طيب – ATHAR AI» مساحة رقمية وقورة وخالية من التشتيت تساعد المستخدمين على المداومة على أذكار الصباح والمساء والأذكار التلقائية بتوقيتات هادئة، إلى جانب عرض بطاقات الأثر الطيب ومبادرات الصدقة الجارية بوضوح وموثوقية تحت مظلة WADDAH AI.',
    fullDescEn:
      'ATHAR AI provides a dignified, distraction-free digital space supporting morning, evening, and gentle automated daily Adhkar reminders alongside ongoing charity (Sadaqah Jariyah) sharing cards under WADDAH AI.',
    fullDescriptionAr:
      'تقدم منصة «أثر طيب – ATHAR AI» مساحة رقمية وقورة وخالية من التشتيت تساعد المستخدمين على المداومة على أذكار الصباح والمساء والأذكار التلقائية بتوقيتات هادئة، إلى جانب عرض بطاقات الأثر الطيب ومبادرات الصدقة الجارية بوضوح وموثوقية تحت مظلة WADDAH AI.',
    fullDescriptionEn:
      'ATHAR AI provides a dignified, distraction-free digital space supporting morning, evening, and gentle automated daily Adhkar reminders alongside ongoing charity (Sadaqah Jariyah) sharing cards under WADDAH AI.',
    featuresAr: [
      'تنبيهات أذكار تلقائية هادئة قابلة للتخصيص حسب وقت المستخدم.',
      'عرض منظم لأذكار الصباح والمساء والمأثورات اليومية بخط عربي مريح.',
      'مساحة مخصصة للصدقة الجارية ومشاركة البطاقات الدعوية النظيفة.',
      'واجهة خفيفة سريعة التصفح دون إعلانات أو تشويش بصري.',
      'اعتماد رسمي واضح: A WADDAH AI Product.',
    ],
    featuresEn: [
      'Customizable gentle automated Adhkar reminders.',
      'Cleanly formatted morning, evening, and daily remembrance reading.',
      'Dedicated ongoing charity (Sadaqah Jariyah) section with shareable cards.',
      'Lightweight, serene interface free of intrusive ads or clutter.',
      'Official parent-brand endorsement: A WADDAH AI Product.',
    ],
    iconUrl: './app-icons/athar-ai.png',
    accentHex: '#3B7F6E',
    surfaceHex: '#0F1F1B',
    textHex: '#F3F8F6',
    iconText: 'أثر',
    version: '1.0.0-dev',
    platforms: ['Android', 'Web'],
    androidFormat: 'Web + Android Planned',
    releaseStatus: 'in-development',
    googlePlayStatus: 'in-development',
    statusLabelAr: 'قيد التطوير وإعداد الإصدار الأول',
    statusLabelEn: 'In Development · Initial Release Prep',
    lastUpdated: '2026-12-23',
    changelog: [
      {
        version: '1.0.0-dev',
        date: '2026-12-23',
        titleAr: 'إضافة منصة أثر طيب إلى كتالوج التطبيقات الرسمي',
        titleEn: 'ATHAR AI officially added to the 5-app catalog',
        notesAr: [
          'إدراج المنصة كتطبيق خامس رسمي ضمن فئة الصدقة الجارية والأذكار التلقائية.',
          'تجهيز وصف الخصائص وحالة الإصدار وسجل التحديثات الأولي.',
        ],
        notesEn: [
          'Added as the fifth official application under Charity & Adhkar.',
          'Prepared feature specification, release status, and initial changelog.',
        ],
      },
    ],
    webLaunchUrl: 'https://alhjwrywdah86-ship-it.github.io/ATHAR-AI/frontend/',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'الأفراد والعائلات الراغبون في المداومة على الأذكار والأثر الطيب',
    audienceEn: 'Individuals and families seeking consistent Adhkar and ongoing charity',
    previewImagePath: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
  },

  // ===========================================================================
  // 7 EXCEL / GOOGLE SHEETS TOOLS (itemType: 'service-product')
  // ===========================================================================
  {
    id: 'ai-ecommerce-toolkit',
    slug: 'ai-ecommerce-toolkit',
    index: '06',
    itemType: 'service-product',
    category: 'excel-sheets',
    nameAr: 'AI E-COMMERCE TOOLKIT',
    nameEn: 'AI E-COMMERCE TOOLKIT',
    displayTitleAr: 'AI E-COMMERCE TOOLKIT',
    displayTitleEn: 'AI E-COMMERCE TOOLKIT',
    shortDescAr:
      'حقيبة رقمية عملية تجمع قوالب وأدوات تشغيل التجارة الإلكترونية وتسريع مهام المتاجر عبر الجداول الذكية.',
    shortDescEn:
      'A practical digital toolkit bundling e-commerce spreadsheet workflows and planning templates for online stores.',
    fullDescAr:
      'صُممت حقيبة AI E-COMMERCE TOOLKIT لمساعدة أصحاب المتاجر الإلكترونية ومسوقي التجارة الرقمية على تنظيم التسعير، تحليل المنتجات، متابعة الحملات الإعلانية، ومراقبة هامش الربح داخل مجموعة قوالب ذكية مترابطة وسهلة التخصيص.',
    fullDescEn:
      'AI E-COMMERCE TOOLKIT helps online store owners and digital marketers organize pricing, product validation, campaign tracking, and profit margin monitoring in one cohesive, customizable spreadsheet kit.',
    fullDescriptionAr:
      'صُممت حقيبة AI E-COMMERCE TOOLKIT لمساعدة أصحاب المتاجر الإلكترونية ومسوقي التجارة الرقمية على تنظيم التسعير، تحليل المنتجات، متابعة الحملات الإعلانية، ومراقبة هامش الربح داخل مجموعة قوالب ذكية مترابطة وسهلة التخصيص.',
    fullDescriptionEn:
      'AI E-COMMERCE TOOLKIT helps online store owners and digital marketers organize pricing, product validation, campaign tracking, and profit margin monitoring in one cohesive, customizable spreadsheet kit.',
    featuresAr: [
      'قوالب مترابطة لتسعير المنتجات وحساب هوامش الربح بدقة.',
      'تنظيم بيانات الموردين والعروض والحملات التسويقية في مكان واحد.',
      'هيكلة واضحة تدعم العمل عبر Excel و Google Sheets.',
      'جاهزة للتخصيص وفق حجم المتجر وعملة البيع.',
    ],
    featuresEn: [
      'Connected templates for product pricing and margin calculations.',
      'Unified tracking for suppliers, offers, and marketing campaigns.',
      'Structured cleanly for both Excel and Google Sheets.',
      'Easily adaptable to any store size or currency.',
    ],
    iconUrl: null,
    accentHex: '#1F6A8A',
    surfaceHex: '#0D1C26',
    textHex: '#F3F8FB',
    iconText: 'EC',
    version: '1.0.0',
    platforms: ['Excel / Sheets'],
    androidFormat: 'Excel / Google Sheets',
    releaseStatus: 'in-development',
    googlePlayStatus: 'in-development',
    statusLabelAr: 'قيد التجهيز للنشر الرقمي',
    statusLabelEn: 'Preparing for Digital Release',
    lastUpdated: '2026-12-23',
    changelog: [
      {
        version: '1.0.0',
        date: '2026-12-23',
        titleAr: 'إدراج الحقيبة ضمن المنتجات الرقمية الرسمية',
        titleEn: 'Toolkit registered in the official digital catalog',
        notesAr: [
          'توحيد الوصف التفصيلي وتصنيف الحقيبة ضمن قوالب Excel و Sheets.',
        ],
        notesEn: [
          'Standardized detailed overview under Excel & Sheets digital tools.',
        ],
      },
    ],
    webLaunchUrl: null,
    previewUrl1: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTP4wdyhk809Ecqkc3HUbUjtd8MPrVse6wYMyyl7KzDKOvN403ksU9r1kUaHIJhVg/pubhtml?gid=1497341102&single=true',
    priceLabelAr: '$9 – $29 — 3 باقات',
    priceLabelEn: '$9 – $29 — 3 packages',
    legacyTagAr: 'AI Toolkit ✨',
    legacyTagEn: 'AI Toolkit ✨',
    previewDescriptionAr: 'لوحة قيادة الأعمال ضمن منظومة حقيبة الذكاء الاصطناعي للمتاجر الإلكترونية لمتابعة مؤشرات الأداء والأرباح والمبيعات.',
    previewDescriptionEn: 'لوحة قيادة الأعمال ضمن منظومة حقيبة الذكاء الاصطناعي للمتاجر الإلكترونية لمتابعة مؤشرات الأداء والأرباح والمبيعات.',
    packagesAr: [
      { name: 'النسخة الأساسية (Basic)', price: '$9', description: 'دليل مكتبة الأوامر الاحترافية (8 وحدات) + دليل البدء السريع (PDF).' },
      { name: 'النسخة الاحترافية (Pro)', price: 'previewDescriptionEn: 'لوحة قيادة الأعمال ضمن منظومة حقيبة الذكاء الاصطناعي للمتاجر الإلكترونية لمتابعة مؤشرات الأداء والأرباح والمبيعات.',9', description: 'الدليل الكامل + حزمة القوالب الجاهزة (المنافسين، المحتوى، ردود واتساب).' },
      { name: 'النسخة المتكاملة (Complete)', price: '$29', description: 'الدليل + القوالب + لوحة التحكم المالية والشاملة (Business Dashboard).' }
    ],
    packagesEn: [
      { name: 'النسخة الأساسية (Basic)', price: '$9', description: 'دليل مكتبة الأوامر الاحترافية (8 وحدات) + دليل البدء السريع (PDF).' },
      { name: 'النسخة الاحترافية (Pro)', price: 'previewDescriptionEn: 'لوحة قيادة الأعمال ضمن منظومة حقيبة الذكاء الاصطناعي للمتاجر الإلكترونية لمتابعة مؤشرات الأداء والأرباح والمبيعات.',9', description: 'الدليل الكامل + حزمة القوالب الجاهزة (المنافسين، المحتوى، ردود واتساب).' },
      { name: 'النسخة المتكاملة (Complete)', price: '$29', description: 'الدليل + القوالب + لوحة التحكم المالية والشاملة (Business Dashboard).' }
    ],
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'أصحاب المتاجر الإلكترونية ومسوقو التجارة الرقمية',
    audienceEn: 'E-commerce founders and store operators',
    previewImagePath: 'https://alhjwrywdah86-ship-it.github.io/alyamani-store/images/ai-ecommerce-dashboard.jpg',
  },
  {
    id: 'ad-budget-roas-sheet',
    slug: 'ad-budget-roas-sheet',
    index: '07',
    itemType: 'service-product',
    category: 'excel-sheets',
    nameAr: 'شيت إدارة ميزانية الإعلانات وحساب العائد',
    nameEn: 'Ad Budget & ROAS Management Sheet',
    displayTitleAr: 'شيت إدارة ميزانية الإعلانات وحساب العائد (ROAS)',
    displayTitleEn: 'Ad Budget & ROAS Management Sheet',
    shortDescAr:
      'جدول منظم لتوزيع ميزانيات الحملات الإعلانية ومتابعة الإنفاق اليومي وحساب العائد الفعلي (ROAS).',
    shortDescEn:
      'A structured sheet to allocate campaign ad budgets, monitor daily spend, and calculate actual ROAS.',
    fullDescAr:
      'يساعد هذا الشيت مديري الحملات الإعلانية وأصحاب المشاريع على توزيع الميزانيات عبر منصات الإعلان المختلفة، تسجيل الإنفاق اليومي والنتائج، وحساب مؤشرات الكلفة والعائد الفعلي (CPA / ROAS) تلقائياً لتفادي الهدر المالي.',
    fullDescEn:
      'Helps media buyers and founders allocate ad budgets across channels, log daily spend and conversions, and automatically compute CPA and ROAS to reduce wasted spend.',
    fullDescriptionAr:
      'يساعد هذا الشيت مديري الحملات الإعلانية وأصحاب المشاريع على توزيع الميزانيات عبر منصات الإعلان المختلفة، تسجيل الإنفاق اليومي والنتائج، وحساب مؤشرات الكلفة والعائد الفعلي (CPA / ROAS) تلقائياً لتفادي الهدر المالي.',
    fullDescriptionEn:
      'Helps media buyers and founders allocate ad budgets across channels, log daily spend and conversions, and automatically compute CPA and ROAS to reduce wasted spend.',
    featuresAr: [
      'متابعة الإنفاق اليومي والشهري مقارنة بالميزانية المعتمدة.',
      'حساب تلقائي لتكلفة الاكتساب (CPA) والعائد الإعلاني (ROAS).',
      'فصل واضح بين الحملات التجريبية والحملات المربحة.',
      'متوافق مع Microsoft Excel و Google Sheets.',
    ],
    featuresEn: [
      'Daily and monthly spend tracking versus approved budget.',
      'Automatic CPA and ROAS performance calculations.',
      'Clear separation between testing and scaling campaigns.',
      'Compatible with Microsoft Excel and Google Sheets.',
    ],
    iconUrl: null,
    accentHex: '#B68329',
    surfaceHex: '#21190D',
    textHex: '#FDF8EE',
    iconText: 'RO',
    version: '1.0.0',
    platforms: ['Excel / Sheets'],
    androidFormat: 'Excel / Google Sheets',
    releaseStatus: 'in-development',
    googlePlayStatus: 'in-development',
    statusLabelAr: 'قيد التجهيز للنشر الرقمي',
    statusLabelEn: 'Preparing for Digital Release',
    lastUpdated: '2026-12-23',
    changelog: [
      {
        version: '1.0.0',
        date: '2026-12-23',
        titleAr: 'إصدار المواصفة الرسمية لشيت ميزانية الإعلانات',
        titleEn: 'Official listing created for Ad Budget & ROAS Sheet',
        notesAr: ['إضافة تفاصيل المؤشرات المالية والتوافق مع الجداول السحابية.'],
        notesEn: ['Documented financial KPIs and cloud spreadsheet compatibility.'],
      },
    ],
    webLaunchUrl: null,
    previewUrl1: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRBE5llyDDTLPgFqz2T4We5QznUfqE8suXc8oBkrVI21O65y9CKeZuaQE9BC0HH4naW0c8vVCUNHO-N/pubhtml?gid=0&single=true',
    priceLabelAr: '$25 — نسخة محدثة',
    priceLabelEn: '$25 — نسخة محدثة',
    legacyTagAr: 'مُحدّث 🔄',
    legacyTagEn: 'Updated 🔄',
    previewDescriptionAr: 'قالب عملي لحساب العائد على الإنفاق الإعلاني ROAS، مقارنة أداء الحملات والمنصات، ومراقبة الميزانيات وتكلفة الاستحواذ.',
    previewDescriptionEn: 'قالب عملي لحساب العائد على الإنفاق الإعلاني ROAS، مقارنة أداء الحملات والمنصات، ومراقبة الميزانيات وتكلفة الاستحواذ.',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'المعلنون، مديرو الحملات، وأصحاب المتاجر',
    audienceEn: 'Media buyers, marketers, and store owners',
    previewImagePath: 'https://alhjwrywdah86-ship-it.github.io/alyamani-store/images/roas-ad-spend-template.jpg',
  },
  {
    id: 'inventory-net-profit-sheet',
    slug: 'inventory-net-profit-sheet',
    index: '08',
    itemType: 'service-product',
    category: 'excel-sheets',
    nameAr: 'شيت إدارة المخزون وحساب صافي الربح',
    nameEn: 'Inventory & Net Profit Sheet',
    displayTitleAr: 'شيت إدارة المخزون وحساب صافي الربح',
    displayTitleEn: 'Inventory & Net Profit Sheet',
    shortDescAr:
      'نظام جداول عملي لتتبع الكميات الواردة والصادرة وتنبيهات النفاد وحساب صافي الربح الحقيقي لكل منتج.',
    shortDescEn:
      'A practical spreadsheet system tracking stock movements, reorder alerts, and true net profit per product.',
    fullDescAr:
      'يجمع هذا الشيت بين تتبع حركة المخزون (وارد / صادر / متبقي) وحساب جميع التكاليف الفعلية من سعر الشراء والشحن والعمولات والخصومات، ليمنحك قراءة دقيقة لصافي الربح الحقيقي لكل منتج ولإجمالي النشاط.',
    fullDescEn:
      'Combines real-time stock movement logs (in / out / remaining) with landed costs, shipping, fees, and discounts to calculate true net profit per SKU and across the entire catalog.',
    fullDescriptionAr:
      'يجمع هذا الشيت بين تتبع حركة المخزون (وارد / صادر / متبقي) وحساب جميع التكاليف الفعلية من سعر الشراء والشحن والعمولات والخصومات، ليمنحك قراءة دقيقة لصافي الربح الحقيقي لكل منتج ولإجمالي النشاط.',
    fullDescriptionEn:
      'Combines real-time stock movement logs (in / out / remaining) with landed costs, shipping, fees, and discounts to calculate true net profit per SKU and across the entire catalog.',
    featuresAr: [
      'متابعة فورية للكميات المتاحة مع تنبيه انخفاض المخزون.',
      'احتساب صافي الربح بعد خصم التكلفة والشحن والمصاريف.',
      'تقارير سريعة للمنتجات الأكثر مبيعاً وربحية.',
      'تصميم مرن باللغة العربية يدعم العمل عبر Excel و Sheets.',
    ],
    featuresEn: [
      'Instant stock-on-hand tracking with low-inventory alerts.',
      'True net profit calculation after cost, shipping, and fees.',
      'Quick view of top-selling and highest-margin products.',
      'Flexible Arabic-friendly layout for Excel and Google Sheets.',
    ],
    iconUrl: null,
    accentHex: '#2F6F5E',
    surfaceHex: '#10201C',
    textHex: '#F2F7F5',
    iconText: 'مخ',
    version: '1.0.0',
    platforms: ['Excel / Sheets'],
    androidFormat: 'Excel / Google Sheets',
    releaseStatus: 'in-development',
    googlePlayStatus: 'in-development',
    statusLabelAr: 'قيد التجهيز للنشر الرقمي',
    statusLabelEn: 'Preparing for Digital Release',
    lastUpdated: '2026-12-23',
    changelog: [
      {
        version: '1.0.0',
        date: '2026-12-23',
        titleAr: 'إدراج شيت المخزون وصافي الربح في المتجر',
        titleEn: 'Inventory & Net Profit Sheet added to catalog',
        notesAr: ['توثيق خصائص حركة المخزون وحساب التكلفة وصافي الربح.'],
        notesEn: ['Documented stock movement and net profit tracking features.'],
      },
    ],
    webLaunchUrl: null,
    previewUrl1: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRpNwRjhF6UP-oxsk9SbkAObfh4oOmJqa4jYuVaHASrETVhZxaOWhPh1xBwf9j26DjHvwF6IevjpkBj/pubhtml?gid=555523867&single=true',
    priceLabelAr: '$25 — نسخة محدثة',
    priceLabelEn: '$25 — نسخة محدثة',
    legacyTagAr: 'مُحدّث 🔄',
    legacyTagEn: 'Updated 🔄',
    previewDescriptionAr: 'أداة متكاملة لمتابعة رصيد المنتجات، تكلفة الشراء، إيرادات المبيعات، وحساب صافي الربح لكل عملية وبشكل إجمالي.',
    previewDescriptionEn: 'أداة متكاملة لمتابعة رصيد المنتجات، تكلفة الشراء، إيرادات المبيعات، وحساب صافي الربح لكل عملية وبشكل إجمالي.',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'أصحاب المتاجر، المشاريع الصغيرة، والموزعون',
    audienceEn: 'Retailers, small businesses, and distributors',
    previewImagePath: 'https://alhjwrywdah86-ship-it.github.io/alyamani-store/images/profit-tracker.jpg',
  },
  {
    id: 'crm-commission-sales-sheet',
    slug: 'crm-commission-sales-sheet',
    index: '09',
    itemType: 'service-product',
    category: 'excel-sheets',
    nameAr: 'شيت متابعة العملاء والمبيعات بالعمولة',
    nameEn: 'CRM & Commission Sales Tracker Sheet',
    displayTitleAr: 'شيت متابعة العملاء والمبيعات بالعمولة',
    displayTitleEn: 'CRM & Commission Sales Tracker Sheet',
    shortDescAr:
      'أداة منظمة لإدارة بيانات العملاء المحتملين ومراحل إغلاق الصفقات واحتساب العمولات تلقائياً.',
    shortDescEn:
      'An organized sheet to track customer leads, deal stages, and automated sales commission payouts.',
    fullDescAr:
      'تم إعداد هذا الشيت لتبسيط متابعة العملاء المحتملين عبر مراحل البيع المختلفة (تواصل، متابعة، إغلاق، إلغاء)، مع حساب تلقائي لقيمة العمولات المستحقة لكل مندوب أو مسوق بالعمولة وفق النسب المحددة.',
    fullDescEn:
      'Designed to streamline lead tracking across pipeline stages (contacted, follow-up, closed, lost) while automatically computing earned commission payouts per agent or affiliate.',
    fullDescriptionAr:
      'تم إعداد هذا الشيت لتبسيط متابعة العملاء المحتملين عبر مراحل البيع المختلفة (تواصل، متابعة، إغلاق، إلغاء)، مع حساب تلقائي لقيمة العمولات المستحقة لكل مندوب أو مسوق بالعمولة وفق النسب المحددة.',
    fullDescriptionEn:
      'Designed to streamline lead tracking across pipeline stages (contacted, follow-up, closed, lost) while automatically computing earned commission payouts per agent or affiliate.',
    featuresAr: [
      'سجل موحد للعملاء وحالة التواصل ومواعيد المتابعة.',
      'حساب تلقائي لإجمالي المبيعات ونسبة العمولة المستحقة.',
      'تصنيف واضح للعملاء حسب المصدر أو القناة التسويقية.',
      'يعمل بسهولة على Google Sheets و Microsoft Excel.',
    ],
    featuresEn: [
      'Unified client directory with status and follow-up dates.',
      'Automatic sales totals and commission payout formulas.',
      'Lead segmentation by acquisition channel or source.',
      'Runs smoothly on Google Sheets and Microsoft Excel.',
    ],
    iconUrl: null,
    accentHex: '#35689C',
    surfaceHex: '#101B29',
    textHex: '#F3F7FB',
    iconText: 'عم',
    version: '1.0.0',
    platforms: ['Excel / Sheets'],
    androidFormat: 'Excel / Google Sheets',
    releaseStatus: 'in-development',
    googlePlayStatus: 'in-development',
    statusLabelAr: 'قيد التجهيز للنشر الرقمي',
    statusLabelEn: 'Preparing for Digital Release',
    lastUpdated: '2026-12-23',
    changelog: [
      {
        version: '1.0.0',
        date: '2026-12-23',
        titleAr: 'اعتماد وصف شيت متابعة العملاء والعمولات',
        titleEn: 'Catalog record added for CRM & Commission Sheet',
        notesAr: ['إضافة مراحل البيع وآليات احتساب العمولات.'],
        notesEn: ['Defined sales pipeline stages and commission formulas.'],
      },
    ],
    webLaunchUrl: null,
    previewUrl1: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQ4E8dwhnm5Q0KyBeeFGXg-ha1OOlAIhMwr_CU33XanY2iCpKXJfz35di1EGU1ny3cF-R9JhFPQP5eA/pubhtml?gid=0&single=true',
    priceLabelAr: '$25 — نسخة محدثة',
    priceLabelEn: '$25 — نسخة محدثة',
    legacyTagAr: 'مُحدّث 🔄',
    legacyTagEn: 'Updated 🔄',
    previewDescriptionAr: 'نظام متابعة العملاء والصفقات وحساب عمولات مندوبي المبيعات والمسوقين تلقائياً مع تقارير أداء واضحة.',
    previewDescriptionEn: 'نظام متابعة العملاء والصفقات وحساب عمولات مندوبي المبيعات والمسوقين تلقائياً مع تقارير أداء واضحة.',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'فرق المبيعات، المسوقون بالعمولة، وأصحاب الخدمات',
    audienceEn: 'Sales teams, affiliate marketers, and agencies',
    previewImagePath: 'https://alhjwrywdah86-ship-it.github.io/alyamani-store/images/sales-crm.jpg',
  },
  {
    id: 'ad-budget-planning-template',
    slug: 'ad-budget-planning-template',
    index: '10',
    itemType: 'service-product',
    category: 'excel-sheets',
    nameAr: 'قالب إدارة ميزانية الإعلانات وحساب التكلفة',
    nameEn: 'Ad Budget Planning & Cost Template',
    displayTitleAr: 'قالب إدارة ميزانية الإعلانات وحساب التكلفة والعائد',
    displayTitleEn: 'Ad Budget Planning & Cost Template',
    shortDescAr:
      'قالب تخطيط جاهز لتقدير ميزانيات الإعلانات وتوزيع الحصص الشهرية وحساب نقطة التعادل قبل إطلاق الحملات.',
    shortDescEn:
      'A ready-to-use planning template for forecasting campaign budgets, monthly allocations, and break-even cost before launch.',
    fullDescAr:
      'قالب تخطيط إعلاني مرن يسبق إطلاق الحملات: يساعدك على تقسيم الميزانية بين الاختبار والتوسع، محاكاة تكلفة النقرة والطلب، ومعرفة نقطة التعادل (Break-Even ROAS) بدقة قبل صرف أول مبلغ إعلاني.',
    fullDescEn:
      'A pre-launch planning template to split budgets across testing and scaling, model click and acquisition costs, and establish break-even ROAS before spending the first dollar.',
    fullDescriptionAr:
      'قالب تخطيط إعلاني مرن يسبق إطلاق الحملات: يساعدك على تقسيم الميزانية بين الاختبار والتوسع، محاكاة تكلفة النقرة والطلب، ومعرفة نقطة التعادل (Break-Even ROAS) بدقة قبل صرف أول مبلغ إعلاني.',
    fullDescriptionEn:
      'A pre-launch planning template to split budgets across testing and scaling, model click and acquisition costs, and establish break-even ROAS before spending the first dollar.',
    featuresAr: [
      'محاكاة سيناريوهات الميزانية وتكلفة النتيجة قبل الإطلاق.',
      'حساب واضح لنقطة التعادل الإعلانية (Break-Even ROAS).',
      'توزيع مرن للحصص الإعلانية بين القنوات والفترات.',
      'جاهز للنسخ والتعديل الفوري في Excel و Google Sheets.',
    ],
    featuresEn: [
      'Pre-launch budget and acquisition cost scenario modeling.',
      'Clear Break-Even ROAS calculator for safer scaling.',
      'Flexible monthly split across channels and campaign phases.',
      'Ready to duplicate and customize in Excel or Google Sheets.',
    ],
    iconUrl: null,
    accentHex: '#9C6B3B',
    surfaceHex: '#211710',
    textHex: '#FDF7F1',
    iconText: 'ق إ',
    version: '1.0.0',
    platforms: ['Excel / Sheets'],
    androidFormat: 'Excel / Google Sheets',
    releaseStatus: 'in-development',
    googlePlayStatus: 'in-development',
    statusLabelAr: 'قيد التجهيز للنشر الرقمي',
    statusLabelEn: 'Preparing for Digital Release',
    lastUpdated: '2026-12-23',
    changelog: [
      {
        version: '1.0.0',
        date: '2026-12-23',
        titleAr: 'إضافة قالب تخطيط ميزانية الإعلانات للكتالوج',
        titleEn: 'Added Ad Budget Planning Template to catalog',
        notesAr: ['توثيق مزايا محاكاة نقطة التعادل والتخطيط المسبق للحملات.'],
        notesEn: ['Documented break-even modeling and pre-launch planning capabilities.'],
      },
    ],
    webLaunchUrl: null,
    previewUrl1: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSKNEblJfoKgtTmTVar7dAnmRYrEFzr09g0dCA1m4yvZ-JD76kQFDgbZ5HGyPphZZtZBEc9nm6yNOdg/pubhtml?gid=0&single=true',
    priceLabelAr: '$25 — إصدار متقدم',
    priceLabelEn: '$25 — إصدار متقدم',
    legacyTagAr: 'إصدار متقدم ⚡',
    legacyTagEn: 'Advanced Edition ⚡',
    previewDescriptionAr: 'شيت عملي متقدم لمتابعة الإنفاق الإعلاني اليومي والشهري، حساب ROAS ونقطة التعادل، وتحديد الحملات الرابحة للتوسع.',
    previewDescriptionEn: 'شيت عملي متقدم لمتابعة الإنفاق الإعلاني اليومي والشهري، حساب ROAS ونقطة التعادل، وتحديد الحملات الرابحة للتوسع.',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'أصحاب المتاجر، المستشارون التسويقيون، ومديرو المشاريع',
    audienceEn: 'Founders, marketing consultants, and project leads',
    previewImagePath: 'https://alhjwrywdah86-ship-it.github.io/alyamani-store/images/roas-ad-spend-tracker-pro.jpg',
  },
  {
    id: 'smart-ecommerce-tracker-pro',
    slug: 'smart-ecommerce-tracker-pro',
    index: '11',
    itemType: 'service-product',
    category: 'excel-sheets',
    nameAr: 'متتبع التجارة الإلكترونية الذكي الاحترافي',
    nameEn: 'Smart E-Commerce Tracker Pro',
    displayTitleAr: 'متتبع التجارة الإلكترونية الذكي الاحترافي',
    displayTitleEn: 'Smart E-Commerce Tracker Pro',
    shortDescAr:
      'لوحة متابعة شاملة للطلبات والمرتجعات ومؤشرات الأداء والمبيعات الشهرية للمتاجر الإلكترونية.',
    shortDescEn:
      'A comprehensive tracking sheet for orders, returns, KPIs, and monthly revenue across online stores.',
    fullDescAr:
      'تم تصميم «متتبع التجارة الإلكترونية الذكي الاحترافي» لمنح صاحب المتجر صورة شاملة للأداء التشغيلي: متابعة الطلبات اليومية، نسب التأكيد والتوصيل والمرتجعات، ومقارنة المبيعات الشهرية عبر لوحة مؤشرات واضحة وسريعة القراءة.',
    fullDescEn:
      'Designed to give online store operators full operational visibility: tracking daily orders, confirmation/delivery/return rates, and monthly revenue trends in one clean spreadsheet dashboard.',
    fullDescriptionAr:
      'تم تصميم «متتبع التجارة الإلكترونية الذكي الاحترافي» لمنح صاحب المتجر صورة شاملة للأداء التشغيلي: متابعة الطلبات اليومية، نسب التأكيد والتوصيل والمرتجعات، ومقارنة المبيعات الشهرية عبر لوحة مؤشرات واضحة وسريعة القراءة.',
    fullDescriptionEn:
      'Designed to give online store operators full operational visibility: tracking daily orders, confirmation/delivery/return rates, and monthly revenue trends in one clean spreadsheet dashboard.',
    featuresAr: [
      'متابعة دورة الطلب من التسجيل حتى التوصيل أو الإرجاع.',
      'قياس نسب التأكيد والتسليم الفعلي للمتاجر.',
      'ملخص شهري للمبيعات والطلبات وتكاليف الشحن.',
      'واجهة جداول منظمة تدعم اللغة العربية بسلاسة.',
    ],
    featuresEn: [
      'Order lifecycle tracking from placement through delivery or return.',
      'Tracks confirmation and successful delivery percentages.',
      'Monthly revenue, order volume, and shipping summaries.',
      'Clean Arabic-ready spreadsheet dashboard.',
    ],
    iconUrl: null,
    accentHex: '#256F92',
    surfaceHex: '#0D1E26',
    textHex: '#F3F8FB',
    iconText: 'ت ذ',
    version: '1.0.0',
    platforms: ['Excel / Sheets'],
    androidFormat: 'Excel / Google Sheets',
    releaseStatus: 'in-development',
    googlePlayStatus: 'in-development',
    statusLabelAr: 'قيد التجهيز للنشر الرقمي',
    statusLabelEn: 'Preparing for Digital Release',
    lastUpdated: '2026-12-23',
    changelog: [
      {
        version: '1.0.0',
        date: '2026-12-23',
        titleAr: 'إدراج المتتبع الاحترافي ضمن أدوات التجارة الإلكترونية',
        titleEn: 'Registered Smart E-Commerce Tracker Pro',
        notesAr: ['توثيق مؤشرات الطلبات والمرتجعات والتوصيل.'],
        notesEn: ['Documented order, return, and delivery KPI tracking.'],
      },
    ],
    webLaunchUrl: null,
    previewUrl1: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQl2kE1p2-T2_SxXom7UP-aC6Stu9SusH25jONqc4GqtNumKtCs0QuoOt42QdlgC2xG6k8CwbSWDf2X/pubhtml?gid=477779080&single=true',
    priceLabelAr: '$29 — القالب الرئيسي المتكامل',
    priceLabelEn: '$29 — القالب الرئيسي المتكامل',
    legacyTagAr: 'قالب رئيسي ⭐',
    legacyTagEn: 'Main Template ⭐',
    previewDescriptionAr: 'قالب متكامل يضم صفحة الإعدادات، المنتجات، سجل المبيعات والفواتير، طرق الدفع المتنوعة، المخزون، وصافي الربح مع لوحة تحكم تنفيذية.',
    previewDescriptionEn: 'قالب متكامل يضم صفحة الإعدادات، المنتجات، سجل المبيعات والفواتير، طرق الدفع المتنوعة، المخزون، وصافي الربح مع لوحة تحكم تنفيذية.',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'متاجر التجارة الإلكترونية وفرق التشغيل والتوصيل',
    audienceEn: 'E-commerce teams and operations managers',
    previewImagePath: 'https://alhjwrywdah86-ship-it.github.io/alyamani-store/images/ecommerce-tracker-pro.jpg',
  },
  {
    id: 'auto-accounting-inventory-system',
    slug: 'auto-accounting-inventory-system',
    index: '12',
    itemType: 'service-product',
    category: 'excel-sheets',
    nameAr: 'نظام المحاسب الآلي والمخزون (Auto Accounting)',
    nameEn: 'Auto Accounting & Inventory System',
    displayTitleAr: 'نظام المحاسب الآلي والمخزون (Auto Accounting)',
    displayTitleEn: 'Auto Accounting & Inventory System',
    shortDescAr:
      'نظام جداول محاسبي متكامل يربط الإيرادات والمصروفات وحركة المخزون بالتقارير المالية التلقائية.',
    shortDescEn:
      'An integrated spreadsheet accounting system connecting income, expenses, and inventory to automated financial reports.',
    fullDescAr:
      'نظام «المحاسب الآلي والمخزون (Auto Accounting)» هو هيكل متكامل داخل الجداول الذكية يربط المبيعات والمشتريات والمصروفات التشغيلية وحركة المخزون بتقارير مالية آلية تساعد أصحاب الأنشطة على ضبط السيولة والربحية بوضوح.',
    fullDescEn:
      'Auto Accounting & Inventory System connects sales, purchases, operating expenses, and stock logs inside one automated spreadsheet structure—helping small businesses monitor cash flow and profitability cleanly.',
    fullDescriptionAr:
      'نظام «المحاسب الآلي والمخزون (Auto Accounting)» هو هيكل متكامل داخل الجداول الذكية يربط المبيعات والمشتريات والمصروفات التشغيلية وحركة المخزون بتقارير مالية آلية تساعد أصحاب الأنشطة على ضبط السيولة والربحية بوضوح.',
    fullDescriptionEn:
      'Auto Accounting & Inventory System connects sales, purchases, operating expenses, and stock logs inside one automated spreadsheet structure—helping small businesses monitor cash flow and profitability cleanly.',
    featuresAr: [
      'ربط تلقائي بين المبيعات والمشتريات والمخزون والمصروفات.',
      'ملخص مالي آلي يوضح الإيرادات والتكاليف وصافي النتيجة.',
      'سجل مبسط للذمم والمدفوعات اليومية.',
      'مناسب للمشاريع الصغيرة والمتوسطة عبر Excel و Google Sheets.',
    ],
    featuresEn: [
      'Linked sales, purchases, inventory, and operating expenses.',
      'Automated financial summary of revenue, costs, and net result.',
      'Clean ledger for receivables and daily payments.',
      'Suited for SMBs using Excel and Google Sheets.',
    ],
    iconUrl: null,
    accentHex: '#4F6C8A',
    surfaceHex: '#101822',
    textHex: '#F3F6FA',
    iconText: 'AA',
    version: '1.0.0',
    platforms: ['Excel / Sheets'],
    androidFormat: 'Excel / Google Sheets',
    releaseStatus: 'in-development',
    googlePlayStatus: 'in-development',
    statusLabelAr: 'قيد التجهيز للنشر الرقمي',
    statusLabelEn: 'Preparing for Digital Release',
    lastUpdated: '2026-12-23',
    changelog: [
      {
        version: '1.0.0',
        date: '2026-12-23',
        titleAr: 'إضافة نظام المحاسب الآلي والمخزون للكتالوج',
        titleEn: 'Added Auto Accounting & Inventory System to catalog',
        notesAr: ['تثبيت مواصفات الربط المحاسبي وحركة المخزون والتقارير الآلية.'],
        notesEn: ['Defined linked accounting ledger and automated reporting specs.'],
      },
    ],
    webLaunchUrl: null,
    previewUrl1: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSrjx6nSxnQmzxKkQoLhmoKUYBOSxBLwdFctbf6oitEHZVvlSHtVhvxwQR4tDkF9cI0sYPqGTQLnB4T/pubhtml?gid=100&single=true',
    priceLabelAr: '$29 — نسخة كاملة مع الأتمتة',
    priceLabelEn: '$29 — نسخة كاملة مع الأتمتة',
    legacyTagAr: 'مؤتمت بالكود 🤖',
    legacyTagEn: 'Code-automated 🤖',
    previewDescriptionAr: 'نظام متكامل يعمل داخل Google Sheets مع كود Apps Script لخصم المخزون تلقائياً، إرسال تنبيهات انخفاض الكمية، ترحيل الإغلاق الشهري، ولوحة قيادة تدعم الريال السعودي والدولار.',
    previewDescriptionEn: 'نظام متكامل يعمل داخل Google Sheets مع كود Apps Script لخصم المخزون تلقائياً، إرسال تنبيهات انخفاض الكمية، ترحيل الإغلاق الشهري، ولوحة قيادة تدعم الريال السعودي والدولار.',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'الشركات الصغيرة، المحلات، ورواد الأعمال',
    audienceEn: 'Small businesses, shops, and entrepreneurs',
    previewImagePath: 'https://alhjwrywdah86-ship-it.github.io/alyamani-store/images/automated-accountant.jpg',
  },

  // ===========================================================================
  // 2 PROFESSIONAL DIGITAL SERVICES (itemType: 'service-product')
  // ===========================================================================


  {
    id: 'smart-cv-service',
    slug: 'smart-cv-service',
    index: '13',
    itemType: 'service-product',
    category: 'digital-services',
    nameAr: 'خدمة السيرة الذاتية الذكية',
    nameEn: 'Smart CV Service',
    displayTitleAr: 'خدمة السيرة الذاتية الذكية',
    displayTitleEn: 'Smart CV Service',
    shortDescAr:
      'خدمة رقمية احترافية لإنشاء وتطوير السير الذاتية والملفات المهنية باللغتين العربية والإنجليزية، مع توفير نماذج تفاعلية للمعاينة وإمكانية تصميم سيرة ذاتية مخصصة وفق مؤهلات العميل وخبراته.',
    shortDescEn:
      "A professional digital service for creating and enhancing resumes and professional profiles in Arabic and English, featuring two interactive preview templates and personalized CV design tailored to each client\'s qualifications and experience.",
    fullDescAr:
      'تقدم WADDAH AI خدمة السيرة الذاتية الذكية SMART CV، لتحويل المؤهلات والخبرات والإنجازات إلى هوية مهنية رقمية احترافية.\n\nتتيح الخدمة معاينة نموذجين رقميين بتصميمين مختلفين، مع إمكانية طلب إعداد سيرة ذاتية مخصصة باللغتين العربية والإنجليزية، وإعادة صياغة الخبرات والمؤهلات وتنسيقها بصورة احترافية متوافقة مع أنظمة الفرز الآلي ATS.\n\nهدفنا مساعدتك على تقديم نفسك بصورة مهنية مميزة أمام جهات التوظيف والعملاء.',
    fullDescEn:
      'WADDAH AI presents SMART CV, a professional resume service designed to transform qualifications, experience, and achievements into a distinctive digital professional identity.\n\nThe service offers two interactive digital resume templates with different designs for preview, alongside the option to request a personalized resume in Arabic or English. It also provides professional rewriting and restructuring of work experience and qualifications, with clean formatting compatible with Applicant Tracking Systems (ATS).\n\nOur goal is to help you present yourself professionally and stand out to employers and potential clients.',
    fullDescriptionAr:
      'تقدم WADDAH AI خدمة السيرة الذاتية الذكية SMART CV، لتحويل المؤهلات والخبرات والإنجازات إلى هوية مهنية رقمية احترافية.\n\nتتيح الخدمة معاينة نموذجين رقميين بتصميمين مختلفين، مع إمكانية طلب إعداد سيرة ذاتية مخصصة باللغتين العربية والإنجليزية، وإعادة صياغة الخبرات والمؤهلات وتنسيقها بصورة احترافية متوافقة مع أنظمة الفرز الآلي ATS.\n\nهدفنا مساعدتك على تقديم نفسك بصورة مهنية مميزة أمام جهات التوظيف والعملاء.',
    fullDescriptionEn:
      'WADDAH AI presents SMART CV, a professional resume service designed to transform qualifications, experience, and achievements into a distinctive digital professional identity.\n\nThe service offers two interactive digital resume templates with different designs for preview, alongside the option to request a personalized resume in Arabic or English. It also provides professional rewriting and restructuring of work experience and qualifications, with clean formatting compatible with Applicant Tracking Systems (ATS).\n\nOur goal is to help you present yourself professionally and stand out to employers and potential clients.',
    featuresAr: [
      'صياغة مهنية دقيقة باللغتين العربية والإنجليزية.',
      'هيكلة وتنسيق نظيف متوافق مع أنظمة الفرز الآلي (ATS).',
      'إبراز المهارات والإنجازات العملية بدون حشو لغوي.',
      'جاهزية للتصدير والمشاركة الرقمية بصيغ احترافية.',
      'توفير نموذجين رقميين احترافيين لمعاينة السيرة الذاتية.',
      'إمكانية تصميم سيرة ذاتية مخصصة حسب بيانات العميل ومؤهلاته وخبراته.',
      'إنشاء ملف مهني رقمي احترافي قابل للمشاركة عبر الإنترنت.',
    ],
    featuresEn: [
      'Professional resume writing in both Arabic and English.',
      'Clean structure and formatting compatible with Applicant Tracking Systems (ATS).',
      'Highlights professional skills and practical achievements without unnecessary wording.',
      'Ready for professional export and digital sharing.',
      'Two professional digital resume templates available for preview.',
      'Personalized resume design tailored to each client\'s information, qualifications, and experience.',
      'Creation of a professional digital profile that can be shared online.',
    ],
    iconUrl: null,
    accentHex: '#7A689C',
    surfaceHex: '#181422',
    textHex: '#F6F4FA',
    iconText: 'CV',
    version: '1.0',
    platforms: ['Service'],
    androidFormat: 'Digital Service',
    releaseStatus: 'in-development',
    googlePlayStatus: 'in-development',
    statusLabelAr: 'قيد التجهيز — التنسيق عبر صفحة الدعم',
    statusLabelEn: 'Preparing — Coordinate via Support Page',
    lastUpdated: '2026-12-23',
    changelog: [
      {
        version: '1.0',
        date: '2026-12-23',
        titleAr: 'إدراج خدمة السيرة الذاتية الذكية في قسم الخدمات',
        titleEn: 'Smart CV Service added to digital services catalog',
        notesAr: ['توضيح نطاق الصياغة ثنائية اللغة والتوافق مع معايير ATS.'],
        notesEn: ['Outlined bilingual drafting and ATS compatibility scope.'],
      },
    ],
    webLaunchUrl: null,
    previewUrl1: 'https://waddah-alzulail.netlify.app/',
    previewUrl2: 'https://alhjwrywdah86-ship-it.github.io/Wadhah-Site-/',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'الباحثون عن عمل، الخريجون، والمهنيون',
    audienceEn: 'Job seekers, graduates, and professionals',
    previewImagePath: './brand-assets/marketing/smart-cv-product-card.png',
  },
  {
    id: 'smart-hotspot-pro',
    slug: 'smart-hotspot-pro',
    index: '14',
    itemType: 'service-product',
    category: 'digital-services',
    nameAr: 'خدمات وأنظمة الشبكات (SMART-HOTSPOT-PRO)',
    nameEn: 'Network & Hotspot Systems (SMART-HOTSPOT-PRO)',
    displayTitleAr: 'خدمات وأنظمة الشبكات (SMART-HOTSPOT-PRO)',
    displayTitleEn: 'Network & Hotspot Systems (SMART-HOTSPOT-PRO)',
    shortDescAr:
      'نظامان احترافيان لإدارة شبكات الإنترنت المحلية وبوابات المشتركين والباقات ووسائل الدفع الإلكتروني.',
    shortDescEn:
      'Two professional systems for managing local internet networks, subscriber portals, packages, and electronic payment methods.',
    fullDescAr: "نظام SMART-HOTSPOT-PRO1 — نظام إدارة شبكات الإنترنت المحلية\n\nبوابة دخول احترافية لمشتركي شبكات الإنترنت المحلية، تتيح إدخال رقم كرت الاشتراك وعرض واجهة تحمل هوية الشبكة. يتضمن النظام أدوات لإدارة الكروت وإصدار ما يصل إلى 500 كرت، مع دعم رمز QR وخيارات تخصيص الاسم والشعار والألوان واللغتين العربية والإنجليزية.\n\nيتطلب تشغيل وظائف الإدارة والربط السحابي إعداد الخدمات المتوافقة وبيانات الشبكة بحسب بيئة المشتري. لا يشمل السعر الأساسي التركيب الميداني أو شراء أجهزة الشبكة.\n\nSMART-HOTSPOT-PRO2 — الجيل الثاني لإدارة شبكات الإنترنت والمحافظ الإلكترونية\n\nواجهة متطورة لشبكات الإنترنت المحلية تجمع بين عرض باقات الاشتراك وطرق الدفع عبر المحافظ الإلكترونية والبنوك، مع البحث عن الباقات وإرشادات نقاط البيع. تتيح إعداد بيانات الشبكة والباقات والألوان ووسائل التواصل بما يناسب هوية المشغّل.\n\nيدعم النظام إمكانات الربط مع MikroTik والخدمات السحابية المتوافقة وفق إعداد بيئة الشبكة وبياناتها. لا يشمل السعر الأساسي شراء الأجهزة أو التركيب والربط الميداني أو خدمات التخصيص الإضافية.",
    fullDescEn: "SMART-HOTSPOT-PRO1 — Local Internet Network Management System\n\nA professional login portal for subscribers of local internet networks. It allows users to enter their subscription card number and displays an interface branded for the network. The system includes card-management tools and supports issuing up to 500 cards, QR codes, and customization of the network name, logo, colors, and Arabic/English languages.\n\nManagement functions and cloud connectivity require configuration of compatible services and network details according to the buyer's environment. The base price does not include on-site installation or network hardware.\n\nSMART-HOTSPOT-PRO2 — Next-Generation Internet Network and E-Wallet Management\n\nAn advanced interface for local internet networks combining subscription package listings with payment methods through e-wallets and banks, package search, and point-of-sale guidance. Network details, packages, colors, and contact channels can be configured to match the operator's brand.\n\nThe system supports integration capabilities with MikroTik and compatible cloud services, subject to configuration of the network environment and its details. The base price does not include hardware, on-site installation or integration, or additional customization services.",
    fullDescriptionAr: "نظام SMART-HOTSPOT-PRO1 — نظام إدارة شبكات الإنترنت المحلية\n\nبوابة دخول احترافية لمشتركي شبكات الإنترنت المحلية، تتيح إدخال رقم كرت الاشتراك وعرض واجهة تحمل هوية الشبكة. يتضمن النظام أدوات لإدارة الكروت وإصدار ما يصل إلى 500 كرت، مع دعم رمز QR وخيارات تخصيص الاسم والشعار والألوان واللغتين العربية والإنجليزية.\n\nيتطلب تشغيل وظائف الإدارة والربط السحابي إعداد الخدمات المتوافقة وبيانات الشبكة بحسب بيئة المشتري. لا يشمل السعر الأساسي التركيب الميداني أو شراء أجهزة الشبكة.\n\nSMART-HOTSPOT-PRO2 — الجيل الثاني لإدارة شبكات الإنترنت والمحافظ الإلكترونية\n\nواجهة متطورة لشبكات الإنترنت المحلية تجمع بين عرض باقات الاشتراك وطرق الدفع عبر المحافظ الإلكترونية والبنوك، مع البحث عن الباقات وإرشادات نقاط البيع. تتيح إعداد بيانات الشبكة والباقات والألوان ووسائل التواصل بما يناسب هوية المشغّل.\n\nيدعم النظام إمكانات الربط مع MikroTik والخدمات السحابية المتوافقة وفق إعداد بيئة الشبكة وبياناتها. لا يشمل السعر الأساسي شراء الأجهزة أو التركيب والربط الميداني أو خدمات التخصيص الإضافية.",
    fullDescriptionEn: "SMART-HOTSPOT-PRO1 — Local Internet Network Management System\n\nA professional login portal for subscribers of local internet networks. It allows users to enter their subscription card number and displays an interface branded for the network. The system includes card-management tools and supports issuing up to 500 cards, QR codes, and customization of the network name, logo, colors, and Arabic/English languages.\n\nManagement functions and cloud connectivity require configuration of compatible services and network details according to the buyer's environment. The base price does not include on-site installation or network hardware.\n\nSMART-HOTSPOT-PRO2 — Next-Generation Internet Network and E-Wallet Management\n\nAn advanced interface for local internet networks combining subscription package listings with payment methods through e-wallets and banks, package search, and point-of-sale guidance. Network details, packages, colors, and contact channels can be configured to match the operator's brand.\n\nThe system supports integration capabilities with MikroTik and compatible cloud services, subject to configuration of the network environment and its details. The base price does not include hardware, on-site installation or integration, or additional customization services.",
    featuresAr: [
      'بوابة دخول للمشتركين باستخدام رقم كرت الاشتراك وهوية الشبكة.',
      'إدارة وإصدار ما يصل إلى 500 كرت مع دعم رموز QR.',
      'تخصيص الاسم والشعار والألوان واللغتين العربية والإنجليزية.',
      'عرض باقات الاشتراك وطرق الدفع عبر المحافظ الإلكترونية والبنوك.',
      'البحث عن الباقات وإرشادات نقاط البيع.',
      'إمكانات ربط مع MikroTik والخدمات السحابية المتوافقة وفق إعداد بيئة المشتري.',
      'التركيب الميداني والأجهزة والتخصيص الإضافي ليست ضمن السعر الأساسي.',
    ],
    featuresEn: [
      'Subscriber login portal using subscription card numbers and network branding.',
      'Manage and issue up to 500 cards with QR code support.',
      'Customize the network name, logo, colors, and Arabic/English languages.',
      'Display subscription packages and payments through e-wallets and banks.',
      'Package search and point-of-sale guidance.',
      'Integration capabilities with MikroTik and compatible cloud services, subject to buyer-side setup.',
      'On-site installation, hardware, and extra customization are not included in the base price.',
    ],
    iconUrl: null,
    accentHex: '#123D63',
    surfaceHex: '#0D1926',
    textHex: '#F3F7FB',
    iconText: 'SH',
    version: '1.0',
    platforms: ['Service'],
    androidFormat: 'Technical Service',
    releaseStatus: 'in-development',
    googlePlayStatus: 'in-development',
    statusLabelAr: 'قيد التجهيز — التنسيق عبر صفحة الدعم',
    statusLabelEn: 'Preparing — Coordinate via Support Page',
    lastUpdated: '2026-12-23',
    changelog: [
      {
        version: '1.0',
        date: '2026-12-23',
        titleAr: 'توثيق حزمة خدمات SMART-HOTSPOT-PRO',
        titleEn: 'SMART-HOTSPOT-PRO service package documented',
        notesAr: ['إضافة وصف أنظمة الشبكات وبوابات الدخول اللاسلكية ضمن الخدمات الرسمية.'],
        notesEn: ['Published network systems and hotspot portal service scope.'],
      },
    ],
    webLaunchUrl: null,
    previewUrl1: 'https://alhjwrywdah86-ship-it.github.io/SMART-HOTSPOT-PRO/',
    previewUrl2: 'https://alhjwrywdah86-ship-it.github.io/-SMART-HOTSPOT-PRO-V2/',
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'المقاهي، الفنادق، المكاتب، والمنشآت التجارية والتعليمية',
    audienceEn: 'Venues, cafés, offices, and educational facilities',
    previewImagePath: './brand-assets/marketing/smart-hotspot-pro-card.png',
    previewImagePath2: './brand-assets/marketing/smart-hotspot-pro-v2-card.png',
  },
];

export const OFFICIAL_ASSETS = {
  logoHorizontalDark: './brand-assets/waddah-ai-primary-horizontal-dark.svg',
  logoHorizontalLight: './brand-assets/waddah-ai-primary-horizontal-light.svg',
  logoStackedDark: './brand-assets/waddah-ai-secondary-stacked-dark.svg',
  monogramDark: './brand-assets/waddah-ai-monogram-dark.svg',
  avatarSquareSvg: './brand-assets/waddah-ai-avatar-square.svg',
  officialCoverBanner: './brand-assets/marketing/waddah-ai-official-cover-banner.svg',
  officialCoverSocialAr: './brand-assets/marketing/waddah-ai-official-cover-social-ar.svg',
  brandIntroAr: './brand-assets/marketing/waddah-ai-brand-intro-card-ar.svg',
  brandIntroEn: './brand-assets/marketing/waddah-ai-brand-intro-card-en.svg',
  founderCardAr: './brand-assets/marketing/waddah-ai-founder-card-ar.svg',
  founderCardEn: './brand-assets/marketing/waddah-ai-founder-card-en.svg',
  showcaseTemplate: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
  favicon64Png: './brand-assets/png/waddah-ai-favicon-64.png',
  icon192Png: './brand-assets/png/waddah-ai-icon-192.png',
  icon512Png: './brand-assets/png/waddah-ai-icon-512.png',
};
// روابط تحميل APK من إصدار v1.0
const APK_BASE =
  'https://github.com/alhjwrywdah86-ship-it/WADDAH-AI-Brand-Identity-System/releases/download/v1.0/';

const APK_FILES: Record<string, string> = {
  'arabic-teacher-pro': 'almoallem-alarabi.apk',
  'al-muallim-ai': 'almuallim.apk',
  'nour-kids-ai': 'nourkids.apk',
  'regain-control': 'default.apk',
  'athar-ai': 'athar.apk',
};

STORE_PRODUCTS.forEach((product) => {
  const file = APK_FILES[product.id];
  if (file) product.apkDownloadUrl = APK_BASE + file;
});
// تحديث حالة التطبيقات المتاحة للتنزيل
ANDROID_FORMAT_LABELS_AR['APK + AAB Ready'] = 'APK متاح · AAB جاهزة للمتجر';

STORE_PRODUCTS.forEach((product) => {
  if (!APK_FILES[product.id]) return;
  product.releaseStatus = 'beta';
  product.googlePlayStatus = 'beta';
  product.androidFormat = 'APK + AAB Ready';
  product.statusLabelAr = 'نسخة تجريبية — متاحة للتنزيل';
  product.statusLabelEn = 'Beta · Available for Download';
});
