import { CheckCircle2, Clock, Download, ExternalLink, Smartphone } from 'lucide-react';
import { Language } from '../../data/brandData';
import {
  OFFICIAL_ASSETS,
  STORE_PRODUCTS,
  StoreProduct,
} from '../../data/products';

interface StoreDownloadsPageProps {
  lang: Language;
  onSelectProduct: (product: StoreProduct) => void;
}

const GOOGLE_PLAY_READINESS_ITEMS = [
  {
    ar: 'حزمة أيقونات الهوية الرسمية جاهزة بمقاسات 64 و192 و512 بكسل بصيغة PNG.',
    en: 'Official brand icon assets verified at 64, 192, and 512 px PNG.',
    ready: true,
  },
  {
    ar: 'اعتماد العلامة الأم موحّد بصيغة A WADDAH AI Product في بيانات المتجر والصفحات.',
    en: 'Parent-brand endorsement standardized as A WADDAH AI Product across store listings.',
    ready: true,
  },
  {
    ar: 'قوالب العرض وإطلاق المنتجات جاهزة باللغتين العربية والإنجليزية.',
    en: 'Bilingual product showcase and launch templates ready under /public/brand-assets.',
    ready: true,
  },
  {
    ar: 'ملفات APK وAAB النهائية الموقعة وتجارب النشر على Google Play قيد الإعداد.',
    en: 'Signed release APK / AAB bundles and Google Play console listings are in preparation.',
    ready: false,
  },
  {
    ar: 'روابط المتجر الرسمية وسياسات الخصوصية لكل تطبيق تُضاف فقط فور التحقق والنشر.',
    en: 'Official Play Store URLs and per-app privacy policies will be linked only once live.',
    ready: false,
  },
];

