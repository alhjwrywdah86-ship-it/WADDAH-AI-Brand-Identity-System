import { useMemo } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  History,
  Smartphone,
} from 'lucide-react';
import { Language } from '../../data/brandData';
import {
  formatAndroidFormat,
  formatPlatform,
  OFFICIAL_ASSETS,
  RELEASE_STATUS_META,
  StoreProduct,
} from '../../data/products';
import { sanitizeExternalUrl, useProducts } from '../../context/ProductsContext';
import { ItemIcon } from './ItemIcon';
import {
  getCategoryAccent,
  getReleaseStatusBadgeClass,
} from './categoryAccents';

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
    en: 'Bilingual product showcase and launch templates ready under ./brand-assets.',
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
  const { apps, services } = useProducts();

  const latestUpdates = useMemo(() => {
    const entries = apps.flatMap((app) =>
      app.changelog.map((entry, idx) => ({
        key: `${app.id}-${entry.version}-${entry.date}-${idx}`,
        app,
        entry,
      }))
    );
    return entries
      .sort((a, b) => b.entry.date.localeCompare(a.entry.date))
      .slice(0, 8);
  }, [apps]);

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
              ? 'إصدارات التطبيقات وأحدث التحديثات'
              : 'Application Releases & Latest Updates'}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#A9B7C6] leading-relaxed max-w-2xl">
            {isAr
              ? `يجمع هذا المركز حالة التطبيقات الرسمية (${apps.length}) لنظامي Android والويب وسجل أحدث تحديثاتها. أما المنتجات الرقمية والخدمات (${services.length}) فمتاحة للاستعراض في صفحة المتجر.`
              : `This hub tracks the ${apps.length} official Android & Web applications and their recent release notes. Browse the ${services.length} digital products and services in the Store catalog.`}
          </p>
        </div>
      </section>

      {/* Release Cards */}
      <section className="py-12 sm:py-16 bg-[#0A101B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-5">
          {apps.length === 0 ? (
            <div className="border border-[#F5F7FA]/10 bg-[#0E1522] p-10 text-center space-y-2">
              <p className="text-base font-medium text-[#F5F7FA]">
                {isAr
                  ? 'لا توجد تطبيقات مسجلة في مركز التحميل حالياً.'
                  : 'No applications are currently listed in the Download Center.'}
              </p>
              <p className="text-xs text-[#A9B7C6]">
                {isAr
                  ? 'ستظهر التطبيقات هنا فور إضافتها إلى الكتالوج.'
                  : 'Applications will appear here as soon as they are added to the catalog.'}
              </p>
            </div>
          ) : (
            apps.map((product) => {
            const releaseMeta = RELEASE_STATUS_META[product.releaseStatus];
            const accent = getCategoryAccent(product.category);
            const statusBadgeClass = getReleaseStatusBadgeClass(product.releaseStatus);
            const validPlayUrl = sanitizeExternalUrl(product.googlePlayUrl);
            const validApkUrl = sanitizeExternalUrl(product.apkDownloadUrl);
            const validWebUrl = sanitizeExternalUrl(product.webLaunchUrl);
            const playUnavailableReason =
              product.releaseStatus === 'play-store-ready' ||
              product.releaseStatus === 'published'
                ? isAr
                  ? 'يجري التحقق من رابط Google Play الرسمي.'
                  : 'Official Google Play URL verification pending.'
                : product.releaseStatus === 'beta'
                ? isAr
                  ? 'التطبيق في مرحلة الاختبار التجريبي.'
                  : 'Currently in beta testing.'
                : isAr
                ? 'التطبيق قيد التطوير ولم يُنشر بعد.'
                : 'In development; not yet published.';
            const apkUnavailableReason = isAr
              ? 'لم يُرفع ملف تثبيت موقّع بعد.'
              : 'No signed APK / AAB uploaded yet.';
            return (
              <article
                key={product.id}
                className={`border bg-[#0C131F] p-5 sm:p-7 transition-colors ${accent.cardBorder} ${accent.cardHover}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Identity + Info */}
                  <div className="flex items-start gap-4 min-w-0">
                    <ItemIcon
                      product={product}
                      lang={lang}
                      sizeClass="w-12 h-12 sm:w-14 sm:h-14"
                      textSizeClass="text-base sm:text-lg"
                    />

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#A9B7C6]">
                        <span dir="ltr" className="font-mono text-[#E8B84A] tabular-nums">
                          {product.index}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr" className="font-mono">
                          v{product.version}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr" className="font-mono tabular-nums">
                          {product.lastUpdated}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span dir={isAr ? 'rtl' : 'ltr'} className={isAr ? '' : 'font-mono'}>
                          {product.platforms.map((p) => formatPlatform(p, lang)).join(' / ')}
                        </span>
                      </div>

                      <h2 className="mt-1.5 text-lg sm:text-xl font-semibold text-[#F5F7FA]">
                        {isAr ? product.displayTitleAr : product.displayTitleEn}
                      </h2>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 border rounded-sm font-medium whitespace-nowrap ${statusBadgeClass}`}
                        >
                          {isAr ? releaseMeta.labelAr : releaseMeta.labelEn}
                        </span>
                        <span
                          className={`text-[#A9B7C6] text-xs ${isAr ? '' : 'font-mono'}`}
                          dir={isAr ? 'rtl' : 'ltr'}
                        >
                          {formatAndroidFormat(product.androidFormat, lang)}
                        </span>
                        {!validPlayUrl &&
                          (product.releaseStatus === 'published' ||
                            product.releaseStatus === 'play-store-ready') && (
                            <span className="text-[#A9B7C6]/85 text-[11px]">
                              {isAr
                                ? '· رابط المتجر قيد التحقق'
                                : '· Store link pending verification'}
                            </span>
                          )}
                      </div>
                      <p
                        dir="ltr"
                        className="mt-2 inline-flex items-center gap-2 text-xs text-[#A9B7C6]"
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
                  <div className="flex flex-col lg:items-end gap-2 shrink-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {validPlayUrl ? (
                        <a
                          href={validPlayUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/40 hover:border-[#E8B84A] transition-colors whitespace-nowrap"
                        >
                          <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Google Play</span>
                        </a>
                      ) : (
                        <div
                          aria-disabled="true"
                          title={playUnavailableReason}
                          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs border border-dashed border-[#123D63] bg-[#123D63]/15 text-[#A9B7C6] cursor-default select-none whitespace-nowrap"
                        >
                          <Smartphone className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                          <span>
                            {isAr ? 'Google Play — قيد التجهيز' : 'Google Play — Preparing'}
                          </span>
                        </div>
                      )}

                      {validApkUrl ? (
                        <a
                          href={validApkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>APK</span>
                        </a>
                      ) : (
                        <div
                          aria-disabled="true"
                          title={apkUnavailableReason}
                          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs border border-dashed border-[#F5F7FA]/15 bg-[#080D16]/60 text-[#A9B7C6] cursor-default select-none whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                          <span>
                            {isAr ? 'APK / AAB — غير متاح بعد' : 'APK / AAB — Not Available'}
                          </span>
                        </div>
                      )}

                      {validWebUrl && (
                        <a
                          href={validWebUrl}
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
                        <span>{isAr ? 'التفاصيل والسجل' : 'Details & Log'}</span>
                      </button>
                    </div>

                    {(!validPlayUrl || !validApkUrl) && (
                      <p className="text-[11px] text-[#A9B7C6]/80 leading-relaxed max-w-md lg:text-end">
                        {!validPlayUrl && !validApkUrl
                          ? `${playUnavailableReason} ${apkUnavailableReason}`
                          : !validPlayUrl
                          ? playUnavailableReason
                          : apkUnavailableReason}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
            })
          )}
        </div>
      </section>

      {/* Latest Updates Section */}
      <section className="py-14 sm:py-20 border-t border-[#F5F7FA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-medium text-[#E8B84A]">
                <History className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'أحدث التحديثات' : 'Latest Updates'}</span>
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#F5F7FA]">
                {isAr
                  ? `سجل التغييرات عبر التطبيقات (${apps.length})`
                  : `Recent Release Notes (${apps.length} Applications)`}
              </h2>
            </div>
            <p className="text-xs font-mono text-[#A9B7C6] tabular-nums">
              {isAr ? `${latestUpdates.length} تحديثات معروضة` : `${latestUpdates.length} entries shown`}
            </p>
          </div>

          {latestUpdates.length === 0 ? (
            <p className="text-sm text-[#A9B7C6] border border-[#F5F7FA]/10 bg-[#0E1522] p-6">
              {isAr ? 'لا توجد تحديثات مسجلة حالياً.' : 'No updates recorded yet.'}
            </p>
          ) : (
            <div className="divide-y divide-[#F5F7FA]/10 border border-[#F5F7FA]/10 bg-[#0E1522]">
              {latestUpdates.map(({ key, app, entry }) => {
                const notes = isAr ? entry.notesAr : entry.notesEn;
                return (
                  <article key={key} className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start gap-4">
                    <ItemIcon product={app} lang={lang} sizeClass="w-10 h-10" textSizeClass="text-xs" />
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(app)}
                            className="font-semibold text-[#F5F7FA] hover:text-[#E8B84A] transition-colors cursor-pointer"
                          >
                            {isAr ? app.displayTitleAr : app.displayTitleEn}
                          </button>
                          <span className="text-[#F5F7FA]/25" aria-hidden="true">·</span>
                          <span dir="ltr" className="font-mono text-[#E8B84A]">
                            v{entry.version}
                          </span>
                        </div>
                        <span dir="ltr" className="font-mono tabular-nums text-[#A9B7C6]">
                          {entry.date}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-medium text-[#F5F7FA]">
                        {isAr ? entry.titleAr : entry.titleEn}
                      </h3>

                      {notes.length > 0 && (
                        <ul className="space-y-1 text-xs sm:text-sm text-[#A9B7C6] list-disc ps-4">
                          {notes.map((note) => (
                            <li key={note}>{note}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Google Play Readiness Section */}
      <section className="py-14 sm:py-20 border-t border-[#F5F7FA]/10 bg-[#0A101B]">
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
                {isAr ? 'أيقونات الهوية الموثقة' : 'Verified Brand Icon Assets'}
              </h3>
              <p className="mt-1 text-xs text-[#A9B7C6] leading-relaxed">
                {isAr
                  ? 'مستدعاة مباشرة من ./brand-assets/png/ دون تعديل أو إعادة رسم.'
                  : 'Loaded directly from ./brand-assets/png/ without redrawing.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 items-end border border-[#F5F7FA]/10 bg-[#080D16] p-5">
              <div className="flex flex-col items-center gap-2">
                <img
                  src={OFFICIAL_ASSETS.favicon64Png}
                  alt={isAr ? 'أيقونة WADDAH AI مقاس 64 بكسل' : 'WADDAH AI 64px favicon'}
                  className="w-10 h-10 object-contain"
                />
                <span dir="ltr" className="font-mono text-[11px] text-[#A9B7C6]">
                  64 px
                </span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <img
                  src={OFFICIAL_ASSETS.icon192Png}
                  alt={isAr ? 'أيقونة WADDAH AI مقاس 192 بكسل' : 'WADDAH AI 192px icon'}
                  className="w-16 h-16 object-contain"
                />
                <span dir="ltr" className="font-mono text-[11px] text-[#A9B7C6]">
                  192 px
                </span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <img
                  src={OFFICIAL_ASSETS.icon512Png}
                  alt={isAr ? 'أيقونة WADDAH AI مقاس 512 بكسل' : 'WADDAH AI 512px icon'}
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
