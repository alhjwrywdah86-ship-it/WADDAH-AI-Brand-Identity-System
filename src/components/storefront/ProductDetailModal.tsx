import { useEffect } from 'react';
import {
  Check,
  Download,
  ExternalLink,
  History,
  Smartphone,
  X,
} from 'lucide-react';
import { Language } from '../../data/brandData';
import {
  OFFICIAL_ASSETS,
  PRODUCT_CATEGORIES,
  RELEASE_STATUS_META,
  StoreProduct,
} from '../../data/products';
import { ItemIcon } from './ItemIcon';
import {
  getCategoryAccent,
  getItemTypeBadgeClass,
  getReleaseStatusBadgeClass,
} from './categoryAccents';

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
  const fullDescription = isAr
    ? product.fullDescriptionAr || product.fullDescAr
    : product.fullDescriptionEn || product.fullDescEn;
  const releaseMeta = RELEASE_STATUS_META[product.releaseStatus];
  const accent = getCategoryAccent(product.category);
  const typeBadgeClass = getItemTypeBadgeClass(product.itemType, product.category);
  const statusBadgeClass = getReleaseStatusBadgeClass(product.releaseStatus);
  const isApp = product.itemType === 'app';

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
            <span>
              {isApp
                ? isAr
                  ? 'تطبيق رسمي'
                  : 'Official App'
                : isAr
                ? 'منتج رقمي / خدمة'
                : 'Digital Product / Service'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {category ? (isAr ? category.labelAr : category.labelEn) : product.category}
            </span>
            <span aria-hidden="true">·</span>
            <span dir="ltr" className="font-mono">
              v{product.version}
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
            <ItemIcon
              product={product}
              sizeClass="w-16 h-16 sm:w-20 sm:h-20"
              textSizeClass="text-xl sm:text-2xl"
            />

            <div className="flex-1 min-w-0">
              <h2
                id="product-modal-title"
                className="text-2xl sm:text-3xl font-bold text-[#F5F7FA] leading-snug"
              >
                {isAr ? product.displayTitleAr : product.displayTitleEn}
              </h2>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 border rounded-sm font-medium whitespace-nowrap ${typeBadgeClass}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.dot}`} aria-hidden="true" />
                  {isApp
                    ? isAr
                      ? 'تطبيق رسمي'
                      : 'Official App'
                    : isAr
                    ? 'منتج رقمي / خدمة'
                    : 'Digital / Service'}
                </span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 border rounded-sm font-medium whitespace-nowrap ${statusBadgeClass}`}
                >
                  {isAr ? releaseMeta.labelAr : releaseMeta.labelEn}
                </span>
              </div>
              <p className="mt-3 text-sm sm:text-base text-[#A9B7C6] leading-relaxed">
                {fullDescription}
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

          {/* Preview Slot & Release Spec */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 border border-[#F5F7FA]/10 bg-[#080D16] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#F5F7FA]/10 flex items-center justify-between text-xs text-[#A9B7C6]">
                <span>
                  {isAr ? 'قالب العرض الرسمي' : 'Official Showcase Preview'}
                </span>
                <span dir="ltr" className="font-mono text-[#E8B84A]">
                  {product.platforms.join(' · ')}
                </span>
              </div>
              <div className="p-3 bg-[#080D16]">
                <img
                  src={product.previewImagePath}
                  alt={
                    isAr
                      ? `معاينة ${product.nameAr}`
                      : `${product.nameEn} showcase preview`
                  }
                  className="w-full h-auto block"
                />
              </div>
              <p className="px-4 py-2.5 text-xs text-[#A9B7C6] border-t border-[#F5F7FA]/10">
                {isAr
                  ? 'مساحة مخصصة للقطات الشاشة النهائية فور اعتماد الإصدار العام.'
                  : 'Reserved showcase slot for final screenshots upon public release.'}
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
                    <dt className="text-[#A9B7C6]">
                      {isAr ? 'حالة الإصدار' : 'Release Status'}
                    </dt>
                    <dd className="text-[#E8B84A] font-medium text-end">
                      {isAr ? releaseMeta.labelAr : releaseMeta.labelEn}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#A9B7C6]">
                      {isAr ? 'الإصدار' : 'Version'}
                    </dt>
                    <dd dir="ltr" className="font-mono text-[#F5F7FA]">
                      {product.version}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#A9B7C6]">
                      {isAr ? 'آخر تحديث' : 'Last Updated'}
                    </dt>
                    <dd dir="ltr" className="font-mono tabular-nums text-[#F5F7FA]">
                      {product.lastUpdated}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#A9B7C6]">
                      {isAr ? 'المنصات' : 'Platforms'}
                    </dt>
                    <dd dir="ltr" className="font-mono text-[#F5F7FA]">
                      {product.platforms.join(', ')}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#A9B7C6]">
                      {isApp
                        ? isAr
                          ? 'حزمة Android'
                          : 'Android Format'
                        : isAr
                        ? 'الصيغة / التسليم'
                        : 'Delivery Format'}
                    </dt>
                    <dd dir="ltr" className="font-mono text-[#F5F7FA]">
                      {product.androidFormat}
                    </dd>
                  </div>
                  <div className="py-2.5 space-y-1">
                    <dt className="text-[#A9B7C6]">
                      {isAr ? 'الفئة المستهدفة' : 'Audience'}
                    </dt>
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
                    <span>
                      {isApp
                        ? isAr
                          ? 'تشغيل نسخة الويب'
                          : 'Launch Web App'
                        : isAr
                        ? 'فتح صفحة المنتج / الخدمة'
                        : 'Open Product / Service'}
                    </span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/15 bg-[#080D16] text-[#A9B7C6] cursor-not-allowed"
                  >
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                    <span>
                      {isApp
                        ? isAr
                          ? 'تشغيل عبر الويب — قريباً'
                          : 'Web Launch — Coming Soon'
                        : isAr
                        ? 'الرابط المباشر — قريباً'
                        : 'Direct Link — Coming Soon'}
                    </span>
                  </button>
                )}

                {isApp &&
                  (product.googlePlayUrl ? (
                    <a
                      href={product.googlePlayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/35 hover:border-[#E8B84A] transition-colors"
                    >
                      <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {isAr ? 'عرض على Google Play' : 'View on Google Play'}
                      </span>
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
                  ))}

                {isApp ? (
                  product.apkDownloadUrl ? (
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
                        {isAr
                          ? 'ملف APK / AAB — غير متاح بعد'
                          : 'APK / AAB — Not Yet Released'}
                      </span>
                    </button>
                  )
                ) : product.apkDownloadUrl ? (
                  <a
                    href={product.apkDownloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'تحميل الملف' : 'Download File'}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/10 bg-[#080D16]/60 text-[#A9B7C6]/80 cursor-not-allowed"
                  >
                    <Download className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                    <span>
                      {isAr
                        ? 'ملف التحميل — غير مرفوع بعد'
                        : 'Download File — Not Yet Published'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Features */}
          {features.length > 0 && (
            <div className="pt-6 border-t border-[#F5F7FA]/10">
              <h3 className="text-base font-semibold text-[#F5F7FA] mb-4">
                {isAr ? 'أبرز الخصائص والمزايا' : 'Core Capabilities & Features'}
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#A9B7C6]">
                {features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 border border-[#F5F7FA]/10 bg-[#080D16] p-3.5"
                  >
                    <Check
                      className="w-4 h-4 text-[#E8B84A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Structured Changelog Timeline */}
          <div className="pt-6 border-t border-[#F5F7FA]/10">
            <div className="flex items-center gap-2 mb-4">
              <History className="w-4 h-4 text-[#E8B84A] shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[#F5F7FA]">
                {isAr ? 'سجل التحديثات والإصدارات' : 'Release Changelog'}
              </h3>
            </div>

            {product.changelog.length === 0 ? (
              <p className="text-xs text-[#A9B7C6] border border-[#F5F7FA]/10 bg-[#080D16] p-4">
                {isAr
                  ? 'لا توجد تحديثات مسجلة بعد.'
                  : 'No release notes recorded yet.'}
              </p>
            ) : (
              <ol className="divide-y divide-[#F5F7FA]/10 border border-[#F5F7FA]/10 bg-[#080D16]">
                {product.changelog.map((entry, idx) => {
                  const notes = isAr ? entry.notesAr : entry.notesEn;
                  return (
                    <li key={`${entry.version}-${entry.date}-${idx}`} className="p-4 sm:p-5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span dir="ltr" className="font-mono font-semibold text-[#E8B84A]">
                            v{entry.version}
                          </span>
                          <span className="text-[#F5F7FA]/25" aria-hidden="true">·</span>
                          <span className="text-sm font-medium text-[#F5F7FA]">
                            {isAr ? entry.titleAr : entry.titleEn}
                          </span>
                        </div>
                        <span dir="ltr" className="font-mono tabular-nums text-[#A9B7C6]">
                          {entry.date}
                        </span>
                      </div>

                      {notes.length > 0 && (
                        <ul className="space-y-1.5 text-xs sm:text-sm text-[#A9B7C6] ps-4 list-disc">
                          {notes.map((note) => (
                            <li key={note} className="leading-relaxed">
                              {note}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
