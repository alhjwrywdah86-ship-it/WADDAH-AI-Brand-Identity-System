import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  Maximize2,
  X,
  ZoomIn,
} from 'lucide-react';
import { Language } from '../data/brandData';

type ReviewBgMode =
  | 'obsidian'
  | 'white'
  | 'blue'
  | 'slate'
  | 'checker-dark'
  | 'checker-light';

type ScaleMode = 'full' | 'sm' | 'xs' | 'favicon';

interface ReviewAsset {
  id: string;
  titleAr: string;
  titleEn: string;
  path: string;
  dimensions: string;
  format: 'SVG' | 'PNG';
  defaultBg: ReviewBgMode;
  aspectNoteAr?: string;
  aspectNoteEn?: string;
}

const CORE_LOGOS: ReviewAsset[] = [
  {
    id: 'primary-dark',
    titleAr: 'الشعار الأفقي الأساسي (داكن)',
    titleEn: 'Primary Horizontal (Dark)',
    path: './brand-assets/waddah-ai-primary-horizontal-dark.svg',
    dimensions: '420 × 88',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
  {
    id: 'primary-light',
    titleAr: 'الشعار الأفقي الأساسي (فاتح)',
    titleEn: 'Primary Horizontal (Light)',
    path: './brand-assets/waddah-ai-primary-horizontal-light.svg',
    dimensions: '420 × 88',
    format: 'SVG',
    defaultBg: 'white',
  },
  {
    id: 'stacked-dark',
    titleAr: 'الشعار الرأسي الثانوي (داكن)',
    titleEn: 'Secondary Stacked (Dark)',
    path: './brand-assets/waddah-ai-secondary-stacked-dark.svg',
    dimensions: '320 × 200',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
  {
    id: 'stacked-light',
    titleAr: 'الشعار الرأسي الثانوي (فاتح)',
    titleEn: 'Secondary Stacked (Light)',
    path: './brand-assets/waddah-ai-secondary-stacked-light.svg',
    dimensions: '320 × 200',
    format: 'SVG',
    defaultBg: 'white',
  },
  {
    id: 'monogram-dark',
    titleAr: 'الرمز المنفرد W (داكن SVG)',
    titleEn: 'Standalone W Monogram (Dark SVG)',
    path: './brand-assets/waddah-ai-monogram-dark.svg',
    dimensions: '256 × 256',
    format: 'SVG',
    defaultBg: 'checker-dark',
  },
  {
    id: 'monogram-light',
    titleAr: 'الرمز المنفرد W (فاتح SVG)',
    titleEn: 'Standalone W Monogram (Light SVG)',
    path: './brand-assets/waddah-ai-monogram-light.svg',
    dimensions: '256 × 256',
    format: 'SVG',
    defaultBg: 'checker-light',
  },
  {
    id: 'mono-light',
    titleAr: 'نسخة أحادية اللون (فاتحة)',
    titleEn: 'Monochrome Light (Single-Ink)',
    path: './brand-assets/waddah-ai-monochrome-light.svg',
    dimensions: '420 × 88',
    format: 'SVG',
    defaultBg: 'checker-dark',
  },
  {
    id: 'mono-dark',
    titleAr: 'نسخة أحادية اللون (داكنة)',
    titleEn: 'Monochrome Dark (Single-Ink)',
    path: './brand-assets/waddah-ai-monochrome-dark.svg',
    dimensions: '420 × 88',
    format: 'SVG',
    defaultBg: 'checker-light',
  },
  {
    id: 'png-monogram-dark-1024',
    titleAr: 'الرمز W شفاف داكن (PNG 1024px)',
    titleEn: 'Transparent W Dark (PNG 1024px)',
    path: './brand-assets/png/waddah-ai-monogram-dark-1024.png',
    dimensions: '1024 × 1024',
    format: 'PNG',
    defaultBg: 'checker-dark',
  },
  {
    id: 'png-monogram-light-512',
    titleAr: 'الرمز W شفاف فاتح (PNG 512px)',
    titleEn: 'Transparent W Light (PNG 512px)',
    path: './brand-assets/png/waddah-ai-monogram-light-512.png',
    dimensions: '512 × 512',
    format: 'PNG',
    defaultBg: 'checker-light',
  },
  {
    id: 'png-mono-light-512',
    titleAr: 'الرمز W أحادي فاتح بفواصل شفافة (PNG)',
    titleEn: 'Monochrome Light Cutout (PNG)',
    path: './brand-assets/png/waddah-ai-monogram-mono-light-512.png',
    dimensions: '512 × 512',
    format: 'PNG',
    defaultBg: 'blue',
  },
  {
    id: 'png-mono-dark-512',
    titleAr: 'الرمز W أحادي داكن بفواصل شفافة (PNG)',
    titleEn: 'Monochrome Dark Cutout (PNG)',
    path: './brand-assets/png/waddah-ai-monogram-mono-dark-512.png',
    dimensions: '512 × 512',
    format: 'PNG',
    defaultBg: 'white',
  },
];

const PROFILE_ASSETS: ReviewAsset[] = [
  {
    id: 'profile-official-svg',
    titleAr: 'صورة الملف الشخصي الرسمية (SVG)',
    titleEn: 'Official Social Profile (SVG)',
    path: './brand-assets/marketing/waddah-ai-social-profile-official.svg',
    dimensions: '1080 × 1080',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
  {
    id: 'profile-official-png',
    titleAr: 'صورة الملف الشخصي الرسمية (PNG جاهز)',
    titleEn: 'Official Social Profile (Ready PNG)',
    path: './brand-assets/png/waddah-ai-social-profile-1080.png',
    dimensions: '1080 × 1080',
    format: 'PNG',
    defaultBg: 'obsidian',
  },
  {
    id: 'avatar-square-svg',
    titleAr: 'أيقونة المطور المربعة (SVG)',
    titleEn: 'Square Brand Avatar (SVG)',
    path: './brand-assets/waddah-ai-avatar-square.svg',
    dimensions: '512 × 512',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
  {
    id: 'icon-512-png',
    titleAr: 'أيقونة Google Play دائرية الحواف (PNG)',
    titleEn: 'Rounded App Icon (PNG 512px)',
    path: './brand-assets/png/waddah-ai-icon-512.png',
    dimensions: '512 × 512',
    format: 'PNG',
    defaultBg: 'checker-dark',
  },
];

const COVER_ASSETS: ReviewAsset[] = [
  {
    id: 'official-cover-universal',
    titleAr: 'الغلاف الرسمي المرن (منطقة أمان شاملة)',
    titleEn: 'Universal Official Cover Banner',
    path: './brand-assets/marketing/waddah-ai-official-cover-banner.svg',
    dimensions: '1920 × 1080',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
  {
    id: 'official-cover-ar',
    titleAr: 'غلاف منصات التواصل (نسخة عربية)',
    titleEn: 'Social Media Cover Banner (Arabic)',
    path: './brand-assets/marketing/waddah-ai-official-cover-social-ar.svg',
    dimensions: '1500 × 500',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
  {
    id: 'core-cover-social',
    titleAr: 'غلاف منصات التواصل الأساسي (المرحلة 01)',
    titleEn: 'Core Social Media Cover (Phase 01)',
    path: './brand-assets/waddah-ai-social-cover.svg',
    dimensions: '1500 × 500',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
];

const BRAND_INTRO_CARDS: ReviewAsset[] = [
  {
    id: 'intro-ar',
    titleAr: 'بطاقة تعريف العلامة التجارية (عربي)',
    titleEn: 'Brand Introduction Card (Arabic)',
    path: './brand-assets/marketing/waddah-ai-brand-intro-card-ar.svg',
    dimensions: '1200 × 1500',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
  {
    id: 'intro-en',
    titleAr: 'بطاقة تعريف العلامة التجارية (إنجليزي)',
    titleEn: 'Brand Introduction Card (English)',
    path: './brand-assets/marketing/waddah-ai-brand-intro-card-en.svg',
    dimensions: '1200 × 1500',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
];

const FOUNDER_CARDS: ReviewAsset[] = [
  {
    id: 'founder-ar',
    titleAr: 'بطاقة المؤسس والرئيس التنفيذي (عربي)',
    titleEn: 'Founder & CEO Executive Card (Arabic)',
    path: './brand-assets/marketing/waddah-ai-founder-card-ar.svg',
    dimensions: '1200 × 675',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
  {
    id: 'founder-en',
    titleAr: 'بطاقة المؤسس والرئيس التنفيذي (إنجليزي)',
    titleEn: 'Founder & CEO Executive Card (English)',
    path: './brand-assets/marketing/waddah-ai-founder-card-en.svg',
    dimensions: '1200 × 675',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
];

const SHOWCASE_TEMPLATE: ReviewAsset = {
  id: 'showcase-template',
  titleAr: 'قالب عرض التطبيقات والمنتجات (4:5)',
  titleEn: 'Product Showcase Template (4:5)',
  path: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
  dimensions: '1080 × 1350',
  format: 'SVG',
  defaultBg: 'obsidian',
};

const LAUNCH_TEMPLATES: ReviewAsset[] = [
  {
    id: 'launch-ar',
    titleAr: 'قالب إطلاق منتج جديد (عربي)',
    titleEn: 'New Product Launch Template (Arabic)',
    path: './brand-assets/marketing/waddah-ai-product-launch-template-ar.svg',
    dimensions: '1080 × 1080',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
  {
    id: 'launch-en',
    titleAr: 'قالب إطلاق منتج جديد (إنجليزي)',
    titleEn: 'New Product Launch Template (English)',
    path: './brand-assets/marketing/waddah-ai-product-launch-template-en.svg',
    dimensions: '1080 × 1080',
    format: 'SVG',
    defaultBg: 'obsidian',
  },
];

const QA_CRITERIA = [
  {
    id: 'logo-integrity',
    ar: 'سلامة الشعار الأصلي وتناسق نسبه الهندسية (W Monogram)',
    en: 'Original W monogram geometry and proportions intact',
  },
  {
    id: 'color-consistency',
    ar: 'تناسق الألوان الرسمية (#080D16 · #E8B84A · #123D63 · #F5F7FA)',
    en: 'Official color palette consistency across all assets',
  },
  {
    id: 'font-quality',
    ar: 'جودة الخطوط وتطابق الأوزان (IBM Plex Sans Arabic · Plus Jakarta Sans · IBM Plex Mono)',
    en: 'Typography quality and weight hierarchy',
  },
  {
    id: 'arabic-text',
    ar: 'سلامة النصوص العربية واتصال الحروف وعلامات الترقيم (RTL)',
    en: 'Arabic text shaping, ligatures, and RTL punctuation integrity',
  },
  {
    id: 'small-scale',
    ar: 'وضوح النصوص والرمز عند تصغير التصميم (هاتف وأيقونة 32px / 16px)',
    en: 'Clarity and legibility when scaled down (mobile, 32px, 16px)',
  },
  {
    id: 'no-clipping',
    ar: 'عدم وجود عناصر مقطوعة أو خارج هوامش الأمان',
    en: 'No clipped edges or elements outside safe crop zones',
  },
];

function getBgClass(mode: ReviewBgMode): string {
  switch (mode) {
    case 'white':
      return 'bg-[#F5F7FA]';
    case 'blue':
      return 'bg-[#123D63]';
    case 'slate':
      return 'bg-[#5A6778]';
    case 'checker-dark':
      return 'preview-checker-dark';
    case 'checker-light':
      return 'preview-checker-light';
    case 'obsidian':
    default:
      return 'bg-[#080D16]';
  }
}

export function VisualQualityReviewPage({
  lang,
  onBack,
}: {
  lang: Language;
  onBack: () => void;
}) {
  const isAr = lang === 'ar';
  const [globalBg, setGlobalBg] = useState<'default' | ReviewBgMode>('default');
  const [logoScale, setLogoScale] = useState<ScaleMode>('full');
  const [showSafeOverlay, setShowSafeOverlay] = useState(true);
  const [lightboxAsset, setLightboxAsset] = useState<ReviewAsset | null>(null);
  const [lightboxBg, setLightboxBg] = useState<ReviewBgMode>('obsidian');
  const [lightboxZoom, setLightboxZoom] = useState<1 | 1.5 | 2>(1);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxAsset) {
        setLightboxAsset(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxAsset]);

  const openLightbox = (asset: ReviewAsset) => {
    setLightboxAsset(asset);
    setLightboxBg(globalBg === 'default' ? asset.defaultBg : globalBg);
    setLightboxZoom(1);
  };

  const resolveBg = (asset: ReviewAsset): ReviewBgMode =>
    globalBg === 'default' ? asset.defaultBg : globalBg;

  const getLogoImgClass = () => {
    switch (logoScale) {
      case 'sm':
        return 'max-h-16 max-w-[180px] object-contain';
      case 'xs':
        return 'max-h-8 max-w-[120px] object-contain';
      case 'favicon':
        return 'max-h-4 max-w-16 object-contain';
      case 'full':
      default:
        return 'max-h-36 max-w-full object-contain';
    }
  };

  const bgOptions: Array<{ id: 'default' | ReviewBgMode; ar: string; en: string }> = [
    { id: 'default', ar: 'افتراضي لكل أصل', en: 'Per-Asset Default' },
    { id: 'obsidian', ar: '#080D16 داكن', en: '#080D16 Dark' },
    { id: 'white', ar: '#F5F7FA فاتح', en: '#F5F7FA Light' },
    { id: 'blue', ar: '#123D63 أزرق', en: '#123D63 Blue' },
    { id: 'slate', ar: 'رمادي متوسط', en: 'Mid Slate' },
    { id: 'checker-dark', ar: 'شفافية (داكن)', en: 'Checker Dark' },
    { id: 'checker-light', ar: 'شفافية (فاتح)', en: 'Checker Light' },
  ];

  const completedChecks = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#080D16] text-[#F5F7FA] pb-24">
      {/* Review Page Header Strip */}
      <section className="border-b border-[#F5F7FA]/10 bg-[#0A101B] py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-[#F5F7FA]/10">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[#F5F7FA]/15 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors cursor-pointer"
            >
              {isAr ? (
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{isAr ? 'العودة إلى دليل الهوية' : 'Back to Brand Manual'}</span>
            </button>

            <span className="text-xs text-[#A9B7C6]">
              {isAr
                ? 'وضع القراءة والفحص فقط — لم يتم تعديل أو حذف أي أصل'
                : 'Read-only inspection mode — zero assets altered or deleted'}
            </span>
          </div>

          <p dir="ltr" className={`text-xs font-mono text-[#E8B84A] tracking-[0.2em] ${isAr ? 'text-right' : 'text-left'}`}>
            WADDAH AI – VISUAL QUALITY REVIEW
          </p>
          <h1 className="mt-3 text-2xl sm:text-4xl font-semibold text-[#F5F7FA] text-balance leading-snug">
            {isAr
              ? 'صفحة المراجعة البصرية النهائية لحزمة الهوية الرسمية'
              : 'Final Visual Quality Review Board'}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#A9B7C6] max-w-3xl leading-relaxed">
            {isAr
              ? 'تعرض هذه الصفحة جميع الأصول الأصلية دون تعديل بحجم واضح للمراجعة التفصيلية، مع أدوات فحص الخلفيات والشفافية ومقاسات التصغير ومناطق القص. انقر على أي تصميم لفتحه بحجم أكبر مع التكبير.'
              : 'Displays every existing brand asset untouched at inspectable scale with background/transparency testing, small-size legibility toggles, and crop safe-zone guides. Click any asset to inspect it full-screen with zoom.'}
          </p>

          {/* Jump Links */}
          <div className="mt-6 flex flex-wrap gap-2 text-xs">
            {[
              { id: 'qa-logos', ar: '1. الشعارات (12)', en: '1. Logos (12)' },
              { id: 'qa-profile', ar: '2. صورة الحساب (4)', en: '2. Profile (4)' },
              { id: 'qa-covers', ar: '3. الأغلفة (3)', en: '3. Covers (3)' },
              { id: 'qa-intro', ar: '4. بطاقتا التعريف (2)', en: '4. Intro Cards (2)' },
              { id: 'qa-founder', ar: '5. بطاقتا المؤسس (2)', en: '5. Founder Cards (2)' },
              { id: 'qa-showcase', ar: '6. قالب التطبيقات (1)', en: '6. Showcase (1)' },
              { id: 'qa-launch', ar: '7. قالبا الإطلاق (2)', en: '7. Launch (2)' },
              { id: 'qa-checklist', ar: 'قائمة التدقيق (6)', en: 'Checklist (6)' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' })
                }
                className="px-3 py-1.5 bg-[#0E1522] border border-[#F5F7FA]/10 text-[#A9B7C6] hover:text-[#F5F7FA] hover:border-[#E8B84A] transition-colors whitespace-nowrap cursor-pointer"
              >
                {isAr ? item.ar : item.en}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-20 pt-14">
        {/* 1. Original Logos & All Variants */}
        <section id="qa-logos" className="scroll-mt-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#F5F7FA]/10">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#F5F7FA]">
                {isAr
                  ? '1. الشعار الهندسي الأصلي وجميع نسخه (SVG وPNG)'
                  : '1. Original Geometric Logo & All Variants'}
              </h2>
              <p className="mt-1.5 text-sm text-[#A9B7C6]">
                {isAr
                  ? 'اختبر التباين، الشفافية، والفواصل الهندسية للنسخ الداكنة والفاتحة والأحادية اللون على خلفيات مختلفة وبأحجام مصغّرة.'
                  : 'Stress-test contrast, transparency, and fold cutouts across backgrounds and shrunk legibility sizes.'}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#0E1522] border border-[#F5F7FA]/10 w-fit">
              {([
                { id: 'full', ar: 'كامل', en: 'Full' },
                { id: 'sm', ar: '64px', en: '64px' },
                { id: 'xs', ar: '32px', en: '32px' },
                { id: 'favicon', ar: '16px', en: '16px' },
              ] as const).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setLogoScale(s.id)}
                  className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    logoScale === s.id
                      ? 'bg-[#E8B84A] text-[#080D16]'
                      : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                  }`}
                >
                  {isAr ? s.ar : s.en}
                </button>
              ))}
            </div>
          </div>

          {/* Background & Transparency Switcher Bar */}
          <div className="mt-5 flex flex-wrap items-center gap-1.5 p-2 bg-[#0E1522] border border-[#F5F7FA]/10">
            <span className="text-xs text-[#A9B7C6] px-2">
              {isAr ? 'خلفية الاختبار:' : 'Test Background:'}
            </span>
            {bgOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGlobalBg(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  globalBg === opt.id
                    ? 'bg-[#123D63] text-[#F5F7FA]'
                    : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                }`}
              >
                {isAr ? opt.ar : opt.en}
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CORE_LOGOS.map((asset) => {
              const bgMode = resolveBg(asset);
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => openLightbox(asset)}
                  className="text-start border border-[#F5F7FA]/10 bg-[#0E1522] hover:border-[#E8B84A] transition-colors flex flex-col cursor-pointer group"
                >
                  <div
                    className={`h-52 w-full border-b border-[#F5F7FA]/10 flex items-center justify-center p-6 transition-colors relative overflow-hidden ${getBgClass(bgMode)}`}
                  >
                    <img
                      src={asset.path}
                      alt={isAr ? asset.titleAr : asset.titleEn}
                      className={getLogoImgClass()}
                    />
                    <span className="absolute top-2.5 end-2.5 inline-flex items-center gap-1 px-2 py-1 text-[10px] bg-[#080D16]/80 text-[#F5F7FA] opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-3 h-3" />
                      {isAr ? 'تكبير' : 'Inspect'}
                    </span>
                  </div>
                  <div className="p-4 w-full">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#F5F7FA]">
                        {isAr ? asset.titleAr : asset.titleEn}
                      </h3>
                      <span dir="ltr" className="font-mono text-[11px] text-[#E8B84A] shrink-0">
                        {asset.format}
                      </span>
                    </div>
                    <p dir="ltr" className={`mt-1 text-[11px] font-mono text-[#A9B7C6] truncate ${isAr ? 'text-right' : 'text-left'}`}>
                      {asset.dimensions} px · {asset.path.replace('./brand-assets/', '')}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Profile Image + Circular Crop Simulation */}
        <section id="qa-profile" className="scroll-mt-24 pt-4 border-t border-[#F5F7FA]/10">
          <div className="pb-6">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#F5F7FA]">
              {isAr
                ? '2. صورة الملف الشخصي الرسمية والأيقونات'
                : '2. Official Profile Image & Icons'}
            </h2>
            <p className="mt-1.5 text-sm text-[#A9B7C6]">
              {isAr
                ? 'معاينة الحجم الكامل مع محاكاة القص الدائري لمنصات Facebook وInstagram وTikTok وLinkedIn وWhatsApp Business بأحجام صغيرة.'
                : 'Full-scale inspection plus circular-crop simulation at small avatar sizes.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PROFILE_ASSETS.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => openLightbox(asset)}
                className="text-start border border-[#F5F7FA]/10 bg-[#0E1522] hover:border-[#E8B84A] transition-colors flex flex-col cursor-pointer group"
              >
                <div className={`aspect-square w-full border-b border-[#F5F7FA]/10 flex items-center justify-center p-6 relative ${getBgClass(asset.defaultBg)}`}>
                  <img
                    src={asset.path}
                    alt={isAr ? asset.titleAr : asset.titleEn}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-semibold text-[#F5F7FA]">
                    {isAr ? asset.titleAr : asset.titleEn}
                  </h3>
                  <p dir="ltr" className={`mt-1 text-[11px] font-mono text-[#A9B7C6] ${isAr ? 'text-right' : 'text-left'}`}>
                    {asset.dimensions} px · {asset.format}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Circular Crop Live Stress Strip */}
          <div className="mt-6 border border-[#F5F7FA]/10 bg-[#0E1522] p-6">
            <p className="text-xs font-medium text-[#E8B84A] mb-5">
              {isAr
                ? 'محاكاة القص الدائري ووضوح الرمز عند التصغير (220px · 88px · 44px · 24px)'
                : 'Circular Crop & Micro-Size Legibility Test (220px · 88px · 44px · 24px)'}
            </p>
            <div className="flex flex-wrap items-end gap-8 sm:gap-12">
              {[
                { size: 'w-[180px] h-[180px] sm:w-[220px] sm:h-[220px]', label: '220px' },
                { size: 'w-[88px] h-[88px]', label: '88px' },
                { size: 'w-[44px] h-[44px]', label: '44px' },
                { size: 'w-[24px] h-[24px]', label: '24px' },
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-2">
                  <div className={`${item.size} rounded-full overflow-hidden border border-[#F5F7FA]/20 bg-[#080D16]`}>
                    <img
                      src="./brand-assets/marketing/waddah-ai-social-profile-official.svg"
                      alt={
                        isAr
                          ? `معاينة القص الدائري ${item.label}`
                          : `Circular crop preview ${item.label}`
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span dir="ltr" className="font-mono text-[11px] text-[#A9B7C6]">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Official Cover Banners */}
        <section id="qa-covers" className="scroll-mt-24 pt-4 border-t border-[#F5F7FA]/10">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#F5F7FA]">
                {isAr ? '3. الغلاف الرسمي وأغلفة منصات التواصل' : '3. Official Cover Banners'}
              </h2>
              <p className="mt-1.5 text-sm text-[#A9B7C6]">
                {isAr
                  ? 'فعّل طبقة حدود الأمان للتحقق من عدم قص الشعار أو النصوص العربية عند عرض الغلاف على الهواتف أو المنصات العريضة.'
                  : 'Toggle the crop safe-zone guide to verify zero clipping across wide and mobile social headers.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSafeOverlay((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                showSafeOverlay
                  ? 'bg-[#E8B84A] text-[#080D16] border-[#E8B84A]'
                  : 'bg-[#0E1522] text-[#F5F7FA] border-[#F5F7FA]/15 hover:border-[#E8B84A]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>
                {isAr
                  ? showSafeOverlay
                    ? 'إخفاء حدود الأمان'
                    : 'إظهار حدود الأمان'
                  : showSafeOverlay
                  ? 'Hide Safe Zone'
                  : 'Show Safe Zone'}
              </span>
            </button>
          </div>

          <div className="space-y-6">
            {COVER_ASSETS.map((asset) => (
              <div key={asset.id} className="border border-[#F5F7FA]/10 bg-[#0E1522]">
                <button
                  type="button"
                  onClick={() => openLightbox(asset)}
                  className="relative block w-full bg-[#080D16] border-b border-[#F5F7FA]/10 overflow-hidden cursor-pointer group"
                >
                  <img
                    src={asset.path}
                    alt={isAr ? asset.titleAr : asset.titleEn}
                    className="w-full h-auto block"
                  />
                  {showSafeOverlay && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-[18%] inset-x-[10%] border-2 border-dashed border-[#E8B84A]/70"
                    />
                  )}
                  <span className="absolute top-3 end-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-[#080D16]/85 text-[#F5F7FA] opacity-0 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-3.5 h-3.5" />
                    {isAr ? 'مراجعة بالحجم الكامل' : 'Inspect Full Size'}
                  </span>
                </button>
                <div className="p-4 sm:p-5 flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#F5F7FA]">
                      {isAr ? asset.titleAr : asset.titleEn}
                    </h3>
                    <p dir="ltr" className={`text-xs font-mono text-[#A9B7C6] mt-0.5 ${isAr ? 'text-right' : 'text-left'}`}>
                      {asset.path}
                    </p>
                  </div>
                  <span dir="ltr" className="font-mono text-xs text-[#E8B84A]">
                    {asset.dimensions} px · {asset.format}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Brand Introduction Cards (AR & EN) */}
        <section id="qa-intro" className="scroll-mt-24 pt-4 border-t border-[#F5F7FA]/10">
          <div className="pb-6">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#F5F7FA]">
              {isAr
                ? '4. بطاقتا تعريف العلامة التجارية (عربي وإنجليزي)'
                : '4. Brand Introduction Cards (Arabic & English)'}
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {BRAND_INTRO_CARDS.map((asset) => (
              <div key={asset.id} className="border border-[#F5F7FA]/10 bg-[#0E1522]">
                <button
                  type="button"
                  onClick={() => openLightbox(asset)}
                  className="block w-full bg-[#080D16] p-4 sm:p-6 border-b border-[#F5F7FA]/10 cursor-pointer"
                >
                  <img
                    src={asset.path}
                    alt={isAr ? asset.titleAr : asset.titleEn}
                    className="w-full max-w-[540px] mx-auto h-auto border border-[#F5F7FA]/10"
                  />
                </button>
                <div className="p-4 sm:p-5 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold text-[#F5F7FA]">
                    {isAr ? asset.titleAr : asset.titleEn}
                  </h3>
                  <span dir="ltr" className="font-mono text-xs text-[#E8B84A]">
                    {asset.dimensions} px · {asset.format}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Founder & CEO Cards (AR & EN) */}
        <section id="qa-founder" className="scroll-mt-24 pt-4 border-t border-[#F5F7FA]/10">
          <div className="pb-6">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#F5F7FA]">
              {isAr
                ? '5. بطاقتا المؤسس والرئيس التنفيذي (عربي وإنجليزي)'
                : '5. Founder & CEO Executive Cards (Arabic & English)'}
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {FOUNDER_CARDS.map((asset) => (
              <div key={asset.id} className="border border-[#F5F7FA]/10 bg-[#0E1522]">
                <button
                  type="button"
                  onClick={() => openLightbox(asset)}
                  className="block w-full bg-[#080D16] p-4 border-b border-[#F5F7FA]/10 cursor-pointer"
                >
                  <img
                    src={asset.path}
                    alt={isAr ? asset.titleAr : asset.titleEn}
                    className="w-full h-auto border border-[#F5F7FA]/10"
                  />
                </button>
                <div className="p-4 sm:p-5 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold text-[#F5F7FA]">
                    {isAr ? asset.titleAr : asset.titleEn}
                  </h3>
                  <span dir="ltr" className="font-mono text-xs text-[#E8B84A]">
                    {asset.dimensions} px · {asset.format}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Product Showcase Template */}
        <section id="qa-showcase" className="scroll-mt-24 pt-4 border-t border-[#F5F7FA]/10">
          <div className="pb-6">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#F5F7FA]">
              {isAr
                ? '6. قالب عرض التطبيقات والمنتجات'
                : '6. Product Showcase Template'}
            </h2>
          </div>
          <div className="border border-[#F5F7FA]/10 bg-[#0E1522] p-4 sm:p-8 flex flex-col items-center">
            <button
              type="button"
              onClick={() => openLightbox(SHOWCASE_TEMPLATE)}
              className="w-full max-w-[600px] cursor-pointer"
            >
              <img
                src={SHOWCASE_TEMPLATE.path}
                alt={isAr ? SHOWCASE_TEMPLATE.titleAr : SHOWCASE_TEMPLATE.titleEn}
                className="w-full h-auto border border-[#F5F7FA]/15"
              />
            </button>
            <div className="mt-5 w-full max-w-[600px] flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="text-base font-semibold text-[#F5F7FA]">
                {isAr ? SHOWCASE_TEMPLATE.titleAr : SHOWCASE_TEMPLATE.titleEn}
              </h3>
              <span dir="ltr" className="font-mono text-xs text-[#E8B84A]">
                {SHOWCASE_TEMPLATE.dimensions} px · {SHOWCASE_TEMPLATE.format}
              </span>
            </div>
          </div>
        </section>

        {/* 7. Product Launch Templates (AR & EN) */}
        <section id="qa-launch" className="scroll-mt-24 pt-4 border-t border-[#F5F7FA]/10">
          <div className="pb-6">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#F5F7FA]">
              {isAr
                ? '7. قالبا الإعلان عن إطلاق المنتجات الجديدة (عربي وإنجليزي)'
                : '7. New Product Launch Templates (Arabic & English)'}
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {LAUNCH_TEMPLATES.map((asset) => (
              <div key={asset.id} className="border border-[#F5F7FA]/10 bg-[#0E1522]">
                <button
                  type="button"
                  onClick={() => openLightbox(asset)}
                  className="block w-full bg-[#080D16] p-4 sm:p-6 border-b border-[#F5F7FA]/10 cursor-pointer"
                >
                  <img
                    src={asset.path}
                    alt={isAr ? asset.titleAr : asset.titleEn}
                    className="w-full max-w-[540px] mx-auto h-auto border border-[#F5F7FA]/10"
                  />
                </button>
                <div className="p-4 sm:p-5 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold text-[#F5F7FA]">
                    {isAr ? asset.titleAr : asset.titleEn}
                  </h3>
                  <span dir="ltr" className="font-mono text-xs text-[#E8B84A]">
                    {asset.dimensions} px · {asset.format}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Visual QA Checklist */}
        <section id="qa-checklist" className="scroll-mt-24 pt-4 border-t border-[#F5F7FA]/10">
          <div className="border border-[#F5F7FA]/10 bg-[#0E1522]">
            <div className="p-5 sm:p-6 border-b border-[#F5F7FA]/10 flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[#F5F7FA]">
                  {isAr
                    ? 'قائمة التحقق أثناء المراجعة البصرية'
                    : 'Visual Quality Inspection Checklist'}
                </h2>
                <p className="mt-1 text-xs text-[#A9B7C6]">
                  {isAr
                    ? 'استخدم هذه القائمة لتوثيق فحص كل معيار بصري يدوياً بعد المعاينة.'
                    : 'Check off each criterion manually as you visually verify the assets above.'}
                </p>
              </div>
              <span dir="ltr" className="font-mono text-xs text-[#E8B84A] tabular-nums">
                {completedChecks} / {QA_CRITERIA.length}
              </span>
            </div>

            <div className="divide-y divide-[#F5F7FA]/10">
              {QA_CRITERIA.map((criterion) => {
                const isChecked = Boolean(checkedItems[criterion.id]);
                return (
                  <button
                    key={criterion.id}
                    type="button"
                    onClick={() =>
                      setCheckedItems((prev) => ({
                        ...prev,
                        [criterion.id]: !prev[criterion.id],
                      }))
                    }
                    className="w-full p-4 sm:px-6 flex items-center gap-4 text-start hover:bg-[#080D16]/40 transition-colors cursor-pointer"
                  >
                    <span
                      className={`w-5 h-5 shrink-0 flex items-center justify-center border ${
                        isChecked
                          ? 'bg-[#E8B84A] border-[#E8B84A] text-[#080D16]'
                          : 'border-[#F5F7FA]/25'
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span
                      className={`text-sm ${
                        isChecked ? 'text-[#F5F7FA] font-medium' : 'text-[#A9B7C6]'
                      }`}
                    >
                      {isAr ? criterion.ar : criterion.en}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Full-Detail Zoom Lightbox */}
      {lightboxAsset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? lightboxAsset.titleAr : lightboxAsset.titleEn}
          className="fixed inset-0 z-50 bg-[#080D16]/95 backdrop-blur-sm flex flex-col"
        >
          <div className="border-b border-[#F5F7FA]/10 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#F5F7FA] truncate">
                {isAr ? lightboxAsset.titleAr : lightboxAsset.titleEn}
              </p>
              <p dir="ltr" className={`text-[11px] font-mono text-[#A9B7C6] truncate ${isAr ? 'text-right' : 'text-left'}`}>
                {lightboxAsset.dimensions} px · {lightboxAsset.path}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-0.5 bg-[#0E1522] border border-[#F5F7FA]/15">
                {([1, 1.5, 2] as const).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setLightboxZoom(z)}
                    className={`px-2.5 py-1 text-xs font-mono cursor-pointer ${
                      lightboxZoom === z
                        ? 'bg-[#E8B84A] text-[#080D16]'
                        : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                    }`}
                  >
                    {z}×
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-0.5 bg-[#0E1522] border border-[#F5F7FA]/15">
                {(['obsidian', 'white', 'blue', 'checker-dark', 'checker-light'] as ReviewBgMode[]).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setLightboxBg(m)}
                      className={`w-6 h-6 border cursor-pointer ${getBgClass(m)} ${
                        lightboxBg === m ? 'border-[#E8B84A]' : 'border-[#F5F7FA]/20'
                      }`}
                      aria-label={(() => {
                        const opt = bgOptions.find((o) => o.id === m);
                        const label = opt ? (isAr ? opt.ar : opt.en) : m;
                        return isAr
                          ? `تعيين خلفية المعاينة إلى ${label}`
                          : `Set preview background to ${label}`;
                      })()}
                    />
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() => setLightboxAsset(null)}
                className="p-2 border border-[#F5F7FA]/15 text-[#F5F7FA] hover:border-[#E8B84A] cursor-pointer"
                aria-label={isAr ? 'إغلاق المعاينة' : 'Close preview'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            className={`flex-1 overflow-auto flex items-center justify-center p-6 sm:p-10 ${getBgClass(lightboxBg)}`}
          >
            <img
              src={lightboxAsset.path}
              alt={isAr ? lightboxAsset.titleAr : lightboxAsset.titleEn}
              style={{
                transform: `scale(${lightboxZoom})`,
                transformOrigin: 'center center',
              }}
              className="max-w-full max-h-[80vh] object-contain transition-transform duration-150"
            />
          </div>
        </div>
      )}
    </div>
  );
}
