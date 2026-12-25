export type Language = 'en' | 'ar';

export interface ColorSwatch {
  id: string;
  role: string;
  roleAr: string;
  name: string;
  nameAr: string;
  hex: string;
  rgb: string;
  cmyk: string;
  allocation: string;
  usage: string;
  usageAr: string;
  contrastOnObsidian: string;
  contrastOnWhite: string;
  isCore: boolean;
  isLightSurface: boolean;
}

export interface TypographySpec {
  id: string;
  role: string;
  roleAr: string;
  family: string;
  fallback: string;
  weights: string;
  usage: string;
  usageAr: string;
  lineHeight: string;
  letterSpacing: string;
  letterSpacingAr?: string;
  sampleEn: string;
  sampleAr: string;
  dir: 'ltr' | 'rtl' | 'both';
}

export interface LogoAssetItem {
  id: string;
  filename: string;
  path: string;
  title: string;
  titleAr: string;
  category: 'primary' | 'secondary' | 'monogram' | 'monochrome' | 'identity';
  surface: 'dark' | 'light';
  dimensions: string;
  width: number;
  height: number;
  pngScale: number;
  usage: string;
  usageAr: string;
  transparentBg: boolean;
}

export interface ProductIdentity {
  id: string;
  number: string;
  nameAr: string;
  nameEn: string;
  domain: string;
  domainAr: string;
  personality: string;
  personalityAr: string;
  accentHex: string;
  surfaceHex: string;
  textHex: string;
  placementRule: string;
  placementRuleAr: string;
  endorsementNote: string;
  endorsementNoteAr: string;
  monogramLetters: string;
}

export interface GuidelineRule {
  id: string;
  code: string;
  title: string;
  titleAr: string;
  summary: string;
  summaryAr: string;
  specs: Array<{ label: string; labelAr: string; value: string; valueAr: string }>;
}

export interface ChecklistAsset {
  id: string;
  assetName: string;
  assetNameAr: string;
  format: string;
  fileOnDisk: string | null;
  status: 'created' | 'on_demand';
  notes: string;
  notesAr: string;
}

export const BRAND_META = {
  name: 'WADDAH AI',
  descriptor: 'AI & DIGITAL INNOVATION',
  descriptorAr: 'الذكاء الاصطناعي والابتكار الرقمي',
  sloganAr: 'نصنع حلولاً ذكية تصنع الفرق.',
  positioningEn: 'Building Intelligent Solutions That Make a Difference.',
  founder: 'Waddah Al-Zulil',
  founderAr: 'Waddah Al-Zulil',
  founderTitle: 'Founder & CEO',
  founderTitleAr: 'المؤسس والرئيس التنفيذي',
  endorsementLine: 'A WADDAH AI Product',
  endorsementLineAr: 'أحد منتجات WADDAH AI',
  phase: 'Phase 01',
  phaseAr: 'المرحلة 01',
  phaseTitleEn: 'Official Brand Identity Foundation',
  phaseTitleAr: 'تأسيس الهوية البصرية الرسمية',
  year: '2026',
};

export const FOCUS_AREAS = [
  {
    num: '01',
    en: 'Artificial Intelligence Solutions',
    ar: 'حلول الذكاء الاصطناعي',
    descEn: 'Applied intelligent systems designed to solve practical operational and cognitive challenges.',
    descAr: 'أنظمة ذكية تطبيقية مصممة لمعالجة التحديات العملية والمعرفية بوضوح وكفاءة.',
  },
  {
    num: '02',
    en: 'Educational Technology',
    ar: 'تكنولوجيا التعليم',
    descEn: 'Structured learning tools serving educators, students, and families across Arabic and international markets.',
    descAr: 'أدوات تعليمية منهجية تخدم المعلمين والطلاب والأسر في الأسواق العربية والدولية.',
  },
  {
    num: '03',
    en: 'Digital Products & Applications',
    ar: 'المنتجات والتطبيقات الرقمية',
    descEn: 'Independent, focused mobile and web applications engineered for clarity and sustained daily use.',
    descAr: 'تطبيقات ويب وموبايل مستقلة ومركّزة، مصممة للوضوح والاستخدام اليومي المستدام.',
  },
  {
    num: '04',
    en: 'Productivity Solutions',
    ar: 'حلول الإنتاجية',
    descEn: 'Calm, distraction-free utilities that restore individual focus, organization, and personal control.',
    descAr: 'أدوات عملية هادئة تساعد الأفراد على استعادة التركيز والتنظيم والسيطرة الشخصية.',
  },
  {
    num: '05',
    en: 'Smart Digital Services',
    ar: 'الخدمات الرقمية الذكية',
    descEn: 'Scalable digital frameworks built with long-term architecture and bilingual accessibility from day one.',
    descAr: 'بنى رقمية قابلة للتوسع مبنية بهندسة مستدامة ودعم ثنائي اللغة منذ اليوم الأول.',
  },
];

