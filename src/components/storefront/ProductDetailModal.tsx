import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Check,
  Clock,
  Download,
  ExternalLink,
  History,
  Smartphone,
  X,
} from 'lucide-react';
import { Language } from '../../data/brandData';
import {
  formatAndroidFormat,
  formatPlatform,
  OFFICIAL_ASSETS,
  PRODUCT_CATEGORIES,
  RELEASE_STATUS_META,
  StoreProduct,
} from '../../data/products';
import { sanitizeExternalUrl } from '../../context/ProductsContext';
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
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const featuresSectionRef = useRef<HTMLDivElement | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    setPreviewFailed(false);
  }, [product?.id, product?.previewImagePath]);

  useEffect(() => {
    if (!product) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [product, onClose]);

  if (!product) return null;

  const category = PRODUCT_CATEGORIES.find((c) => c.id === product.category);
  const features = (isAr ? product.featuresAr : product.featuresEn)
    .map((feat) => feat.trim())
    .filter(Boolean);
  const fullDescription = isAr
    ? product.fullDescriptionAr || product.fullDescAr
    : product.fullDescriptionEn || product.fullDescEn;
  const releaseMeta = RELEASE_STATUS_META[product.releaseStatus];
  const accent = getCategoryAccent(product.category);
  const typeBadgeClass = getItemTypeBadgeClass(product.itemType, product.category);
  const statusBadgeClass = getReleaseStatusBadgeClass(product.releaseStatus);
  const isApp = product.itemType === 'app';

  const validWebUrl = sanitizeExternalUrl(product.webLaunchUrl);
  const validPlayUrl = sanitizeExternalUrl(product.googlePlayUrl);
  const validApkUrl = sanitizeExternalUrl(product.apkDownloadUrl);

  const webUnavailableReason = isApp
    ? product.releaseStatus === 'beta'
      ? isAr
        ? 'في مرحلة الاختبار التجريبي ولم يُنشر رابط ويب عام بعد.'
        : 'Currently in beta testing; no public web URL is live yet.'
      : isAr
      ? 'لم يُعتمد رابط ويب رسمي لهذا التطبيق بعد.'
      : 'No verified official web URL is available for this app yet.'
    : isAr
    ? 'المنتج قيد التجهيز للنشر الرقمي ولا يتوفر رابط مباشر بعد.'
    : 'Being prepared for digital release; no direct link is available yet.';

  const playUnavailableReason =
    product.releaseStatus === 'play-store-ready' || product.releaseStatus === 'published'
      ? isAr
        ? 'يجري التحقق النهائي من رابط Google Play قبل التفعيل.'
        : 'Final Google Play listing URL verification is pending.'
      : product.releaseStatus === 'beta'
      ? isAr
        ? 'التطبيق في مرحلة التجربة ولم يُدرج على Google Play بعد.'
        : 'Currently in beta testing and not yet listed on Google Play.'
      : isAr
      ? 'التطبيق قيد التطوير ولم يُنشر على متجر Google Play بعد.'
      : 'In development and not yet published on Google Play.';

  const fileUnavailableReason = isApp
    ? isAr
      ? 'لم يُرفع ملف تثبيت موقّع (APK / AAB) للتنزيل المباشر بعد.'
      : 'No signed APK / AAB package has been uploaded for direct download yet.'
    : isAr
    ? 'لم يُرفق ملف تنزيل رسمي لهذا المنتج الرقمي بعد.'
    : 'No official downloadable file has been published for this item yet.';

  const scrollToFeatures = () => {
    featuresSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080D16]/85 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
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
            ref={closeButtonRef}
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
              lang={lang}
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

              {/* Official Endorsement Strip + Quick Jump to Features */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div
                  dir="ltr"
                  className={`inline-flex items-center gap-2.5 text-xs text-[#A9B7C6] ${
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

                <button
                  type="button"
                  onClick={scrollToFeatures}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border border-[#F5F7FA]/15 bg-[#080D16] text-[#F5F7FA] hover:border-[#E8B84A] hover:text-[#E8B84A] transition-colors cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5 shrink-0 text-[#E8B84A]" aria-hidden="true" />
                  <span>{isAr ? 'أبرز الخصائص والمزايا' : 'Core Capabilities & Features'}</span>
                  <span dir="ltr" className="font-mono text-[11px] text-[#E8B84A] tabular-nums">
                    ({features.length})
                  </span>
                </button>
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
                <span dir={isAr ? 'rtl' : 'ltr'} className={`text-[#E8B84A] ${isAr ? '' : 'font-mono'}`}>
                  {product.platforms.map((p) => formatPlatform(p, lang)).join(' · ')}
                </span>
              </div>
              <div className="p-3 bg-[#080D16]">
                {previewFailed ? (
                  <div className="aspect-video w-full border border-[#F5F7FA]/10 bg-[#0E1522] flex flex-col items-center justify-center gap-3 p-6 text-center">
                    <ItemIcon product={product} lang={lang} sizeClass="w-12 h-12" textSizeClass="text-base" />
                    <p className="text-xs text-[#A9B7C6]">
                      {isAr
                        ? 'تعذّر تحميل صورة المعاينة حالياً.'
                        : 'Preview image could not be loaded.'}
                    </p>
                  </div>
                ) : (
                  <img
                    src={product.previewImagePath}
                    alt={
                      isAr
                        ? `معاينة ${product.nameAr}`
                        : `${product.nameEn} showcase preview`
                    }
                    onError={() => setPreviewFailed(true)}
                    className="w-full h-auto block"
                  />
                )}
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
                    <dd dir={isAr ? 'rtl' : 'ltr'} className={`text-[#F5F7FA] text-end ${isAr ? '' : 'font-mono'}`}>
                      {product.platforms.map((p) => formatPlatform(p, lang)).join(isAr ? '، ' : ', ')}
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
                    <dd dir={isAr ? 'rtl' : 'ltr'} className={`text-[#F5F7FA] text-end ${isAr ? '' : 'font-mono'}`}>
                      {formatAndroidFormat(product.androidFormat, lang)}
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

              {/* Action Controls (active links only for valid URLs; clear non-clickable status cards otherwise) */}
              <div className="space-y-2.5" aria-label={isAr ? 'خيارات التشغيل والتنزيل' : 'Launch and download options'}>
                {validWebUrl ? (
                  <a
                    href={validWebUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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
                  <div
                    aria-disabled="true"
                    title={webUnavailableReason}
                    className="w-full border border-dashed border-[#F5F7FA]/15 bg-[#080D16]/60 px-4 py-2.5 cursor-default select-none"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#A9B7C6]">
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <Clock className="w-3.5 h-3.5 shrink-0 text-[#E8B84A]/70" aria-hidden="true" />
                        <span>
                          {isApp
                            ? isAr
                              ? 'تشغيل عبر الويب — قريباً'
                              : 'Web Launch — Coming Soon'
                            : isAr
                            ? 'الرابط المباشر — قريباً'
                            : 'Direct Link — Coming Soon'}
                        </span>
                      </span>
                      <span className="px-1.5 py-0.5 text-[10px] border border-[#F5F7FA]/10 bg-[#0E1522] text-[#A9B7C6] rounded-sm shrink-0">
                        {isAr ? 'غير متاح' : 'Unavailable'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#A9B7C6]/80 leading-relaxed">
                      {webUnavailableReason}
                    </p>
                  </div>
                )}

                {isApp &&
                  (validPlayUrl ? (
                    <a
                      href={validPlayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/35 hover:border-[#E8B84A] transition-colors"
                    >
                      <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {isAr ? 'عرض على Google Play' : 'View on Google Play'}
                      </span>
                    </a>
                  ) : (
                    <div
                      aria-disabled="true"
                      title={playUnavailableReason}
                      className="w-full border border-dashed border-[#123D63] bg-[#123D63]/15 px-4 py-2.5 cursor-default select-none"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#A9B7C6]">
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <Smartphone className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
                          <span>
                            {isAr ? 'Google Play — قيد التجهيز' : 'Google Play — Preparing'}
                          </span>
                        </span>
                        <span className="px-1.5 py-0.5 text-[10px] border border-[#123D63] bg-[#080D16]/70 text-[#8EC2EA] rounded-sm shrink-0">
                          {isAr ? 'قيد التجهيز' : 'Preparing'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#A9B7C6]/80 leading-relaxed">
                        {playUnavailableReason}
                      </p>
                    </div>
                  ))}

                {isApp ? (
                  validApkUrl ? (
                    <a
                      href={validApkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{isAr ? 'تحميل ملف APK' : 'Download APK'}</span>
                    </a>
                  ) : (
                    <div
                      aria-disabled="true"
                      title={fileUnavailableReason}
                      className="w-full border border-dashed border-[#F5F7FA]/15 bg-[#080D16]/50 px-4 py-2.5 cursor-default select-none"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#A9B7C6]">
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <Download className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                          <span>
                            {isAr
                              ? 'ملف APK / AAB — غير متاح بعد'
                              : 'APK / AAB — Not Yet Released'}
                          </span>
                        </span>
                        <span className="px-1.5 py-0.5 text-[10px] border border-[#F5F7FA]/10 bg-[#0E1522] text-[#A9B7C6] rounded-sm shrink-0">
                          {isAr ? 'غير متاح' : 'Unavailable'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#A9B7C6]/80 leading-relaxed">
                        {fileUnavailableReason}
                      </p>
                    </div>
                  )
                ) : validApkUrl ? (
                  <a
                    href={validApkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{isAr ? 'تحميل الملف' : 'Download File'}</span>
                  </a>
                ) : (
                  <div
                    aria-disabled="true"
                    title={fileUnavailableReason}
                    className="w-full border border-dashed border-[#F5F7FA]/15 bg-[#080D16]/50 px-4 py-2.5 cursor-default select-none"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#A9B7C6]">
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <Download className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                        <span>
                          {isAr
                            ? 'ملف التحميل — غير مرفوع بعد'
                            : 'Download File — Not Yet Published'}
                        </span>
                      </span>
                      <span className="px-1.5 py-0.5 text-[10px] border border-[#F5F7FA]/10 bg-[#0E1522] text-[#A9B7C6] rounded-sm shrink-0">
                        {isAr ? 'غير متاح' : 'Unavailable'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#A9B7C6]/80 leading-relaxed">
                      {fileUnavailableReason}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Features */}
          <div
            ref={featuresSectionRef}
            id="product-modal-features"
            dir={isAr ? 'rtl' : 'ltr'}
            className="pt-6 border-t border-[#F5F7FA]/10 scroll-mt-16"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h3 className="text-base font-semibold text-[#F5F7FA]">
                {isAr ? 'أبرز الخصائص والمزايا' : 'Core Capabilities & Features'}
              </h3>
              <span className={`text-xs text-[#E8B84A] tabular-nums ${isAr ? '' : 'font-mono'}`}>
                {isAr ? (
                  features.length === 0 ? (
                    'لا توجد مزايا'
                  ) : features.length === 1 ? (
                    'ميزة واحدة'
                  ) : features.length === 2 ? (
                    'ميزتان'
                  ) : features.length <= 10 ? (
                    <>
                      <span dir="ltr" className="font-mono">
                        {features.length}
                      </span>{' '}
                      مزايا
                    </>
                  ) : (
                    <>
                      <span dir="ltr" className="font-mono">
                        {features.length}
                      </span>{' '}
                      ميزة
                    </>
                  )
                ) : (
                  `${features.length} ${features.length === 1 ? 'item' : 'items'}`
                )}
              </span>
            </div>

            {features.length > 0 ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#A9B7C6]">
                {features.map((feat, idx) => (
                  <li
                    key={`${idx}-${feat}`}
                    className="flex items-start gap-2.5 border border-[#F5F7FA]/10 bg-[#080D16] p-3.5 text-start"
                  >
                    <Check
                      className="w-4 h-4 text-[#E8B84A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{feat}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#A9B7C6] border border-[#F5F7FA]/10 bg-[#080D16] p-4">
                {isAr
                  ? 'لم تُضَف خصائص لهذا العنصر باللغة الحالية بعد.'
                  : 'No features have been recorded for this item in the selected language yet.'}
              </p>
            )}
          </div>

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
