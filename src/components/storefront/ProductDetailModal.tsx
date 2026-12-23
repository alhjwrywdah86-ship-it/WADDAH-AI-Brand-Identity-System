import { useEffect } from 'react';
import { ExternalLink, Download, Smartphone, X, Check } from 'lucide-react';
import { Language } from '../../data/brandData';
import {
  OFFICIAL_ASSETS,
  PRODUCT_CATEGORIES,
  StoreProduct,
} from '../../data/products';

interface ProductDetailModalProps {
  product: StoreProduct | null;
  lang: Language;
  onClose: () => void;
}

export function ProductDetailModal({
  product,
  lang,
  onClose,
}: ProductDetailModalProps) {
  const isAr = lang === 'ar';

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const category = PRODUCT_CATEGORIES.find((c) => c.id === product.category);
  const features = isAr ? product.featuresAr : product.featuresEn;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080D16]/85 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl border border-[#F5F7FA]/15 bg-[#0E1522] text-[#F5F7FA] max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[#F5F7FA]/10 bg-[#080D16]">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#A9B7C6]">
            <span dir="ltr" className="font-mono text-[#E8B84A] tabular-nums">
              {product.index}
            </span>
            <span aria-hidden="true">·</span>
            <span>{category ? (isAr ? category.labelAr : category.labelEn) : product.category}</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr" className="font-mono">
              {product.version}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق التفاصيل' : 'Close details'}
            className="inline-flex items-center justify-center w-8 h-8 border border-[#F5F7FA]/15 text-[#A9B7C6] hover:text-[#F5F7FA] hover:border-[#E8B84A] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Main Body */}
        <div className="p-5 sm:p-8 space-y-8">
          {/* Header Identity Block */}
          <div className="flex flex-col sm:flex-row sm:items-start gap-5 pb-6 border-b border-[#F5F7FA]/10">
            <div
              className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center border border-[#F5F7FA]/15 shrink-0 font-bold text-xl sm:text-2xl"
              style={{
                backgroundColor: product.surfaceHex,
                color: product.textHex,
                borderColor: `${product.accentHex}66`,
              }}
              aria-hidden="true"
            >
              {product.iconText}
            </div>

            <div className="flex-1 min-w-0">
              <h2
                id="product-modal-title"
                className="text-2xl sm:text-3xl font-semibold text-[#F5F7FA] leading-snug"
              >
                {isAr ? product.displayTitleAr : product.displayTitleEn}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#A9B7C6] leading-relaxed">
                {isAr ? product.fullDescAr : product.fullDescEn}
              </p>

              {/* Official Endorsement Strip */}
              <div
                dir="ltr"
                className={`mt-4 inline-flex items-center gap-2.5 text-xs text-[#A9B7C6] ${
                  isAr ? 'flex-row-reverse sm:flex-row' : ''
                }`}
              >
                <img
                  src={OFFICIAL_ASSETS.monogramDark}
                  alt=""
                  className="w-4 h-4 object-contain shrink-0"
                />
                <span className="font-medium text-[#F5F7FA]">
                  {product.endorsement}
                </span>
              </div>
            </div>
          </div>

          {/* Preview Slot */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 border border-[#F5F7FA]/10 bg-[#080D16] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#F5F7FA]/10 flex items-center justify-between text-xs text-[#A9B7C6]">
                <span>{isAr ? 'قالب عرض التطبيق الرسمي' : 'Official App Showcase Preview'}</span>
                <span dir="ltr" className="font-mono text-[#E8B84A]">
                  {product.platforms.join(' · ')}
                </span>
              </div>
              <div className="p-3 bg-[#080D16]">
                <img
                  src={product.previewImagePath}
                  alt={isAr ? `معاينة ${product.nameAr}` : `${product.nameEn} showcase preview`}
                  className="w-full h-auto block"
                />
              </div>
              <p className="px-4 py-2.5 text-xs text-[#A9B7C6] border-t border-[#F5F7FA]/10">
                {isAr
                  ? 'مساحة مخصصة للقطات الشاشة النهائية فور اعتماد الإصدار العام.'
                  : 'Reserved showcase slot for final store screenshots upon public release.'}
              </p>
            </div>

            {/* Specs & Status */}
            <div className="lg:col-span-5 space-y-5">
              <div className="border border-[#F5F7FA]/10 bg-[#080D16] p-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#F5F7FA]">
                  {isAr ? 'معلومات الإصدار والتوافق' : 'Release & Platform Spec'}
                </h3>

                <dl className="divide-y divide-[#F5F7FA]/10 text-xs">
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#A9B7C6]">{isAr ? 'الحالة' : 'Status'}</dt>
                    <dd className="text-[#E8B84A] font-medium text-end">
                      {isAr ? product.statusLabelAr : product.statusLabelEn}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#A9B7C6]">{isAr ? 'الإصدار' : 'Version'}</dt>
                    <dd dir="ltr" className="font-mono text-[#F5F7FA]">
                      {product.version}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#A9B7C6]">{isAr ? 'المنصات' : 'Platforms'}</dt>
                    <dd dir="ltr" className="font-mono text-[#F5F7FA]">
                      {product.platforms.join(', ')}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#A9B7C6]">{isAr ? 'حزمة Android' : 'Android Format'}</dt>
                    <dd dir="ltr" className="font-mono text-[#F5F7FA]">
                      {product.androidFormat}
                    </dd>
                  </div>
                  <div className="py-2.5 space-y-1">
                    <dt className="text-[#A9B7C6]">{isAr ? 'الفئة المستهدفة' : 'Audience'}</dt>
                    <dd className="text-[#F5F7FA] leading-relaxed">
                      {isAr ? product.audienceAr : product.audienceEn}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Action Controls (honest coming-soon when URLs are null) */}
              <div className="space-y-2.5">
                {product.webLaunchUrl ? (
                  <a
                    href={product.webLaunchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'تشغيل نسخة الويب' : 'Launch Web App'}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/15 bg-[#080D16] text-[#A9B7C6] cursor-not-allowed"
                  >
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                    <span>
                      {isAr ? 'تشغيل عبر الويب — قريباً' : 'Web Launch — Coming Soon'}
                    </span>
                  </button>
                )}

                {product.googlePlayUrl ? (
                  <a
                    href={product.googlePlayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/35 hover:border-[#E8B84A] transition-colors"
                  >
                    <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'عرض على Google Play' : 'View on Google Play'}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#123D63] bg-[#123D63]/30 text-[#A9B7C6] cursor-not-allowed"
                  >
                    <Smartphone className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                    <span>
                      {isAr ? 'Google Play — قيد التجهيز' : 'Google Play — Preparing'}
                    </span>
                  </button>
                )}

                {product.apkDownloadUrl ? (
                  <a
                    href={product.apkDownloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'تحميل ملف APK' : 'Download APK'}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/10 bg-[#080D16]/60 text-[#A9B7C6]/80 cursor-not-allowed"
                  >
                    <Download className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                    <span>
                      {isAr ? 'ملف APK / AAB — غير متاح بعد' : 'APK / AAB — Not Yet Released'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="pt-6 border-t border-[#F5F7FA]/10">
            <h3 className="text-base font-semibold text-[#F5F7FA] mb-4">
              {isAr ? 'أبرز الخصائص' : 'Core Highlights'}
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#A9B7C6]">
              {features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2.5 border border-[#F5F7FA]/10 bg-[#080D16] p-3.5"
                >
                  <Check className="w-4 h-4 text-[#E8B84A] shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="leading-relaxed">{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