export const BRAND_PERSONALITY = [
  {
    traitEn: 'Intelligent & Measured',
    traitAr: 'ذكاء متزن',
    detailEn: 'Communicates depth through clarity and precision rather than technical jargon or loud spectacle.',
    detailAr: 'يُظهر العمق المعرفي عبر الوضوح والدقة بعيداً عن التعقيد المصطنع أو الضجيج البصري.',
  },
  {
    traitEn: 'Credible & Authoritative',
    traitAr: 'مصداقية وموثوقية',
    detailEn: 'Every statement, proportion, and interface choice signals institutional discipline and longevity.',
    detailAr: 'كل صياغة ونسبة وتفصيل بصري يعكس الانضباط المؤسسي والقابلية للاستمرار.',
  },
  {
    traitEn: 'Minimal & Refined',
    traitAr: 'بساطة راقية',
    detailEn: 'Strips away ornamentation, cheap gradients, and generic AI clichés in favor of quiet luxury.',
    detailAr: 'يستغني عن الزخرفة المفرطة والتدرجات الرخيصة وصور الذكاء الاصطناعي النمطية لصالح الأناقة الهادئة.',
  },
  {
    traitEn: 'Internationally Scalable',
    traitAr: 'قابلية للتوسع الدولي',
    detailEn: 'Balanced seamlessly between Arabic heritage and contemporary international technology standards.',
    detailAr: 'توازن متقن بين الهوية العربية والمعايير العالمية الحديثة لشركات التقنية.',
  },
];

export const COLOR_PALETTE: ColorSwatch[] = [
  {
    id: 'charcoal-black',
    role: 'Primary Color',
    roleAr: 'اللون الأساسي',
    name: 'Charcoal Black',
    nameAr: 'الأسود الفحمي',
    hex: '#080D16',
    rgb: '8, 13, 22',
    cmyk: '85, 72, 54, 84',
    allocation: '60%',
    usage: 'Dominant dark canvas, primary wordmark on light surfaces, brand covers, and high-authority digital environments.',
    usageAr: 'الخلفية الداكنة الرئيسية، الشعار النصي على الأسطح الفاتحة، وأغلفة العروض الرسمية والبيئات الرقمية.',
    contrastOnObsidian: '1.00 : 1',
    contrastOnWhite: '18.13 : 1 (AAA)',
    isCore: true,
    isLightSurface: false,
  },
  {
    id: 'premium-gold',
    role: 'Secondary Color',
    roleAr: 'اللون الثانوي',
    name: 'Premium Gold',
    nameAr: 'الذهبي الفاخر',
    hex: '#E8B84A',
    rgb: '232, 184, 74',
    cmyk: '9, 27, 81, 0',
    allocation: '10%',
    usage: 'Signature W monogram facets, focal "AI" accent in dark wordmarks, hairline rules, and executive highlights.',
    usageAr: 'أجنحة رمز W المميز، تمييز كلمة AI على الخلفيات الداكنة، الخطوط الدقيقة، والإبرازات التنفيذية.',
    contrastOnObsidian: '10.55 : 1 (AAA)',
    contrastOnWhite: '1.72 : 1 (Decor)',
    isCore: true,
    isLightSurface: true,
  },
  {
    id: 'deep-tech-blue',
    role: 'Technology Accent',
    roleAr: 'لون التقنية المميز',
    name: 'Deep Tech Blue',
    nameAr: 'الأزرق التقني العميق',
    hex: '#123D63',
    rgb: '18, 61, 99',
    cmyk: '94, 65, 29, 26',
    allocation: '15%',
    usage: 'Architectural structural planes, light-mode "AI" wordmark accent, geometric depth layers, and technical emphasis.',
    usageAr: 'المساحات المعمارية الهيكلية، تمييز كلمة AI على الخلفيات الفاتحة، والطبقات الهندسية العميقة.',
    contrastOnObsidian: '1.74 : 1 (Surface)',
    contrastOnWhite: '10.44 : 1 (AAA)',
    isCore: true,
    isLightSurface: false,
  },
  {
    id: 'white-support',
    role: 'Supporting Neutral',
    roleAr: 'اللون المساند المحايد',
    name: 'Crisp White',
    nameAr: 'الأبيض النقي الدافئ',
    hex: '#F5F7FA',
    rgb: '245, 247, 250',
    cmyk: '3, 2, 1, 0',
    allocation: '15%',
    usage: 'Primary text on Charcoal Black, clean light-background documents, print guidelines, and high-legibility interfaces.',
    usageAr: 'النص الأساسي على الأسود الفحمي، المستندات الفاتحة، المطبوعات الرسمية، والواجهات عالية الوضوح.',
    contrastOnObsidian: '18.13 : 1 (AAA)',
    contrastOnWhite: '1.00 : 1',
    isCore: true,
    isLightSurface: true,
  },
  {
    id: 'obsidian-surface',
    role: 'Derived Surface (Dark)',
    roleAr: 'سطح مشتق (داكن)',
    name: 'Elevated Slate',
    nameAr: 'سطح فحمي مرتفع',
    hex: '#0E1522',
    rgb: '14, 21, 34',
    cmyk: '84, 71, 49, 76',
    allocation: 'UI Step',
    usage: 'Subtle single-elevation container step above #080D16 (brightness delta <= 5%) for crisp hairline separation.',
    usageAr: 'درجة سطح مرتفعة بدقة فوق الخلفية الأساسية لفصل المحتوى دون ظلال مبالغ فيها.',
    contrastOnObsidian: '1.06 : 1',
    contrastOnWhite: '17.03 : 1 (AAA)',
    isCore: false,
    isLightSurface: false,
  },
  {
    id: 'mist-neutral',
    role: 'Derived Text (Muted)',
    roleAr: 'نص ثانوي محايد',
    name: 'Cool Mist',
    nameAr: 'رمادي ضبابي بارد',
    hex: '#A9B7C6',
    rgb: '169, 183, 198',
    cmyk: '34, 22, 16, 0',
    allocation: 'Meta',
    usage: 'Descriptors, captions, footnotes, and bilingual metadata strictly meeting WCAG AA legibility on #080D16.',
    usageAr: 'الأوصاف الفرعية، الهوامش، البيانات الوصفية، والنصوص الثانوية بتباين مريح ومعتمد.',
    contrastOnObsidian: '9.52 : 1 (AAA)',
    contrastOnWhite: '1.90 : 1 (Dark only)',
    isCore: false,
    isLightSurface: true,
  },
];

