export type ProductCategoryId =
  | 'all'
  | 'smart-education'
  | 'kids-education'
  | 'school-education'
  | 'productivity-health';

export type ReleaseStatus = 'in-preparation' | 'testing' | 'planned' | 'live';

export interface ProductCategory {
  id: ProductCategoryId;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
  descriptionEn: string;
}

export interface StoreProduct {
  id: string;
  slug: string;
  index: string;
  category: Exclude<ProductCategoryId, 'all'>;
  nameAr: string;
  nameEn: string;
  displayTitleAr: string;
  displayTitleEn: string;
  shortDescAr: string;
  shortDescEn: string;
  fullDescAr: string;
  fullDescEn: string;
  featuresAr: string[];
  featuresEn: string[];
  accentHex: string;
  surfaceHex: string;
  textHex: string;
  iconText: string;
  version: string;
  platforms: Array<'Android' | 'Web'>;
  androidFormat: 'APK / AAB Planned' | 'AAB Preparing' | 'Web + Android Planned';
  googlePlayStatus: ReleaseStatus;
  statusLabelAr: string;
  statusLabelEn: string;
  /**
   * Optional real URLs to enable once products launch.
   * Keep null until officially verified — never insert placeholder/fake URLs.
   */
  webLaunchUrl: string | null;
  googlePlayUrl: string | null;
  apkDownloadUrl: string | null;
  endorsement: 'A WADDAH AI Product';
  audienceAr: string;
  audienceEn: string;
  previewImagePath: string;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: 'all',
    labelAr: 'الكل',
    labelEn: 'All',
    descriptionAr: 'جميع المنتجات والتطبيقات المعتمدة تحت علامة WADDAH AI.',
    descriptionEn: 'All independent products endorsed under WADDAH AI.',
  },
  {
    id: 'smart-education',
    labelAr: 'التعليم الذكي',
    labelEn: 'Smart Education',
    descriptionAr: 'أدوات ذكية تساعد المعلمين والمهنيين في بناء وتنظيم المحتوى التعليمي.',
    descriptionEn: 'Intelligent tools empowering educators with structured teaching workflows.',
  },
  {
    id: 'kids-education',
    labelAr: 'تعليم الأطفال',
    labelEn: 'Kids Education',
    descriptionAr: 'تجارب تعليمية آمنة ودافئة مصممة للأطفال وأولياء الأمور.',
    descriptionEn: 'Safe, warm, parent-trusted early learning experiences for children.',
  },
  {
    id: 'school-education',
    labelAr: 'التعليم المدرسي',
    labelEn: 'School Education',
    descriptionAr: 'مساعدات دراسية منهجية تدعم الطلاب في المذاكرة اليومية والفهم العميق.',
    descriptionEn: 'Structured tutoring utilities supporting daily student study sessions.',
  },
  {
    id: 'productivity-health',
    labelAr: 'الإنتاجية والصحة الرقمية',
    labelEn: 'Productivity & Digital Health',
    descriptionAr: 'حلول هادئة ومنضبطة لاستعادة التركيز والسيطرة على الوقت الرقمي.',
    descriptionEn: 'Calm, disciplined utilities built to restore focus and digital wellbeing.',
  },
];

/**
 * Single source of truth for the WADDAH AI Storefront.
 * Add future products by appending a new StoreProduct object here.
 */
