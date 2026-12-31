import { ArrowLeft, ArrowRight, BookOpen, Download, ExternalLink, Eye, Globe, Layers, Store } from 'lucide-react';
import { BRAND_META, FOCUS_AREAS, Language } from '../../data/brandData';
import {
  OFFICIAL_ASSETS,
  PRODUCT_CATEGORIES,
  RELEASE_STATUS_META,
  StoreProduct,
} from '../../data/products';
import { useProducts } from '../../context/ProductsContext';
import { AppRoute } from './SiteHeader';
import { ItemIcon } from './ItemIcon';
import {
  getCategoryAccent,
  getReleaseStatusBadgeClass,
} from './categoryAccents';
import { FounderSection } from './FounderSection';

interface StoreHomePageProps {
  lang: Language;
  onNavigate: (route: AppRoute) => void;
  onSelectProduct: (product: StoreProduct) => void;
}

export function StoreHomePage({
  lang,
  onNavigate,
  onSelectProduct,
}: StoreHomePageProps) {
  const isAr = lang === 'ar';
  const ForwardIcon = isAr ? ArrowLeft : ArrowRight;
  const { apps, services } = useProducts();

  return (
    <main>
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden py-14 sm:py-20 lg:py-28 before:pointer-events-none before:absolute before:-top-40 before:end-[-8rem] before:h-[28rem] before:w-[28rem] before:rounded-full before:bg-[#E8B84A]/[0.07] before:blur-3xl after:pointer-events-none after:absolute after:bottom-0 after:start-[-10rem] after:h-[24rem] after:w-[24rem] after:rounded-full after:bg-[#1B5484]/[0.10] after:blur-3xl">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Value Proposition */}
            <div className="lg:col-span-6">
              <p
                dir={isAr ? 'rtl' : 'ltr'}
                className={`text-xs font-medium text-[#E8B84A] ${
                  isAr ? 'text-right' : 'text-left uppercase tracking-[0.22em]'
                }`}
              >
                {isAr ? BRAND_META.descriptorAr : BRAND_META.descriptor}
              </p>

              <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F7FA] leading-[1.2] text-balance">
                {isAr ? BRAND_META.sloganAr : BRAND_META.positioningEn}
              </h1>

              <p className="mt-6 text-sm sm:text-base text-[#A9B7C6] leading-relaxed max-w-xl">
                {isAr
                  ? 'الموقع الرسمي ومتجر التطبيقات للعلامة الأم WADDAH AI. نطوّر حلول ذكاء اصطناعي وتقنيات تعليمية وأدوات رقمية عملية تحافظ على استقلال هويتها وتعمل تحت اعتماد واحد موثوق.'
                  : 'The official website and application storefront for WADDAH AI. We build practical AI, educational, and digital tools—each preserving its own visual identity under one disciplined endorsement.'}
              </p>

              {/* Primary CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('store')}
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs sm:text-sm font-semibold bg-[#E8B84A] text-[#080D16] shadow-[0_8px_24px_rgba(232,184,74,0.16)] hover:-translate-y-0.5 hover:bg-[#F0C764] hover:shadow-[0_12px_30px_rgba(232,184,74,0.22)] transition-all duration-300 whitespace-nowrap cursor-pointer"
                >
                  <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'تصفح المتجر الكامل' : 'Explore Full Store'}</span>
                  <ForwardIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('downloads')}
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs sm:text-sm font-medium border border-[#F5F7FA]/20 bg-white/[0.025] text-[#F5F7FA] hover:-translate-y-0.5 hover:border-[#E8B84A]/70 hover:bg-[#E8B84A]/[0.06] transition-all duration-300 whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'مركز التحميل والتحديثات' : 'Downloads & Updates'}</span>
                </button>
              </div>
            </div>

            {/* Official Cover Banner Visual */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#E8B84A]/25 bg-[#0E1522] shadow-[0_24px_80px_rgba(0,0,0,0.35)]">
                <img
                  src={OFFICIAL_ASSETS.officialCoverBanner}
                  alt={
                    isAr
                      ? 'الغلاف الرسمي للعلامة التجارية WADDAH AI'
                      : 'Official WADDAH AI brand cover banner'
                  }
                  className="w-full h-auto block"\n                  loading="eager"\n                  fetchPriority="high"\n                  decoding="async"
                />
                <div className="px-4 sm:px-5 py-3 border-t border-[#F5F7FA]/10 bg-[#080D16] flex flex-wrap items-center justify-between gap-2 text-xs text-[#A9B7C6]">
                  <span dir="ltr" className="font-mono text-[#F5F7FA]">
                    WADDAH AI · {BRAND_META.year}
                  </span>
                  <span>
                    {isAr
                      ? `${apps.length} تطبيقات · ${services.length} منتجات رقمية وخدمات`
                      : `${apps.length} Apps · ${services.length} Digital Products & Services`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Endorsement Strip */}
          <div className="mt-12 sm:mt-14 border-t border-b border-[#F5F7FA]/10 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div dir="ltr" className="inline-flex items-center gap-3">
              <img
                src={OFFICIAL_ASSETS.monogramDark}
                alt=""
                className="w-6 h-6 object-contain shrink-0"\n                loading="lazy"\n                decoding="async"
              />
              <span className="text-sm font-semibold tracking-[0.06em] text-[#F5F7FA]">
                A WADDAH AI Product
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#A9B7C6]">
              {isAr
                ? 'يحمل كل تطبيق ومنتج رقمي مستقل ختم الاعتماد الرسمي للعلامة الأم لضمان الجودة والموثوقية والاتساق.'
                : 'Every independent app and digital tool carries the parent brand endorsement for quality, clarity, and trust.'}
            </p>
          </div>
        </div>
      </section>

      {/* Featured 5 Applications Grid */}
      <section className="py-14 sm:py-20 border-t border-[#F5F7FA]/10 bg-[#0A101B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p
                className={`text-xs font-medium text-[#E8B84A] ${
                  isAr ? '' : 'tracking-[0.2em] uppercase'
                }`}
              >
                {isAr ? 'التطبيقات الرسمية' : 'Official Applications'}
              </p>
              <h2 className="mt-2.5 text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F5F7FA] leading-snug">
                {isAr
                  ? `التطبيقات المعتمدة (${apps.length}) تحت WADDAH AI`
                  : `Endorsed Applications (${apps.length}) Under WADDAH AI`}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#A9B7C6] leading-relaxed">
                {isAr
                  ? 'خمسة تطبيقات مستقلة في التعليم الذكي وتعليم الأطفال والتعليم المدرسي والإنتاجية والصدقة الجارية والأذكار.'
                  : 'Five independent applications spanning smart education, school tutoring, kids learning, digital focus, and ongoing charity & Adhkar.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('store')}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#E8B84A] hover:text-[#F0C764] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{isAr ? 'عرض الكتالوج الكامل' : 'View Full Catalog'}</span>
              <ForwardIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {apps.map((product) => {
              const cat = PRODUCT_CATEGORIES.find((c) => c.id === product.category);
              const releaseMeta = RELEASE_STATUS_META[product.releaseStatus];
              const accent = getCategoryAccent(product.category);
              const statusBadgeClass = getReleaseStatusBadgeClass(product.releaseStatus);
              return (
                <article
                  key={product.id}
                  className={`group rounded-2xl border bg-gradient-to-br from-[#151E2C] to-[#0C131F] flex flex-col overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.16)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_48px_rgba(0,0,0,0.28)] ${accent.cardBorder} ${accent.cardHover}`}
                >
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <ItemIcon product={product} lang={lang} sizeClass="w-12 h-12 rounded-xl" textSizeClass="text-sm" />
                      <span dir="ltr" className="font-mono text-xs text-[#E8B84A] tabular-nums shrink-0">
                        {product.index}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-semibold text-[#F5F7FA] leading-snug">
                      {isAr ? product.displayTitleAr : product.displayTitleEn}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 border rounded-sm font-medium whitespace-nowrap ${accent.badge}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.dot}`}
                          aria-hidden="true"
                        />
                        {cat ? (isAr ? cat.labelAr : cat.labelEn) : product.category}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 border rounded-sm font-medium whitespace-nowrap ${statusBadgeClass}`}
                      >
                        {isAr ? releaseMeta.labelAr : releaseMeta.labelEn}
                      </span>
                    </div>

                    <p className="mt-3.5 text-sm text-[#A9B7C6] leading-relaxed flex-1">
                      {isAr ? product.shortDescAr : product.shortDescEn}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {product.webLaunchUrl && (
                        <a
                          href={product.webLaunchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors"
                        >
                          <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{isAr ? 'تشغيل نسخة الويب' : 'Launch Web App'}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                      )}
                      {product.apkDownloadUrl && (
                        <a
                          href={product.apkDownloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] hover:text-[#E8B84A] transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{isAr ? 'تنزيل الحزمة (APK)' : 'Download APK'}</span>
                        </a>
                      )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#F5F7FA]/10 flex items-center justify-between gap-3">
                      <span dir="ltr" className="font-mono text-xs text-[#A9B7C6]">
                        v{product.version}
                      </span>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8B84A] hover:text-[#F0C764] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>{isAr ? 'عرض التفاصيل' : 'View Details'}</span>
                        <ForwardIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Digital Products & Services Summary Tile */}
            <article className="border border-[#5CA2D6]/35 bg-[#0A1320] p-6 flex flex-col justify-between gap-5">
              <div>
                <p className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-[#5CA2D6]/30 bg-[#123D63]/40 rounded-sm text-[11px] font-medium text-[#8EC2EA]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5CA2D6] shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'المنتجات الرقمية والخدمات' : 'Digital Products & Services'}</span>
                </p>
                <h3 className="mt-2.5 text-xl font-semibold text-[#F5F7FA] leading-snug">
                  {isAr
                    ? `${services.length} أدوات Excel وSheets وخدمات تقنية`
                    : `${services.length} Excel, Sheets & Tech Services`}
                </h3>
                <p className="mt-3 text-sm text-[#A9B7C6] leading-relaxed">
                  {isAr
                    ? 'قوالب إدارة الإعلانات والمخزون والأرباح والمبيعات وحقيبة التجارة الإلكترونية، إضافة إلى خدمة السيرة الذاتية الذكية وأنظمة الشبكات.'
                    : 'Ad budget, inventory, net profit, CRM, and e-commerce spreadsheet systems alongside Smart CV and SMART-HOTSPOT-PRO services.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('store')}
                className="self-start inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/40 hover:border-[#E8B84A] transition-colors cursor-pointer"
              >
                <span>{isAr ? 'استعراض في المتجر' : 'Browse in Store'}</span>
                <ForwardIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            </article>
          </div>
        </div>
      </section>

      {/* Core Focus Areas */}
      <section className="py-14 sm:py-20 border-t border-[#F5F7FA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-5">
              <p
                className={`text-xs font-medium text-[#E8B84A] ${
                  isAr ? '' : 'tracking-[0.2em] uppercase'
                }`}
              >
                {isAr ? 'مجالات التركيز' : 'Core Domains'}
              </p>
              <h2 className="mt-2.5 text-2xl sm:text-3xl font-semibold text-[#F5F7FA] leading-snug">
                {isAr
                  ? 'بناء منتجات رقمية عملية تتسم بالوضوح والموثوقية'
                  : 'Practical Digital Products Grounded in Clarity & Trust'}
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#A9B7C6] leading-relaxed">
                {isAr
                  ? 'تتخصص WADDAH AI في ابتكار تطبيقات ومنصات موجهة للأثر الحقيقي في التعليم والإنتاجية والخدمات الرقمية الذكية.'
                  : 'WADDAH AI focuses on high-utility applications serving education, productivity, and smart digital workflows.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="mt-6 inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#E8B84A] hover:text-[#F0C764] transition-colors cursor-pointer"
              >
                <span>{isAr ? 'تعرف على القصة والمؤسس' : 'Meet the Brand & Founder'}</span>
                <ForwardIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#F5F7FA]/10 border-t border-b border-[#F5F7FA]/10">
              {FOCUS_AREAS.map((area) => (
                <div key={area.num} className="py-4 sm:py-5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-5">
                  <div className="sm:col-span-5 flex items-baseline gap-3">
                    <span dir="ltr" className="font-mono text-xs text-[#E8B84A] tabular-nums">
                      {area.num}
                    </span>
                    <h3 className="text-sm sm:text-base font-semibold text-[#F5F7FA]">
                      {isAr ? area.ar : area.en}
                    </h3>
                  </div>
                  <p className="sm:col-span-7 text-xs sm:text-sm text-[#A9B7C6] leading-relaxed">
                    {isAr ? area.descAr : area.descEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Founder Spotlight */}
      <FounderSection
        lang={lang}
        variant="home"
        onOpenAbout={() => onNavigate('about')}
      />

      {/* Quiet Portal to Preserved Phase 01–02 Identity & QA */}
      <section className="py-14 sm:py-16 border-t border-[#F5F7FA]/10 bg-[#0A101B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="border border-[#F5F7FA]/10 bg-[#0E1522] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs text-[#E8B84A]">
                  <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'المرحلة 01 – 02' : 'Phase 01–02 Archive'}</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-[#F5F7FA]">
                  {isAr
                    ? 'دليل الهوية البصرية وحزمة الأصول الرسمية'
                    : 'Brand Identity Guide & Official Assets Kit'}
                </h3>
                <p className="mt-2 text-sm text-[#A9B7C6] leading-relaxed">
                  {isAr
                    ? 'المرجع الكامل للشعارات والألوان والخطوط وقواعد الاعتماد والقوالب القابلة للتنزيل محفوظ كما هو بالكامل.'
                    : 'Complete logo geometry, color tokens, typography, endorsement rules, and downloadable official asset packs remain fully intact.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('brand-guide')}
                className="self-start inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'فتح دليل الهوية البصرية' : 'Open Brand Identity Guide'}</span>
              </button>
            </div>

            <div className="border border-[#F5F7FA]/10 bg-[#0E1522] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs text-[#E8B84A]">
                  <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'الفحص البصري' : 'Visual Verification'}</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-[#F5F7FA]">
                  {isAr
                    ? 'صفحة مراجعة الجودة البصرية'
                    : 'Visual Quality Review'}
                </h3>
                <p className="mt-2 text-sm text-[#A9B7C6] leading-relaxed">
                  {isAr
                    ? 'استعرض الشعارات والأغلفة والبطاقات والقوالب على خلفيات متعددة وبمقاسات مصغّرة للتحقق من سلامة التفاصيل.'
                    : 'Inspect original logos, covers, identity cards, and templates across backgrounds and reduced scales without altering assets.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('visual-quality-review')}
                className="self-start inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/40 hover:border-[#E8B84A] transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 shrink-0 text-[#E8B84A]" aria-hidden="true" />
                <span>{isAr ? 'فتح مراجعة الجودة البصرية' : 'Open Visual Quality Review'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