export const TYPOGRAPHY_SPECS: TypographySpec[] = [
  {
    id: 'latin-display',
    role: 'English Brand & Display',
    roleAr: 'الخط الإنجليزي للشعار والعناوين',
    family: 'Plus Jakarta Sans',
    fallback: 'Segoe UI, system-ui, sans-serif',
    weights: '600 SemiBold · 700 Bold · 800 ExtraBold',
    usage: 'Primary WADDAH AI wordmark, hero headlines, presentation covers, and Google Play feature banners.',
    usageAr: 'الشعار النصي الأساسي WADDAH AI، العناوين الرئيسية، أغلفة العروض، ولافتات متجر Google Play.',
    lineHeight: '1.12 – 1.24',
    letterSpacing: '-0.02em to +0.10em (wordmark)',
    letterSpacingAr: 'من -0.02em إلى +0.10em (للشعار النصي)',
    sampleEn: 'Building Intelligent Solutions That Make a Difference.',
    sampleAr: 'WADDAH AI — AI & DIGITAL INNOVATION',
    dir: 'ltr',
  },
  {
    id: 'arabic-primary',
    role: 'Arabic Display & Mobile UI',
    roleAr: 'الخط العربي الأساسي والواجهات',
    family: 'IBM Plex Sans Arabic',
    fallback: 'Tahoma, Arial, sans-serif',
    weights: '400 Regular · 500 Medium · 600 SemiBold · 700 Bold',
    usage: 'Official Arabic slogan, Android application UI, educational content, and bilingual marketing copy with crisp small-size legibility.',
    usageAr: 'الشعار اللفظي العربي الرسمي، واجهات تطبيقات أندرويد، المحتوى التعليمي، والنصوص ثنائية اللغة بوضوح تام على الشاشات الصغيرة.',
    lineHeight: '1.45 – 1.75',
    letterSpacing: '0em (never add tracking to Arabic)',
    letterSpacingAr: '0em (يُمنع إضافة تباعد للحروف العربية)',
    sampleEn: 'نصنع حلولاً ذكية تصنع الفرق.',
    sampleAr: 'المعلم العربي المحترف · استعد السيطرة · المدرس الذكي',
    dir: 'rtl',
  },
  {
    id: 'latin-body',
    role: 'English Body & Interface',
    roleAr: 'الخط الإنجليزي للنصوص والواجهات',
    family: 'Plus Jakarta Sans',
    fallback: 'system-ui, -apple-system, sans-serif',
    weights: '400 Regular · 500 Medium',
    usage: 'Long-form brand documentation, product descriptions, web paragraphs, and crisp cross-platform buttons.',
    usageAr: 'الوثائق الرسمية، أوصاف المنتجات، فقرات المواقع الإلكترونية، وعناصر التحكم عبر المنصات.',
    lineHeight: '1.55 – 1.70',
    letterSpacing: '0em (optical +0.01em on dark)',
    letterSpacingAr: '0em (+0.01em بصرياً على الخلفيات الداكنة)',
    sampleEn: 'Every product beneath the WADDAH AI parent brand maintains its distinct visual personality while displaying a unified institutional endorsement.',
    sampleAr: 'WADDAH AI Parent Brand System',
    dir: 'ltr',
  },
  {
    id: 'mono-spec',
    role: 'Technical Codes & Ratios',
    roleAr: 'خط الرموز التقنية والنسب',
    family: 'IBM Plex Mono',
    fallback: 'ui-monospace, SFMono-Regular, monospace',
    weights: '400 Regular · 500 Medium',
    usage: 'Reserved exclusively for HEX/RGB/CMYK values, pixel dimensions, clear-space ratios, and tabular data specifications.',
    usageAr: 'مخصص حصرياً لرموز الألوان HEX و RGB، المقاسات الهندسية، نسب الهوامش الآمنة، والجداول الرقمية.',
    lineHeight: '1.40',
    letterSpacing: '0.02em · tabular-nums',
    letterSpacingAr: '0.02em · أرقام متساوية العرض',
    sampleEn: '#080D16  ·  #E8B84A  ·  #123D63  ·  #F5F7FA  ·  1:1.618',
    sampleAr: 'SVG  ·  512×512  ·  1500×500  ·  1920×1080',
    dir: 'ltr',
  },
];

