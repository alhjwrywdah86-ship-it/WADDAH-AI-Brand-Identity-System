import { useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArrowDown,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  History,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Language } from '../../data/brandData';
import {
  formatAndroidFormat,
  formatPlatform,
  OFFICIAL_ASSETS,
  PRODUCT_CATEGORIES,
  ProductRelease,
  RELEASE_STATUS_META,
  StoreProduct,
} from '../../data/products';
import { sanitizeDownloadUrl } from '../../context/ProductsContext';
import { copyToClipboard } from '../../utils/clipboard';
import {
  compareVersions,
  formatFileSize,
  formatReleaseChannel,
  isSafeRelativeAssetPath,
  isValidSha256,
} from '../../utils/releaseHelpers';
import { ItemIcon } from './ItemIcon';
import {
  getCategoryAccent,
  getItemTypeBadgeClass,
  getReleaseStatusBadgeClass,
} from './categoryAccents';
import {
  ReleaseActions,
  resolveProductReleaseActions,
} from './ReleaseActions';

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
  const copyTimerRef = useRef<number | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  useEffect(() => {
    setPreviewFailed(false);
    setCopiedHash(false);
    setCopyFailed(false);
    setArchiveOpen(false);
  }, [product?.id, product?.previewImagePath]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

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
  const resolvedActions = resolveProductReleaseActions(product, lang);
  const channelLabel = formatReleaseChannel(product.channel, lang);
  const formattedSize = formatFileSize(product.fileSizeMb, lang);
  const normalizedSha256 =
    product.sha256 && isValidSha256(product.sha256)
      ? product.sha256.trim().toLowerCase()
      : null;

  const archivedReleases: ProductRelease[] = Array.isArray(product.releases)
    ? [...product.releases]
        .sort((a, b) => {
          const dateCmp = b.date.localeCompare(a.date);
          if (dateCmp !== 0) return dateCmp;
          return compareVersions(b.version, a.version);
        })
        .filter((rel) => {
          const cleanUrl = sanitizeDownloadUrl(rel.downloadUrl);
          if (
            cleanUrl &&
            (cleanUrl === resolvedActions.validApkUrl ||
              cleanUrl === resolvedActions.validDigitalUrl)
          ) {
            return false;
          }
          return true;
        })
    : [];

  const handleCopySha256 = async () => {
    if (!normalizedSha256) return;
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    const ok = await copyToClipboard(normalizedSha256);
    setCopiedHash(ok);
    setCopyFailed(!ok);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedHash(false);
      setCopyFailed(false);
      copyTimerRef.current = null;
    }, 2400);
  };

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
                  <>
                  <img
                    src={product.previewImagePath}
                    alt={
                      isAr
                        ? (product.id === 'smart-hotspot-pro' ? 'بطاقة النظام الأول SMART-HOTSPOT-PRO1' : `معاينة ${product.nameAr}`)
                        : (product.id === 'smart-hotspot-pro' ? 'SMART-HOTSPOT-PRO1 showcase card' : `${product.nameEn} showcase preview`)
                    }
                    onError={() => setPreviewFailed(true)}
                    className="w-full h-auto block"
                  />
                  {product.id === 'smart-hotspot-pro' && product.previewImagePath2 && (
                    <img
                      src={product.previewImagePath2}
                      alt={isAr ? 'بطاقة النظام الثاني SMART-HOTSPOT-PRO2' : 'SMART-HOTSPOT-PRO2 showcase card'}
                      className="w-full h-auto block mt-3 border-t border-[#E8B84A]/25"
                    />
                  )}
                  </>
                )}
              </div>
              <p className="px-4 py-2.5 text-xs text-[#A9B7C6] border-t border-[#F5F7FA]/10">
                {isAr
                  ? 'معاينة البطاقة التعريفية الرسمية للخدمة.'
                  : 'Official service promotional card preview.'}
              </p>
              {(product.previewUrl1 || product.previewUrl2) && (
                <div className="px-4 pb-4 flex flex-wrap gap-2">
                  {product.previewUrl1 && (
                    <a
                      href={product.previewUrl1}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors"
                    >
                      {isAr ? 'معاينة النموذج الأول' : 'Preview Model 1'}
                    </a>
                  )}
                  {product.previewUrl2 && (
                    <a
                      href={product.previewUrl2}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold border border-[#E8B84A]/50 text-[#E8B84A] hover:bg-[#E8B84A]/10 transition-colors"
                    >
                      {isAr ? 'معاينة النموذج الثاني' : 'Preview Model 2'}
                    </a>
                  )}
                </div>
              )}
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
                  {channelLabel && (
                    <div className="py-2.5 flex items-center justify-between gap-3">
                      <dt className="text-[#A9B7C6]">
                        {isAr ? 'قناة الإصدار' : 'Release Channel'}
                      </dt>
                      <dd className="text-[#8EC2EA] font-medium text-end">
                        {channelLabel}
                      </dd>
                    </div>
                  )}
                  {product.versionCode !== undefined && (
                    <div className="py-2.5 flex items-center justify-between gap-3">
                      <dt className="text-[#A9B7C6]">
                        {isAr ? 'رقم البناء (versionCode)' : 'Build (versionCode)'}
                      </dt>
                      <dd dir="ltr" className="font-mono tabular-nums text-[#F5F7FA]">
                        {product.versionCode}
                      </dd>
                    </div>
                  )}
                  {formattedSize && (
                    <div className="py-2.5 flex items-center justify-between gap-3">
                      <dt className="text-[#A9B7C6]">
                        {isAr ? 'حجم الملف' : 'File Size'}
                      </dt>
                      <dd dir={isAr ? 'rtl' : 'ltr'} className="font-mono tabular-nums text-[#F5F7FA] text-end">
                        {formattedSize}
                      </dd>
                    </div>
                  )}
                  {product.minAndroid && (
                    <div className="py-2.5 flex items-center justify-between gap-3">
                      <dt className="text-[#A9B7C6]">
                        {isAr ? 'أقل إصدار Android' : 'Min Android'}
                      </dt>
                      <dd dir="ltr" className="font-mono text-[#F5F7FA]">
                        {product.minAndroid}
                      </dd>
                    </div>
                  )}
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
                  {product.sourceNote && (
                    <div className="py-2.5 flex items-center justify-between gap-3">
                      <dt className="text-[#A9B7C6]">
                        {isAr ? 'مصدر الاستضافة' : 'Hosting Source'}
                      </dt>
                      <dd className="text-[#F5F7FA] text-end">
                        {product.sourceNote}
                      </dd>
                    </div>
                  )}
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

              {/* Verified SHA-256 Checksum (shown ONLY when valid) */}
              {normalizedSha256 && (
                <div className="border border-[#F5F7FA]/10 bg-[#080D16] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E8B84A]">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>SHA-256</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCopySha256}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium border border-[#F5F7FA]/15 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors cursor-pointer"
                    >
                      {copiedHash ? (
                        <>
                          <Check className="w-3 h-3 text-[#E8B84A]" aria-hidden="true" />
                          <span className="text-[#E8B84A]">
                            {isAr ? 'تم النسخ' : 'Copied'}
                          </span>
                        </>
                      ) : copyFailed ? (
                        <span className="text-[#F2CD72]">
                          {isAr ? 'تعذّر النسخ' : 'Copy failed'}
                        </span>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" aria-hidden="true" />
                          <span>{isAr ? 'نسخ البصمة' : 'Copy'}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <code dir="ltr" className="block text-[11px] font-mono text-[#A9B7C6] break-all select-all">
                    {normalizedSha256}
                  </code>
                </div>
              )}

              {/* Action Controls (shared ReleaseActions component) */}
              <ReleaseActions
                product={product}
                lang={lang}
                layout="stack"
                showUnavailableWeb={true}
                onSupportClick={onClose}
              />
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

          {/* Collapsible Release Archive (shown ONLY when deduplicated archive entries exist) */}
          {archivedReleases.length > 0 && (
            <div className="pt-6 border-t border-[#F5F7FA]/10">
              <button
                type="button"
                aria-expanded={archiveOpen}
                onClick={() => setArchiveOpen((prev) => !prev)}
                className="flex items-center justify-between w-full text-start text-sm font-semibold text-[#F5F7FA] hover:text-[#E8B84A] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Archive className="w-4 h-4 text-[#E8B84A] shrink-0" aria-hidden="true" />
                  <span>
                    {isAr
                      ? `أرشيف الإصدارات (${archivedReleases.length})`
                      : `Release Archive (${archivedReleases.length})`}
                  </span>
                </span>
                {archiveOpen ? (
                  <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
              </button>

              {archiveOpen && (
                <ol className="mt-4 divide-y divide-[#F5F7FA]/10 border border-[#F5F7FA]/10 bg-[#080D16]">
                  {archivedReleases.map((rel, idx) => {
                    const relSize = formatFileSize(rel.fileSizeMb, lang);
                    const relChannel = formatReleaseChannel(rel.channel, lang);
                    const relCleanUrl = sanitizeDownloadUrl(rel.downloadUrl);
                    const relIsAab =
                      rel.fileFormat === 'AAB' ||
                      Boolean(
                        relCleanUrl &&
                          relCleanUrl.split(/[?#]/)[0].toLowerCase().endsWith('.aab')
                      );
                    const relIsLocal = Boolean(
                      relCleanUrl && isSafeRelativeAssetPath(relCleanUrl)
                    );
                    return (
                      <li
                        key={`${rel.version}-${rel.date}-${idx}`}
                        className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span dir="ltr" className="font-mono font-semibold text-[#E8B84A]">
                            v{rel.version}
                          </span>
                          <span dir="ltr" className="font-mono tabular-nums text-[#A9B7C6]">
                            {rel.date}
                          </span>
                          {relChannel && (
                            <span className="px-1.5 py-0.5 border border-[#123D63] bg-[#123D63]/30 text-[#8EC2EA] rounded-sm text-[10px]">
                              {relChannel}
                            </span>
                          )}
                          {rel.fileFormat && (
                            <span
                              dir="ltr"
                              className="px-1.5 py-0.5 border border-[#F5F7FA]/15 bg-[#0E1522] text-[#F5F7FA] rounded-sm font-mono text-[10px]"
                            >
                              {rel.fileFormat}
                            </span>
                          )}
                          {relSize && (
                            <span dir={isAr ? 'rtl' : 'ltr'} className="font-mono text-[#A9B7C6]">
                              {relSize}
                            </span>
                          )}
                        </div>

                        {relIsAab ? (
                          <span className="px-2 py-1 text-[11px] border border-dashed border-[#F5F7FA]/15 text-[#A9B7C6]">
                            {isAr
                              ? 'AAB (لـ Google Play فقط)'
                              : 'AAB (Play Console only)'}
                          </span>
                        ) : relCleanUrl ? (
                          <a
                            href={relCleanUrl}
                            {...(relIsLocal
                              ? { download: true }
                              : { target: '_blank', rel: 'noopener noreferrer' })}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors whitespace-nowrap"
                          >
                            <Download className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{isAr ? 'تنزيل' : 'Download'}</span>
                          </a>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