export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'arabic-teacher-pro',
    slug: 'arabic-teacher-pro',
    index: '01',
    category: 'smart-education',
    nameAr: 'المعلم العربي المحترف',
    nameEn: 'Arabic Teacher Pro',
    displayTitleAr: 'المعلم العربي المحترف',
    displayTitleEn: 'المعلم العربي المحترف (Arabic Teacher Pro)',
    shortDescAr:
      'بيئة ذكية لدعم المعلمين العرب في إعداد الدروس والتخطيط التربوي وبناء المحتوى التعليمي المنظّم.',
    shortDescEn:
      'An intelligent workspace supporting Arabic educators with structured lesson planning and educational content preparation.',
    fullDescAr:
      'تم تصميم تطبيق «المعلم العربي المحترف» ليمنح المعلم أدوات عملية واضحة ترفع جودة التخطيط الدراسي وتوفر الوقت في إعداد الأنشطة والتقييمات، مع الحفاظ على لغة عربية سليمة وتجربة استخدام هادئة على الهاتف والويب.',
    fullDescEn:
      'Arabic Teacher Pro provides practical, structured workflows that help educators save preparation time and deliver clearer lessons, activities, and assessments with clean Arabic readability across mobile and web.',
    featuresAr: [
      'إعداد خطط الدروس والأنشطة التعليمية بطريقة منظمة.',
      'صياغة تعليمية عربية واضحة ومناسبة للمراحل الدراسية المختلفة.',
      'واجهة خفيفة ومريحة للاستخدام اليومي على أجهزة Android.',
      'هوية تعليمية مستقلة مدعومة باعتماد A WADDAH AI Product.',
    ],
    featuresEn: [
      'Structured lesson plan and classroom activity workflows.',
      'Clear Arabic educational phrasing tailored for teaching contexts.',
      'Lightweight interface built for daily Android and web use.',
      'Independent academic identity carrying A WADDAH AI Product.',
    ],
    accentHex: '#2F6F5E',
    surfaceHex: '#10201C',
    textHex: '#F2F7F5',
    iconText: 'م ع',
    version: '1.0 (Prep)',
    platforms: ['Android', 'Web'],
    androidFormat: 'AAB Preparing',
    googlePlayStatus: 'in-preparation',
    statusLabelAr: 'قيد التجهيز للنشر على Google Play',
    statusLabelEn: 'Preparing for Google Play',
    webLaunchUrl: null,
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'المعلمون، المشرفون التربويون، وصنّاع المحتوى التعليمي',
    audienceEn: 'Teachers, educators, and curriculum planners',
    previewImagePath: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
  },
  {
    id: 'nour-kids-ai',
    slug: 'nour-kids-ai',
    index: '02',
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
      'يحافظ تطبيق NOUR KIDS AI على شخصية مرئية دافئة ومبسطة بعيدة عن التشتيت، ليقدم للطفل أنشطة تعليمية هادفة ومتدرجة، مع وضع اعتماد WADDAH AI داخل نطاق معلومات أولياء الأمور والخصوصية.',
    fullDescEn:
      'NOUR KIDS AI preserves a calm, child-friendly visual identity free of clutter, delivering guided early-learning activities while presenting WADDAH AI parent-brand trust inside parent information and store metadata.',
    featuresAr: [
      'بيئة تعلم مبكر بسيطة ومناسبة لاستيعاب الأطفال.',
      'هوية بصرية دافئة مستقلة عن الألوان الداكنة للعلامة الأم.',
      'إبراز اعتماد WADDAH AI ضمن نطاق أولياء الأمور وصفحة المتجر.',
      'تصميم متجاوب مهيأ للهواتف الذكية والأجهزة اللوحية.',
    ],
    featuresEn: [
      'Calm, age-appropriate early-learning interface.',
      'Independent warm identity distinct from the parent dark canvas.',
      'WADDAH AI trust mark positioned for parents and store listings.',
      'Responsive layout suited for phones and tablets.',
    ],
    accentHex: '#D97B3F',
    surfaceHex: '#241812',
    textHex: '#FFF8F3',
    iconText: 'NK',
    version: '1.0 (Prep)',
    platforms: ['Android', 'Web'],
    androidFormat: 'APK / AAB Planned',
    googlePlayStatus: 'in-preparation',
    statusLabelAr: 'قيد التجهيز للنشر على Google Play',
    statusLabelEn: 'Preparing for Google Play',
    webLaunchUrl: null,
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'الأطفال في مراحل التعلم المبكر وأولياء الأمور',
    audienceEn: 'Young learners and families',
    previewImagePath: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
  },
  {
    id: 'al-muallim-ai',
    slug: 'al-muallim-ai',
    index: '03',
    category: 'school-education',
    nameAr: 'AL-MUALLIM AI – المدرس الذكي',
    nameEn: 'AL-MUALLIM AI – Smart Tutor',
    displayTitleAr: 'AL-MUALLIM AI – المدرس الذكي',
    displayTitleEn: 'AL-MUALLIM AI – المدرس الذكي',
    shortDescAr:
      'مساعد دراسي ذكي وواضح يدعم طلاب المدارس في فهم الدروس والمراجعة اليومية بأسلوب متدرج.',
    shortDescEn:
      'A focused, responsive tutoring companion guiding school students through concepts and structured daily revision.',
    fullDescAr:
      'يجمع تطبيق AL-MUALLIM AI – المدرس الذكي بين الوضوح الأكاديمي وسهولة الوصول عبر الهاتف لتبسيط المفاهيم المدرسية ودعم الطالب في المذاكرة اليومية دون تعقيد في الواجهة أو ازدحام في العناصر.',
    fullDescEn:
      'AL-MUALLIM AI combines academic clarity with straightforward mobile usability to break down school topics and support steady revision without distracting interface clutter.',
    featuresAr: [
      'تبسيط المفاهيم الدراسية بأسلوب متدرج وسهل المتابعة.',
      'تنظيم جلسات المراجعة اليومية بوضوح على شاشات الهاتف.',
      'هوية مدرسية متزنة تتقاطع بهدوء مع الأزرق التقني للعلامة الأم.',
      'جاهزية لهيكلة Google Play عبر حزم Android القياسية.',
    ],
    featuresEn: [
      'Step-by-step concept explanations built for student comprehension.',
      'Clear daily study session organization on mobile screens.',
      'Balanced visual tone harmonizing quietly with Deep Tech Blue.',
      'Structured for standard Android / Google Play deployment.',
    ],
    accentHex: '#2D6BA3',
    surfaceHex: '#0F1C2A',
    textHex: '#F3F7FB',
    iconText: 'AM',
    version: '1.0 (Prep)',
    platforms: ['Android', 'Web'],
    androidFormat: 'APK / AAB Planned',
    googlePlayStatus: 'testing',
    statusLabelAr: 'في مرحلة الفحص والتجهيز الداخلي',
    statusLabelEn: 'Internal Testing & Preparation',
    webLaunchUrl: null,
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'طلاب المدارس بمختلف المراحل الدراسية',
    audienceEn: 'School students and daily learners',
    previewImagePath: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
  },
  {
    id: 'regain-control',
    slug: 'regain-control',
    index: '04',
    category: 'productivity-health',
    nameAr: 'استعد السيطرة',
    nameEn: 'Regain Control',
    displayTitleAr: 'استعد السيطرة',
    displayTitleEn: 'استعد السيطرة (Regain Control)',
    shortDescAr:
      'أداة هادئة ومنضبطة تساعد المستخدمين على تقليل التشتيت واستعادة التركيز وتنظيم العادات الرقمية.',
    shortDescEn:
      'A calm, disciplined utility designed to reduce distraction, restore personal focus, and cultivate healthier digital habits.',
    fullDescAr:
      'يُبنى تطبيق «استعد السيطرة» على فلسفة البساطة والانضباط، ليوفر تجربة استخدام خالية من الإزعاج البصري تساعد الأفراد على متابعة أولوياتهم اليومية واستعادة التوازن في علاقتهم مع الأجهزة الذكية.',
    fullDescEn:
      'Regain Control is grounded in minimal restraint, offering a calm, distraction-free experience that supports daily priorities, focus routines, and balanced digital wellbeing.',
    featuresAr: [
      'تجربة استخدام هادئة خالية من الإشعارات المشتّتة.',
      'مسار عملي لتنظيم الوقت وبناء عادات تركيز يومية.',
      'تباين لوني مريح يلائم القراءة السريعة والاستخدام المستمر.',
      'اعتماد رسمي واضح: A WADDAH AI Product.',
    ],
    featuresEn: [
      'Quiet, low-friction experience free from visual noise.',
      'Practical focus routines and structured daily habit tracking.',
      'Comfortable contrast suited for continuous daily checks.',
      'Clear parent-brand endorsement: A WADDAH AI Product.',
    ],
    accentHex: '#8E6FA8',
    surfaceHex: '#181421',
    textHex: '#F6F4FA',
    iconText: 'س',
    version: '1.0 (Prep)',
    platforms: ['Android'],
    androidFormat: 'Web + Android Planned',
    googlePlayStatus: 'planned',
    statusLabelAr: 'مخطط للنشر ضمن الإصدارات القادمة',
    statusLabelEn: 'Planned for Upcoming Release',
    webLaunchUrl: null,
    googlePlayUrl: null,
    apkDownloadUrl: null,
    endorsement: 'A WADDAH AI Product',
    audienceAr: 'الطلاب، المهنيون، وكل من يسعى لتوازن رقمي أفضل',
    audienceEn: 'Students, professionals, and focus-minded users',
    previewImagePath: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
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