export const LOGO_ASSETS: LogoAssetItem[] = [
  {
    id: 'primary-dark',
    filename: 'waddah-ai-primary-horizontal-dark.svg',
    path: './brand-assets/waddah-ai-primary-horizontal-dark.svg',
    title: 'Primary Horizontal (Dark)',
    titleAr: 'الشعار الأفقي الأساسي (خلفيات داكنة)',
    category: 'primary',
    surface: 'dark',
    dimensions: '420 × 88',
    width: 420,
    height: 88,
    pngScale: 4,
    usage: 'Default corporate lockup for dark headers, presentations, video outros, and digital ads.',
    usageAr: 'النسخة الرسمية الافتراضية للرؤوس الداكنة والعروض التقديمية والإعلانات الرقمية.',
    transparentBg: true,
  },
  {
    id: 'primary-light',
    filename: 'waddah-ai-primary-horizontal-light.svg',
    path: './brand-assets/waddah-ai-primary-horizontal-light.svg',
    title: 'Primary Horizontal (Light)',
    titleAr: 'الشعار الأفقي الأساسي (خلفيات فاتحة)',
    category: 'primary',
    surface: 'light',
    dimensions: '420 × 88',
    width: 420,
    height: 88,
    pngScale: 4,
    usage: 'Official lockup for white documents, formal PDF letters, press releases, and print stationery.',
    usageAr: 'النسخة المعتمدة للمستندات البيضاء، المراسلات الرسمية، والملفات المطبوعة.',
    transparentBg: true,
  },
  {
    id: 'stacked-dark',
    filename: 'waddah-ai-secondary-stacked-dark.svg',
    path: './brand-assets/waddah-ai-secondary-stacked-dark.svg',
    title: 'Secondary Stacked (Dark)',
    titleAr: 'الشعار العمودي الثانوي (خلفيات داكنة)',
    category: 'secondary',
    surface: 'dark',
    dimensions: '320 × 200',
    width: 320,
    height: 200,
    pngScale: 4,
    usage: 'Centered vertical arrangement for splash screens, square banners, and exhibition displays.',
    usageAr: 'ترتيب مركزي عمودي لشاشات البداية واللافتات المربعة والمنصات التعريفية.',
    transparentBg: true,
  },
  {
    id: 'stacked-light',
    filename: 'waddah-ai-secondary-stacked-light.svg',
    path: './brand-assets/waddah-ai-secondary-stacked-light.svg',
    title: 'Secondary Stacked (Light)',
    titleAr: 'الشعار العمودي الثانوي (خلفيات فاتحة)',
    category: 'secondary',
    surface: 'light',
    dimensions: '320 × 200',
    width: 320,
    height: 200,
    pngScale: 4,
    usage: 'Centered vertical lockup for light editorial covers, certificates, and printed folders.',
    usageAr: 'نسخة عمودية متوازنة للأغلفة التحريرية الفاتحة والمطبوعات المؤسسية.',
    transparentBg: true,
  },
  {
    id: 'monogram-dark',
    filename: 'waddah-ai-monogram-dark.svg',
    path: './brand-assets/waddah-ai-monogram-dark.svg',
    title: 'Standalone W Monogram (Dark)',
    titleAr: 'رمز W المستقل (داكن)',
    category: 'monogram',
    surface: 'dark',
    dimensions: '256 × 256',
    width: 256,
    height: 256,
    pngScale: 4,
    usage: 'Compact parent-brand emblem for mobile endorsements, watermarks, and micro placements.',
    usageAr: 'الرمز المختصر للعلامة الأم في توقيعات التطبيقات والأحجام المصغّرة.',
    transparentBg: true,
  },
  {
    id: 'monogram-light',
    filename: 'waddah-ai-monogram-light.svg',
    path: './brand-assets/waddah-ai-monogram-light.svg',
    title: 'Standalone W Monogram (Light)',
    titleAr: 'رمز W المستقل (فاتح)',
    category: 'monogram',
    surface: 'light',
    dimensions: '256 × 256',
    width: 256,
    height: 256,
    pngScale: 4,
    usage: 'Standalone emblem tuned for white backgrounds, print stamps, and light endorsement bars.',
    usageAr: 'الرمز المستقل الموزون للخلفيات البيضاء والأختام وأشرطة الاعتماد الفاتحة.',
    transparentBg: true,
  },
  {
    id: 'mono-dark',
    filename: 'waddah-ai-monochrome-dark.svg',
    path: './brand-assets/waddah-ai-monochrome-dark.svg',
    title: 'Monochrome Dark',
    titleAr: 'نسخة أحادية اللون (داكنة)',
    category: 'monochrome',
    surface: 'light',
    dimensions: '420 × 88',
    width: 420,
    height: 88,
    pngScale: 4,
    usage: 'Single-ink Charcoal Black lockup with true transparent fold slits for laser engraving or fax/B&W print.',
    usageAr: 'شعار بلون واحد أسود فحمي بفواصل شفافة حقيقية للطباعة الأحادية والنقش.',
    transparentBg: true,
  },
  {
    id: 'mono-light',
    filename: 'waddah-ai-monochrome-light.svg',
    path: './brand-assets/waddah-ai-monochrome-light.svg',
    title: 'Monochrome Light',
    titleAr: 'نسخة أحادية اللون (فاتحة)',
    category: 'monochrome',
    surface: 'dark',
    dimensions: '420 × 88',
    width: 420,
    height: 88,
    pngScale: 4,
    usage: 'Single-ink Crisp White lockup for photography overlays, dark apparel, and foil stamping.',
    usageAr: 'شعار بلون واحد أبيض نقي لوضعه فوق الصور الفوتوغرافية أو المطبوعات الداكنة.',
    transparentBg: true,
  },
  {
    id: 'avatar-square',
    filename: 'waddah-ai-avatar-square.svg',
    path: './brand-assets/waddah-ai-avatar-square.svg',
    title: 'Square Brand Avatar',
    titleAr: 'الأيقونة المربعة للعلامة',
    category: 'identity',
    surface: 'dark',
    dimensions: '512 × 512',
    width: 512,
    height: 512,
    pngScale: 2,
    usage: 'Google Play developer icon, GitHub org avatar, and compact square profile containers.',
    usageAr: 'أيقونة المطور في Google Play، وصور الحسابات المربعة الرسمية.',
    transparentBg: false,
  },
  {
    id: 'favicon',
    filename: 'waddah-ai-favicon.svg',
    path: './brand-assets/waddah-ai-favicon.svg',
    title: 'Website Favicon',
    titleAr: 'أيقونة الموقع (Favicon)',
    category: 'identity',
    surface: 'dark',
    dimensions: '64 × 64',
    width: 64,
    height: 64,
    pngScale: 4,
    usage: 'Optically balanced browser tab mark; active right now as ./favicon.svg in this brand system.',
    usageAr: 'أيقونة تبويب المتصفح الموزونة بصرياً ومفعّلة حالياً داخل هذا النظام.',
    transparentBg: false,
  },
  {
    id: 'social-profile',
    filename: 'waddah-ai-social-profile.svg',
    path: './brand-assets/waddah-ai-social-profile.svg',
    title: 'Social Media Profile Image',
    titleAr: 'صورة الملف الشخصي لمنصات التواصل',
    category: 'identity',
    surface: 'dark',
    dimensions: '1024 × 1024',
    width: 1024,
    height: 1024,
    pngScale: 1,
    usage: 'High-resolution circular-safe avatar engineered for LinkedIn, X, Instagram, and YouTube.',
    usageAr: 'صورة عالية الدقة متوافقة مع القص الدائري في LinkedIn و X و Instagram و YouTube.',
    transparentBg: false,
  },
  {
    id: 'social-cover',
    filename: 'waddah-ai-social-cover.svg',
    path: './brand-assets/waddah-ai-social-cover.svg',
    title: 'Social Media Cover Banner',
    titleAr: 'غلاف منصات التواصل الاجتماعي',
    category: 'identity',
    surface: 'dark',
    dimensions: '1500 × 500',
    width: 1500,
    height: 500,
    pngScale: 1,
    usage: '3:1 panoramic cover with bilingual slogans and safe framing across desktop and mobile crops.',
    usageAr: 'غلاف عريض بنسبة 3:1 يتضمن الشعار الثنائي اللغة مع هوامش أمان للحاسوب والهاتف.',
    transparentBg: false,
  },
  {
    id: 'presentation-cover',
    filename: 'waddah-ai-presentation-cover.svg',
    path: './brand-assets/waddah-ai-presentation-cover.svg',
    title: 'Brand Presentation Cover',
    titleAr: 'غلاف العروض التقديمية الرسمية',
    category: 'identity',
    surface: 'dark',
    dimensions: '1920 × 1080',
    width: 1920,
    height: 1080,
    pngScale: 1,
    usage: '16:9 executive deck cover slide carrying brand mark, descriptor, bilingual slogan, and founder credit.',
    usageAr: 'شريحة غلاف رسمية بنسبة 16:9 تشمل الشعار والوصف والشعار اللفظي الثنائي واسم المؤسس.',
    transparentBg: false,
  },
];