export function StoreDownloadsPage({
  lang,
  onSelectProduct,
}: StoreDownloadsPageProps) {
  const isAr = lang === 'ar';

  return (
    <main>
      {/* Header */}
      <section className="py-12 sm:py-16 border-b border-[#F5F7FA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <p
            className={`text-xs font-medium text-[#E8B84A] ${
              isAr ? '' : 'tracking-[0.2em] uppercase'
            }`}
          >
            {isAr ? 'مركز التحميل ومنصة Google Play' : 'Download Center & Google Play Hub'}
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F7FA] leading-tight max-w-3xl">
            {isAr
              ? 'إصدارات التطبيقات وحالة الجاهزية للنشر'
              : 'Application Releases & Distribution Readiness'}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#A9B7C6] leading-relaxed max-w-2xl">
            {isAr
              ? 'يجمع هذا المركز حالة جميع إصدارات WADDAH AI المخططة وقيد التجهيز لنظامي Android والويب. لا يتم تفعيل أي رابط تحميل أو رابط متجر قبل اعتماده رسمياً.'
              : 'This hub tracks planned and in-preparation releases across Android and Web. No download or Google Play link is activated until the official release is verified.'}
          </p>
        </div>
      </section>

      {/* Release Cards */}
      <section className="py-12 sm:py-16 bg-[#0A101B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-5">
            {STORE_PRODUCTS.map((product) => (
              <article
                key={product.id}
                className="border border-[#F5F7FA]/10 bg-[#0E1522] p-5 sm:p-7"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Identity + Info */}
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center border shrink-0 font-bold text-base sm:text-lg"
                      style={{
                        backgroundColor: product.surfaceHex,
                        color: product.textHex,
                        borderColor: `${product.accentHex}75`,
                      }}
                      aria-hidden="true"
                    >
                      {product.iconText}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#A9B7C6]">
                        <span dir="ltr" className="font-mono text-[#E8B84A] tabular-nums">
                          {product.index}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr" className="font-mono">
                          {product.version}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr" className="font-mono">
                          {product.platforms.join(' / ')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr" className="font-mono">
                          {product.androidFormat}
                        </span>
                      </div>

                      <h2 className="mt-1.5 text-lg sm:text-xl font-semibold text-[#F5F7FA]">
                        {isAr ? product.displayTitleAr : product.displayTitleEn}
                      </h2>
                      <p className="mt-1 text-xs sm:text-sm text-[#E8B84A]/95">
                        {isAr ? product.statusLabelAr : product.statusLabelEn}
                      </p>
                      <p
                        dir="ltr"
                        className={`mt-2 inline-flex items-center gap-2 text-xs text-[#A9B7C6]`}
                      >
                        <img
                          src={OFFICIAL_ASSETS.monogramDark}
                          alt=""
                          className="w-3.5 h-3.5 object-contain shrink-0"
                        />
                        <span>{product.endorsement}</span>
                      </p>
                    </div>
                  </div>

                  {/* Release Action Controls */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {product.googlePlayUrl ? (
                      <a
                        href={product.googlePlayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/40 hover:border-[#E8B84A] transition-colors whitespace-nowrap"
                      >
                        <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Google Play</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#123D63] bg-[#123D63]/30 text-[#A9B7C6] cursor-not-allowed whitespace-nowrap"
                      >
                        <Smartphone className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                        <span>
                          {isAr ? 'Google Play — قريباً' : 'Google Play — Soon'}
                        </span>
                      </button>
                    )}

                    {product.apkDownloadUrl ? (
                      <a
                        href={product.apkDownloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>APK</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#F5F7FA]/15 bg-[#080D16] text-[#A9B7C6] cursor-not-allowed whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                        <span>
                          {isAr ? 'APK / AAB — مخطط' : 'APK / AAB — Planned'}
                        </span>
                      </button>
                    )}

                    {product.webLaunchUrl && (
                      <a
                        href={product.webLaunchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{isAr ? 'نسخة الويب' : 'Web'}</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#F5F7FA]/15 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>{isAr ? 'التفاصيل' : 'Details'}</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Google Play Readiness Section */}
      <section className="py-14 sm:py-20 border-t border-[#F5F7FA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7">
            <p
              className={`text-xs font-medium text-[#E8B84A] ${
                isAr ? '' : 'tracking-[0.2em] uppercase'
              }`}
            >
              {isAr ? 'جاهزية Google Play' : 'Google Play Readiness'}
            </p>
            <h2 className="mt-2.5 text-2xl sm:text-3xl font-semibold text-[#F5F7FA] leading-snug">
              {isAr
                ? 'معايير النشر الموحّدة لتطبيقات WADDAH AI'
                : 'Standardized Release Readiness Checklist'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#A9B7C6] leading-relaxed">
              {isAr
                ? 'توضح القائمة التالية العناصر المكتملة فعلياً والعناصر الجاري تجهيزها قبل الإطلاق الرسمي على Google Play دون أي روابط وهمية.'
                : 'Below is the transparent breakdown of completed identity assets and remaining release items prior to official Google Play publication.'}
            </p>

            <ul className="mt-6 divide-y divide-[#F5F7FA]/10 border-t border-b border-[#F5F7FA]/10">
              {GOOGLE_PLAY_READINESS_ITEMS.map((item) => (
                <li key={item.en} className="py-4 flex items-start gap-3 text-sm">
                  {item.ready ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[#E8B84A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Clock
                      className="w-4 h-4 text-[#A9B7C6] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <span className={item.ready ? 'text-[#F5F7FA]' : 'text-[#A9B7C6]'}>
                    {isAr ? item.ar : item.en}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Verified Icon Pack Preview */}
          <div className="lg:col-span-5 border border-[#F5F7FA]/15 bg-[#0E1522] p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-[#F5F7FA]">
                {isAr ? 'أيقونات التطبيقات الموثقة' : 'Verified App Icon Assets'}
              </h3>
              <p className="mt-1 text-xs text-[#A9B7C6] leading-relaxed">
                {isAr
                  ? 'مستدعاة مباشرة من /public/brand-assets/png/ دون تعديل أو إعادة رسم.'
                  : 'Loaded directly from /public/brand-assets/png/ without redrawing.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 items-end border border-[#F5F7FA]/10 bg-[#080D16] p-5">
              <div className="flex flex-col items-center gap-2">
                <img
                  src={OFFICIAL_ASSETS.favicon64Png}
                  alt="WADDAH AI 64px favicon"
                  className="w-10 h-10 object-contain"
                />
                <span dir="ltr" className="font-mono text-[11px] text-[#A9B7C6]">
                  64 px
                </span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <img
                  src={OFFICIAL_ASSETS.icon192Png}
                  alt="WADDAH AI 192px icon"
                  className="w-16 h-16 object-contain"
                />
                <span dir="ltr" className="font-mono text-[11px] text-[#A9B7C6]">
                  192 px
                </span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <img
                  src={OFFICIAL_ASSETS.icon512Png}
                  alt="WADDAH AI 512px icon"
                  className="w-20 h-20 object-contain"
                />
                <span dir="ltr" className="font-mono text-[11px] text-[#A9B7C6]">
                  512 px
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