export const INITIAL_PRODUCTS: ProductIdentity[] = [
  {
    id: 'arabic-teacher-pro',
    number: '01',
    nameAr: 'المعلم العربي المحترف',
    nameEn: 'Arabic Teacher Pro',
    domain: 'Educational Technology',
    domainAr: 'تكنولوجيا التعليم',
    personality: 'Academic, structured, trustworthy, and grounded in Arabic pedagogical excellence.',
    personalityAr: 'أكاديمي، منهجي، موثوق، ومرتكز على جودة التعليم العربي الحديث.',
    accentHex: '#2F6F5E',
    surfaceHex: '#10201C',
    textHex: '#F2F7F5',
    placementRule: 'Footer endorsement on Settings/About screen + Splash bottom line + Google Play short summary.',
    placementRuleAr: 'سطر اعتماد أسفل شاشة البداية وصفحة حول التطبيق، وفي وصف متجر Google Play.',
    endorsementNote: 'Independent educational identity — parent colors never overwrite product palette.',
    endorsementNoteAr: 'هوية تعليمية مستقلة تماماً — ألوان العلامة الأم لا تلغي هوية التطبيق.',
    monogramLetters: 'م ع',
  },
  {
    id: 'nour-kids-ai',
    number: '02',
    nameAr: 'NOUR KIDS AI',
    nameEn: 'NOUR KIDS AI',
    domain: 'Children & Early Learning',
    domainAr: 'تعليم الأطفال المبكر',
    personality: 'Warm, safe, imaginative, friendly, and parent-trusted without visual overwhelm.',
    personalityAr: 'دافئ، آمن، مُلهم، ودود، وموثوق من قِبل أولياء الأمور دون ضجيج بصري.',
    accentHex: '#D97B3F',
    surfaceHex: '#241812',
    textHex: '#FFF8F3',
    placementRule: 'Displayed exclusively in Parent Gate, Privacy Info, Splash footer, and Store Listing metadata.',
    placementRuleAr: 'يظهر في منطقة أولياء الأمور ومعلومات الخصوصية وأسفل شاشة البداية وبيانات المتجر فقط.',
    endorsementNote: 'Keeps child-friendly warmth inside the app; corporate trust appears for parents.',
    endorsementNoteAr: 'يحافظ التطبيق على دفئه المناسب للأطفال، ويظهر اعتماد العلامة الأم لتعزيز ثقة الأهل.',
    monogramLetters: 'NK',
  },
  {
    id: 'al-muallim-ai',
    number: '03',
    nameAr: 'المدرس الذكي',
    nameEn: 'AL-MUALLIM AI',
    domain: 'Intelligent Tutoring',
    domainAr: 'التوجيه الدراسي الذكي',
    personality: 'Focused, responsive, encouraging, and clear for everyday student study sessions.',
    personalityAr: 'مركّز، متجاوب، محفّز، وواضح للاستخدام اليومي في جلسات المذاكرة.',
    accentHex: '#2D6BA3',
    surfaceHex: '#0F1C2A',
    textHex: '#F3F7FB',
    placementRule: 'Subtle bottom endorsement on onboarding, splash screen, and official web product card.',
    placementRuleAr: 'توقيع اعتماد هادئ أسفل شاشات الترحيب والبداية وبطاقة المنتج الرسمية.',
    endorsementNote: 'Closest visual cousin to parent Deep Tech Blue while preserving its own distinct mark.',
    endorsementNoteAr: 'يتقاطع بهدوء مع الأزرق التقني للعلامة الأم مع احتفاظه برمزه وهويته المستقلة.',
    monogramLetters: 'AM',
  },
  {
    id: 'regain-control',
    number: '04',
    nameAr: 'استعد السيطرة',
    nameEn: 'Regain Control',
    domain: 'Productivity & Digital Wellbeing',
    domainAr: 'الإنتاجية والرفاه الرقمي',
    personality: 'Calm, resolute, disciplined, and minimal — designed to cut distraction.',
    personalityAr: 'هادئ، حازم، منضبط، وموجز — مصمم لإزالة التشتيت واستعادة التركيز.',
    accentHex: '#8E6FA8',
    surfaceHex: '#181421',
    textHex: '#F6F4FA',
    placementRule: 'Quiet horizontal endorsement line in About dialog, splash screen, and store developer footer.',
    placementRuleAr: 'سطر اعتماد أفقي هادئ في نافذة حول التطبيق وشاشة البداية وتذييل المتجر.',
    endorsementNote: 'Preserves calm wellbeing tone; endorsement signals dependable engineering.',
    endorsementNoteAr: 'يحافظ على طابع الهدوء والتركيز مع توقيع يعكس موثوقية الهندسة البرمجية.',
    monogramLetters: 'س',
  },
  {
    id: 'athar-ai',
    number: '05',
    nameAr: 'منصة أثر طيب – ATHAR AI',
    nameEn: 'ATHAR AI',
    domain: 'Ongoing Charity & Adhkar',
    domainAr: 'الصدقة الجارية والأذكار',
    personality: 'Serene, dignified, distraction-free, and focused on daily remembrance and lasting charity.',
    personalityAr: 'هادئ، وقور، خالٍ من الإعلانات والتشتيت، ومكرّس للأذكار اليومية والصدقة الجارية.',
    accentHex: '#3B7F6E',
    surfaceHex: '#0F1F1B',
    textHex: '#F3F8F6',
    placementRule: 'Subtle bottom endorsement on About screen, splash footer, and shareable charity cards.',
    placementRuleAr: 'توقيع اعتماد هادئ في صفحة حول المنصة وأسفل شاشة البداية وتذييل بطاقات الأثر الطيب.',
    endorsementNote: 'Independent spiritual identity — calm emerald tone stays autonomous under parent trust.',
    endorsementNoteAr: 'هوية روحانية مستقلة تماماً — يحتفظ اللون الزمردي الهادئ باستقلاله تحت ثقة العلامة الأم.',
    monogramLetters: 'أثر',
  },
];

export const BRAND_GUIDELINES: GuidelineRule[] = [
  {
    id: 'logo-rules',
    code: '01',
    title: 'Logo Usage & Clear Space',
    titleAr: 'قواعد استخدام الشعار والمساحة الآمنة',
    summary: 'Maintain proportional integrity and a strict protective buffer around every WADDAH AI lockup so the mark commands authority on every surface.',
    summaryAr: 'يجب الحفاظ على التناسب الهندسي ومساحة أمان محيطة بكل نسخة من الشعار لضمان وضوحه وهيبته على جميع الأسطح.',
    specs: [
      { label: 'Clear Space (X)', labelAr: 'المساحة الآمنة (X)', value: '1× height of W monogram inner notch on all 4 sides', valueAr: 'ما يعادل ارتفاع القمة الداخلية (التجويف الداخلي) لرمز W من جميع الجهات الأربع' },
      { label: 'Min Width (Digital)', labelAr: 'أدنى عرض (رقمي)', value: '140px horizontal · 24px standalone monogram · 16px favicon', valueAr: '140px للأفقي · 24px للرمز المستقل · 16px لـ Favicon' },
      { label: 'Min Width (Print)', labelAr: 'أدنى عرض (مطبوع)', value: '35mm horizontal · 8mm standalone monogram', valueAr: '35 مم للأفقي · 8 مم للرمز المستقل' },
      { label: 'Alignment', labelAr: 'المحاذاة', value: 'Optical center on covers; left/right anchor per reading direction', valueAr: 'توسيط بصري على الأغلفة؛ محاذاة وفق اتجاه اللغة' },
    ],
  },
  {
    id: 'endorsement-rules',
    code: '02',
    title: 'Product Endorsement Rules',
    titleAr: 'قواعد اعتماد المنتجات التابعة',
    summary: 'WADDAH AI acts as an endorsed parent architecture. Independent products never surrender their unique name, colors, or icon identity.',
    summaryAr: 'تعمل WADDAH AI كعلامة أم داعمة. لا تفقد المنتجات المستقلة اسمها أو ألوانها أو شخصيتها البصرية الخاصة أبداً.',
    specs: [
      { label: 'Official Copy (EN)', labelAr: 'النص الرسمي (EN)', value: 'A WADDAH AI Product', valueAr: 'A WADDAH AI Product' },
      { label: 'Official Copy (AR)', labelAr: 'النص الرسمي (AR)', value: 'أحد منتجات WADDAH AI', valueAr: 'أحد منتجات WADDAH AI' },
      { label: 'Relative Scale', labelAr: 'النسبة الحجمية', value: 'Endorsement text ≤ 45% of product title cap height', valueAr: 'حجم عبارة الاعتماد لا يتجاوز 45% من ارتفاع اسم المنتج' },
      { label: 'Mandatory Zones', labelAr: 'مواقع الظهور الإلزامية', value: 'Splash footer · About screen · Google Play developer listing', valueAr: 'أسفل شاشة البداية · صفحة حول التطبيق · صفحة المطور في Google Play' },
    ],
  },
  {
    id: 'social-rules',
    code: '03',
    title: 'Social Media Branding',
    titleAr: 'قواعد الهوية على منصات التواصل',
    summary: 'Uniform profile recognition and uncluttered dark editorial framing keep WADDAH AI immediately recognizable across Arabic and global feeds.',
    summaryAr: 'توحيد صورة الحساب والأسلوب الداكن المتزن يضمن التعرف الفوري على العلامة عبر المنصات العربية والعالمية.',
    specs: [
      { label: 'Profile Avatar', labelAr: 'صورة الحساب', value: '1024×1024px SVG/PNG centered W monogram on #080D16 (circle safe)', valueAr: '1024×1024px رمز W في المنتصف على #080D16 (آمن للقص الدائري)' },
      { label: 'Cover Banner', labelAr: 'صورة الغلاف', value: '1500×500px (3:1) horizontal lockup + bilingual slogan', valueAr: '1500×500px بنسبة 3:1 مع الشعار الأفقي والشعار اللفظي الثنائي' },
      { label: 'Visual Tone', labelAr: 'النبرة البصرية', value: 'High contrast, generous margins, no clickbait neon gradients', valueAr: 'تباين عالٍ، هوامش واسعة، وخلو تام من التدرجات الصاخبة' },
      { label: 'Post Attribution', labelAr: 'توقيع المنشورات', value: 'Place standalone W monogram subtly in bottom corner (8% margin)', valueAr: 'وضع رمز W المستقل بهدوء في الزاوية السفلية بهامش 8%' },
    ],
  },
  {
    id: 'web-mobile-rules',
    code: '04',
    title: 'Website & Google Play Standards',
    titleAr: 'معايير المواقع ومتجر Google Play',
    summary: 'Prepared for responsive websites, Android packages, and future international expansion without sacrificing Arabic or Latin readability.',
    summaryAr: 'مهيأة للمواقع المتجاوبة وتطبيقات أندرويد والتوسع الدولي المستقبلي دون الإخلال بوضوح القراءة بالعربية أو الإنجليزية.',
    specs: [
      { label: 'RTL / LTR Parity', labelAr: 'تكافؤ العربية والإنجليزية', value: 'Never flip the geometric W monogram or WADDAH AI Latin wordmark in RTL', valueAr: 'لا يُعكس رمز W الهندسي أو الشعار النصي اللاتيني في وضع RTL إطلاقاً' },
      { label: 'Developer Name', labelAr: 'اسم المطور الرسمي', value: 'WADDAH AI (consistent across Play Console & web footer)', valueAr: 'WADDAH AI بشكل موحّد في متجر Google Play وتذييل الموقع' },
      { label: 'App Icon Safe Zone', labelAr: 'منطقة أمان الأيقونات', value: 'Keep primary glyph within inner 66% circle (Android Adaptive Icon)', valueAr: 'حصر الرمز الأساسي داخل دائرة 66% المركزية لأيقونات أندرويد' },
      { label: 'Contrast Minimum', labelAr: 'الحد الأدنى للتباين', value: 'WCAG AA 4.5:1 body text · 3:1 large headings & UI components', valueAr: 'معيار WCAG AA بنسبة 4.5:1 للنصوص و3:1 للعناوين الكبرى' },
    ],
  },
];

export const ASSET_CHECKLIST: ChecklistAsset[] = [
  {
    id: 'chk-primary-svg',
    assetName: 'Primary Horizontal Logo (Dark & Light SVG)',
    assetNameAr: 'الشعار الأفقي الأساسي (داكن وفاتح SVG)',
    format: 'SVG',
    fileOnDisk: './brand-assets/waddah-ai-primary-horizontal-dark.svg',
    status: 'created',
    notes: 'Both dark and light vector master files exist in /public/brand-assets/.',
    notesAr: 'ملفا المصدر المتجهان (الداكن والفاتح) متاحان فعلياً في /public/brand-assets/.',
  },
  {
    id: 'chk-stacked-svg',
    assetName: 'Secondary Stacked Logo (Dark & Light SVG)',
    assetNameAr: 'الشعار العمودي الثانوي (داكن وفاتح SVG)',
    format: 'SVG',
    fileOnDisk: './brand-assets/waddah-ai-secondary-stacked-dark.svg',
    status: 'created',
    notes: 'Centered dark and light stacked lockups exist as real vector SVGs.',
    notesAr: 'النسختان العموديتان (داكن وفاتح) محفوظتان كملفات SVG فعلية.',
  },
  {
    id: 'chk-monogram-svg',
    assetName: 'Standalone W Monogram & Monochrome Variants',
    assetNameAr: 'رمز W المستقل والنسخ أحادية اللون',
    format: 'SVG',
    fileOnDisk: './brand-assets/waddah-ai-monogram-dark.svg',
    status: 'created',
    notes: 'Dark, light, monochrome dark, and monochrome light SVGs with transparent mask slits exist on disk.',
    notesAr: 'النسخ الداكنة والفاتحة والأحادية بفواصل شفافة حقيقية موجودة فعلياً.',
  },
  {
    id: 'chk-avatar-favicon',
    assetName: 'Square Brand Avatar & Website Favicon',
    assetNameAr: 'الأيقونة المربعة وأيقونة الموقع Favicon',
    format: 'SVG',
    fileOnDisk: './favicon.svg',
    status: 'created',
    notes: '512×512 square avatar and active ./favicon.svg (64×64 optical) are created and wired in index.html.',
    notesAr: 'أيقونة 512×512 وأيقونة ./favicon.svg الفعالة مربوطتان فعلياً داخل index.html.',
  },
  {
    id: 'chk-social-pres',
    assetName: 'Social Profile, Social Cover & Presentation Cover',
    assetNameAr: 'صورة الحساب والغلاف وغلاف العروض التقديمية',
    format: 'SVG',
    fileOnDisk: './brand-assets/waddah-ai-presentation-cover.svg',
    status: 'created',
    notes: '1024×1024 profile, 1500×500 social banner, and 1920×1080 presentation cover exist in /public/brand-assets/.',
    notesAr: 'ملفات 1024×1024 و1500×500 و1920×1080 موجودة فعلياً كملفات SVG متجهة.',
  },
  {
    id: 'chk-transparent-png',
    assetName: 'Transparent PNG Exports (All Logo Variants)',
    assetNameAr: 'ملفات PNG شفافة (لكل نسخ الشعار)',
    format: 'PNG (On-demand)',
    fileOnDisk: null,
    status: 'on_demand',
    notes: '10 pre-generated PNG icon/avatar assets are stored in /public/brand-assets/png/. For full logo lockups, use the live PNG Exporter in the Asset Vault to rasterize crisp high-DPI transparent PNGs directly from the SVG sources.',
    notesAr: 'يتوفر 10 ملفات PNG مسبقة التوليد للأيقونات وصور الحسابات داخل /public/brand-assets/png/. وللشعارات الكاملة استخدم زر تصدير PNG في قسم الأصول لتوليد ملفات شفافة عالية الدقة من مصدر SVG.',
  },
  {
    id: 'chk-editorial-backdrops',
    assetName: 'Architectural Editorial Backdrop Visuals',
    assetNameAr: 'خلفيات معمارية تحريرية للعروض والأغلفة',
    format: 'JPG (16:9)',
    fileOnDisk: null,
    status: 'created',
    notes: 'Two custom matte charcoal, deep blue, and brushed gold architectural backdrops stored in src/assets/images/ (distinct from standalone /public/brand-assets/ files) and embedded in the cover previews.',
    notesAr: 'تم حفظ خلفيتين معماريتين مخصصتين داخل src/assets/images/ (منفصلتين عن أصول /public/brand-assets/ المستقلة) ودمجهما في معاينات الأغلفة.',
  },
];
