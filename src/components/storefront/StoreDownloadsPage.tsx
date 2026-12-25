import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  History,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Language } from '../../data/brandData';
import {
  formatAndroidFormat,
  formatPlatform,
  ItemType,
  OFFICIAL_ASSETS,
  ProductRelease,
  RELEASE_STATUS_META,
  StoreProduct,
} from '../../data/products';
import { sanitizeDownloadUrl, useProducts } from '../../context/ProductsContext';
import { copyToClipboard } from '../../utils/clipboard';
import {
  compareVersions,
  formatFileSize,
  formatReleaseChannel,
  isHttpsUrl,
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

interface StoreDownloadsPageProps {
  lang: Language;
  onSelectProduct: (product: StoreProduct) => void;
}

type TypeFilter = 'all' | ItemType;
type StatusFilter = 'all' | 'available' | 'beta' | 'in-development';

const UPDATES_PAGE_SIZE = 8;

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

function isAabRelease(rel: ProductRelease): boolean {
  if (rel.fileFormat === 'AAB') return true;
  if (!rel.downloadUrl) return false;
  const clean = rel.downloadUrl.split(/[?#]/)[0].toLowerCase();
  return clean.endsWith('.aab');
}

function getArchivedReleases(
  product: StoreProduct,
  activeApkUrl: string | null,
  activeDigitalUrl: string | null
): ProductRelease[] {
  if (!Array.isArray(product.releases) || product.releases.length === 0) return [];
  const activeUrls = new Set(
    [activeApkUrl, activeDigitalUrl].filter((u): u is string => Boolean(u))
  );
  return [...product.releases]
    .sort((a, b) => {
      const dateCmp = b.date.localeCompare(a.date);
      if (dateCmp !== 0) return dateCmp;
      return compareVersions(b.version, a.version);
    })
    .filter((rel) => {
      const cleanUrl = sanitizeDownloadUrl(rel.downloadUrl);
      // Do not duplicate the active current release link inside the archive
      if (rel.version === product.version && cleanUrl && activeUrls.has(cleanUrl)) {
        return false;
      }
      if (cleanUrl && activeUrls.has(cleanUrl)) {
        return false;
      }
      return true;
    });
}

function matchesStatusFilter(product: StoreProduct, statusFilter: StatusFilter, hasLiveLink: boolean): boolean {
  if (statusFilter === 'all') return true;
  if (statusFilter === 'available') {
    return (
      product.releaseStatus === 'published' ||
      product.releaseStatus === 'web-live' ||
      product.releaseStatus === 'play-store-ready' ||
      hasLiveLink
    );
  }
  if (statusFilter === 'beta') {
    return product.releaseStatus === 'beta' || product.channel === 'beta';
  }
  return product.releaseStatus === 'in-development';
}

export function StoreDownloadsPage({
  lang,
  onSelectProduct,
}: StoreDownloadsPageProps) {
  const isAr = lang === 'ar';
  const { items, apps, services } = useProducts();

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [expandedArchives, setExpandedArchives] = useState<Record<string, boolean>>({});
  const [copiedHashKey, setCopiedHashKey] = useState<string | null>(null);
  const [copyFailedKey, setCopyFailedKey] = useState<string | null>(null);
  const [updatesProductFilter, setUpdatesProductFilter] = useState<string>('all');
  const [visibleUpdatesCount, setVisibleUpdatesCount] = useState<number>(UPDATES_PAGE_SIZE);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopySha256 = async (key: string, hash: string) => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    const ok = await copyToClipboard(hash.trim().toLowerCase());
    if (ok) {
      setCopyFailedKey(null);
      setCopiedHashKey(key);
    } else {
      setCopiedHashKey(null);
      setCopyFailedKey(key);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedHashKey(null);
      setCopyFailedKey(null);
      copyTimerRef.current = null;
    }, 2400);
  };

  const toggleArchive = (id: string) => {
    setExpandedArchives((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Precompute resolved action states once per product list/language
  const resolvedMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof resolveProductReleaseActions>>();
    for (const item of items) {
      map.set(item.id, resolveProductReleaseActions(item, lang));
    }
    return map;
  }, [items, lang]);

  // Dynamic statistics computed strictly from actual catalog records
  const stats = useMemo(() => {
    let availableApps = 0;
    let betaApps = 0;
    for (const app of apps) {
      const res = resolvedMap.get(app.id);
      if (res && (res.validPlayUrl || res.validApkUrl || res.validWebUrl)) {
        availableApps++;
      }
      if (app.releaseStatus === 'beta' || app.channel === 'beta') {
        betaApps++;
      }
    }
    return {
      totalApps: apps.length,
      availableApps,
      betaApps,
      totalServices: services.length,
    };
  }, [apps, services, resolvedMap]);

  // Filtered products (tabs + status + search combined)
  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.itemType !== typeFilter) return false;
      const res = resolvedMap.get(item.id);
      const hasLiveLink = Boolean(
        res && (res.validPlayUrl || res.validApkUrl || res.validDigitalUrl || res.validWebUrl)
      );
      if (!matchesStatusFilter(item, statusFilter, hasLiveLink)) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        item.id,
        item.nameAr,
        item.nameEn,
        item.displayTitleAr,
        item.displayTitleEn,
        item.shortDescAr,
        item.shortDescEn,
        item.version,
        item.androidFormat,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [items, typeFilter, statusFilter, query, resolvedMap]);

  // Products that have real changelog entries (for the filter dropdown)
  const productsWithChangelog = useMemo(
    () => items.filter((item) => item.changelog.length > 0),
    [items]
  );

  // Unified changelog across apps & digital products
  const allUpdates = useMemo(() => {
    const source =
      updatesProductFilter === 'all'
        ? productsWithChangelog
        : productsWithChangelog.filter((item) => item.id === updatesProductFilter);
    return source
      .flatMap((product) =>
        product.changelog.map((entry, idx) => ({
          key: `${product.id}-${entry.version}-${entry.date}-${idx}`,
          product,
          entry,
        }))
      )
      .sort((a, b) => {
        const dateCmp = b.entry.date.localeCompare(a.entry.date);
        if (dateCmp !== 0) return dateCmp;
        return compareVersions(b.entry.version, a.entry.version);
      });
  }, [productsWithChangelog, updatesProductFilter]);

  const visibleUpdates = allUpdates.slice(0, visibleUpdatesCount);
  const hasMoreUpdates = allUpdates.length > visibleUpdatesCount;

  const hasActiveFilters =
    typeFilter !== 'all' || statusFilter !== 'all' || query.trim() !== '';

  const resetFilters = () => {
    setTypeFilter('all');
    setStatusFilter('all');
    setQuery('');
  };

  const typeTabs: Array<{ id: TypeFilter; labelAr: string; labelEn: string; count: number }> = [
    { id: 'all', labelAr: 'الكل', labelEn: 'All', count: items.length },
    { id: 'app', labelAr: 'التطبيقات', labelEn: 'Applications', count: apps.length },
    {
      id: 'service-product',
      labelAr: 'المنتجات الرقمية والخدمات',
      labelEn: 'Digital Products & Services',
      count: services.length,
    },
  ];

  const statusOptions: Array<{ id: StatusFilter; labelAr: string; labelEn: string }> = [
    { id: 'all', labelAr: 'كل الحالات', labelEn: 'All Statuses' },
    { id: 'available', labelAr: 'متاح', labelEn: 'Available' },
    { id: 'beta', labelAr: 'تجريبي', labelEn: 'Beta' },
    { id: 'in-development', labelAr: 'قيد التطوير', labelEn: 'In Development' },
  ];

  return (
    <main>
      {/* Header + Dynamic Statistics Strip */}
      <section className="py-12 sm:py-16 border-b border-[#F5F7FA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <p
            className={`text-xs font-medium text-[#E8B84A] ${
              isAr ? '' : 'tracking-[0.2em] uppercase'
            }`}
          >
            {isAr ? 'مركز التحميل والتحديثات' : 'Download Center & Update Hub'}
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F7FA] leading-tight max-w-3xl">
            {isAr
              ? 'إصدارات التطبيقات والمنتجات الرقمية والتحديثات'
              : 'Releases, Digital Downloads & Latest Updates'}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#A9B7C6] leading-relaxed max-w-2xl">
            {isAr
              ? 'المركز الموحّد لمتابعة حالة التطبيقات والمنتجات الرقمية والخدمات الرسمية وسجل إصداراتها، مع إظهار روابط التنزيل وبصمات التحقق فور توفرها فعلياً فقط.'
              : 'Unified hub tracking official applications, digital products, and services with verified release links, checksums, and release notes strictly when published.'}
          </p>

          {/* 4-Column Dynamic Statistics Strip */}
          <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 border border-[#F5F7FA]/10 bg-[#0E1522]">
            {[
              {
                value: stats.totalApps,
                labelAr: 'إجمالي التطبيقات',
                labelEn: 'Total Applications',
                accent: false,
              },
              {
                value: stats.availableApps,
                labelAr: 'تطبيقات متاحة فعلياً',
                labelEn: 'Live Applications',
                accent: stats.availableApps > 0,
              },
              {
                value: stats.betaApps,
                labelAr: 'نسخ تجريبية (Beta)',
                labelEn: 'Beta Releases',
                accent: false,
              },
              {
                value: stats.totalServices,
                labelAr: 'المنتجات الرقمية والخدمات',
                labelEn: 'Digital Products & Services',
                accent: false,
              },
            ].map((stat, idx) => (
              <div
                key={stat.labelEn}
                className={`p-4 sm:p-6 ${
                  idx % 2 === 1 ? 'border-s border-[#F5F7FA]/10' : ''
                } ${idx >= 2 ? 'border-t lg:border-t-0 lg:border-s border-[#F5F7FA]/10' : ''}`}
              >
                <p
                  dir="ltr"
                  className={`text-2xl sm:text-3xl font-semibold font-mono tabular-nums ${
                    stat.accent ? 'text-[#E8B84A]' : 'text-[#F5F7FA]'
                  } ${isAr ? 'text-right' : 'text-left'}`}
                >
                  {String(stat.value).padStart(2, '0')}
                </p>
                <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#A9B7C6]">
                  {isAr ? stat.labelAr : stat.labelEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tabs, Search, Status Filter + Release Cards */}
      <section className="py-10 sm:py-16 bg-[#0A101B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
          {/* Controls Bar */}
          <div className="space-y-4 border-b border-[#F5F7FA]/10 pb-6">
            {/* Type Tabs */}
            <div
              role="tablist"
              aria-label={isAr ? 'تصفية حسب نوع العنصر' : 'Filter by item type'}
              className="flex flex-wrap items-center gap-2"
            >
              {typeTabs.map((tab) => {
                const active = typeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTypeFilter(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#E8B84A] text-[#080D16] border-[#E8B84A] font-semibold'
                        : 'bg-[#0E1522] text-[#A9B7C6] border-[#F5F7FA]/15 hover:border-[#E8B84A]/50 hover:text-[#F5F7FA]'
                    }`}
                  >
                    <span>{isAr ? tab.labelAr : tab.labelEn}</span>
                    <span
                      dir="ltr"
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-[#080D16]/80' : 'text-[#E8B84A]'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search + Status Filter */}
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#A9B7C6] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    isAr
                      ? 'ابحث بالاسم أو رقم الإصدار أو الصيغة…'
                      : 'Search by name, version, or format…'
                  }
                  aria-label={
                    isAr
                      ? 'البحث في مركز التحميل'
                      : 'Search Download Center'
                  }
                  className="w-full bg-[#0E1522] border border-[#F5F7FA]/15 ps-10 pe-9 py-2.5 text-sm text-[#F5F7FA] placeholder:text-[#A9B7C6]/60 focus:outline-none focus:border-[#E8B84A]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                    className="absolute top-1/2 -translate-y-1/2 end-3 text-[#A9B7C6] hover:text-[#F5F7FA] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {statusOptions.map((opt) => {
                  const active = statusFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStatusFilter(opt.id)}
                      className={`px-3 py-2 text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'border-[#E8B84A]/70 bg-[#123D63] text-[#F5F7FA]'
                          : 'border-[#F5F7FA]/12 bg-[#0E1522] text-[#A9B7C6] hover:border-[#E8B84A]/40 hover:text-[#F5F7FA]'
                      }`}
                    >
                      {isAr ? opt.labelAr : opt.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A9B7C6]">
              <span>
                {isAr ? (
                  <>
                    النتائج المعروضة:{' '}
                    <span dir="ltr" className="font-mono tabular-nums text-[#E8B84A]">
                      {filteredItems.length}
                    </span>{' '}
                    من{' '}
                    <span dir="ltr" className="font-mono tabular-nums">
                      {items.length}
                    </span>
                  </>
                ) : (
                  `Showing ${filteredItems.length} of ${items.length} items`
                )}
              </span>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-[#E8B84A] hover:text-[#F0C764] transition-colors cursor-pointer"
                >
                  {isAr ? 'إعادة ضبط التصفية والبحث' : 'Reset filters & search'}
                </button>
              )}
            </div>
          </div>

          {/* Cards List */}
          <div className="space-y-5">
            {filteredItems.length === 0 ? (
              <div className="border border-[#F5F7FA]/10 bg-[#0E1522] p-10 text-center space-y-3">
                <p className="text-base font-medium text-[#F5F7FA]">
                  {isAr
                    ? 'لا توجد نتائج مطابقة للبحث أو التصفية الحالية.'
                    : 'No items match the current search or filter.'}
                </p>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors cursor-pointer"
                  >
                    {isAr ? 'عرض جميع العناصر' : 'Show all items'}
                  </button>
                ) : (
                  <p className="text-xs text-[#A9B7C6]">
                    {isAr
                      ? 'ستظهر العناصر هنا فور إضافتها إلى الكتالوج.'
                      : 'Items will appear here as soon as they are added to the catalog.'}
                  </p>
                )}
              </div>
            ) : (
              filteredItems.map((product) => {
                const isApp = product.itemType === 'app';
                const releaseMeta = RELEASE_STATUS_META[product.releaseStatus];
                const accent = getCategoryAccent(product.category);
                const statusBadgeClass = getReleaseStatusBadgeClass(product.releaseStatus);
                const typeBadgeClass = getItemTypeBadgeClass(product.itemType, product.category);
                const resolved =
                  resolvedMap.get(product.id) ?? resolveProductReleaseActions(product, lang);

                const channelLabel = formatReleaseChannel(product.channel, lang);
                const formattedSize = formatFileSize(product.fileSizeMb, lang);
                const hasSha256 = Boolean(product.sha256 && isValidSha256(product.sha256));
                const normalizedSha256 = hasSha256
                  ? product.sha256!.trim().toLowerCase()
                  : null;
                const shaKey = `product-${product.id}`;
                const archiveReleases = getArchivedReleases(
                  product,
                  resolved.validApkUrl,
                  resolved.validDigitalUrl
                );
                const isArchiveOpen = Boolean(expandedArchives[product.id]);

                return (
                  <article
                    key={product.id}
                    className={`border bg-[#0C131F] p-5 sm:p-7 transition-colors ${accent.cardBorder} ${accent.cardHover}`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                      {/* Identity + Metadata */}
                      <div className="flex items-start gap-4 min-w-0 flex-1">
                        <ItemIcon
                          product={product}
                          lang={lang}
                          sizeClass="w-12 h-12 sm:w-14 sm:h-14"
                          textSizeClass="text-base sm:text-lg"
                        />

                        <div className="min-w-0 flex-1">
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
                              className={`inline-flex items-center gap-1.5 px-2 py-0.5 border rounded-sm font-medium whitespace-nowrap ${typeBadgeClass}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.dot}`}
                                aria-hidden="true"
                              />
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
                            {channelLabel && (
                              <span className="inline-flex items-center px-2 py-0.5 border border-[#123D63] bg-[#123D63]/30 text-[#8EC2EA] rounded-sm font-medium whitespace-nowrap">
                                {channelLabel}
                              </span>
                            )}
                            <span
                              className={`text-[#A9B7C6] text-xs ${isAr ? '' : 'font-mono'}`}
                              dir={isAr ? 'rtl' : 'ltr'}
                            >
                              {formatAndroidFormat(product.androidFormat, lang)}
                            </span>
                            {isApp &&
                              !resolved.validPlayUrl &&
                              (product.releaseStatus === 'published' ||
                                product.releaseStatus === 'play-store-ready') && (
                                <span className="text-[#A9B7C6]/85 text-[11px]">
                                  {isAr
                                    ? '· رابط المتجر قيد التحقق'
                                    : '· Store link pending verification'}
                                </span>
                              )}
                          </div>

                          {/* Optional Technical Metadata (rendered strictly when present) */}
                          {(product.versionCode !== undefined ||
                            formattedSize ||
                            product.minAndroid) && (
                            <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#A9B7C6]">
                              {product.versionCode !== undefined && (
                                <div className="inline-flex items-center gap-1.5">
                                  <dt className="text-[#A9B7C6]/80">
                                    {isAr ? 'رقم البناء:' : 'Build:'}
                                  </dt>
                                  <dd dir="ltr" className="font-mono tabular-nums text-[#F5F7FA]">
                                    {product.versionCode}
                                  </dd>
                                </div>
                              )}
                              {formattedSize && (
                                <div className="inline-flex items-center gap-1.5">
                                  <dt className="text-[#A9B7C6]/80">
                                    {isAr ? 'الحجم:' : 'Size:'}
                                  </dt>
                                  <dd dir={isAr ? 'rtl' : 'ltr'} className="font-mono tabular-nums text-[#F5F7FA]">
                                    {formattedSize}
                                  </dd>
                                </div>
                              )}
                              {product.minAndroid && (
                                <div className="inline-flex items-center gap-1.5">
                                  <dt className="text-[#A9B7C6]/80">
                                    {isAr ? 'أقل إصدار Android:' : 'Min Android:'}
                                  </dt>
                                  <dd dir="ltr" className="font-mono text-[#F5F7FA]">
                                    {product.minAndroid}
                                  </dd>
                                </div>
                              )}
                            </dl>
                          )}

                          <p
                            dir="ltr"
                            className="mt-2.5 inline-flex items-center gap-2 text-xs text-[#A9B7C6]"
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

                      {/* Release Action Controls (shared ReleaseActions) */}
                      <ReleaseActions
                        product={product}
                        lang={lang}
                        layout="row"
                        showUnavailableWeb={false}
                        extraAction={
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#F5F7FA]/15 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <span>{isAr ? 'التفاصيل والسجل' : 'Details & Log'}</span>
                          </button>
                        }
                      />
                    </div>

                    {/* Verified SHA-256 Checksum Row (shown ONLY when valid) */}
                    {normalizedSha256 && (
                      <div className="mt-5 pt-4 border-t border-[#F5F7FA]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start sm:items-center gap-2 min-w-0">
                          <ShieldCheck
                            className="w-4 h-4 text-[#E8B84A] shrink-0 mt-0.5 sm:mt-0"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <span className="text-[11px] font-medium text-[#A9B7C6] me-2">
                              SHA-256:
                            </span>
                            <code
                              dir="ltr"
                              className="text-[11px] font-mono text-[#F5F7FA] break-all select-all"
                            >
                              {normalizedSha256}
                            </code>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopySha256(shaKey, normalizedSha256)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-medium border border-[#F5F7FA]/15 bg-[#080D16] text-[#F5F7FA] hover:border-[#E8B84A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedHashKey === shaKey ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#E8B84A]" aria-hidden="true" />
                              <span className="text-[#E8B84A]">
                                {isAr ? 'تم النسخ' : 'Copied'}
                              </span>
                            </>
                          ) : copyFailedKey === shaKey ? (
                            <span className="text-[#F2CD72]">
                              {isAr ? 'تعذّر النسخ' : 'Copy failed'}
                            </span>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{isAr ? 'نسخ البصمة' : 'Copy SHA-256'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Collapsible Previous Releases Archive (shown ONLY when archive entries exist) */}
                    {archiveReleases.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-[#F5F7FA]/10">
                        <button
                          type="button"
                          aria-expanded={isArchiveOpen}
                          onClick={() => toggleArchive(product.id)}
                          className="inline-flex items-center gap-2 text-xs font-medium text-[#A9B7C6] hover:text-[#E8B84A] transition-colors cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5 text-[#E8B84A] shrink-0" aria-hidden="true" />
                          <span>
                            {isAr
                              ? `أرشيف الإصدارات (${archiveReleases.length})`
                              : `Release Archive (${archiveReleases.length})`}
                          </span>
                          {isArchiveOpen ? (
                            <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                        </button>

                        {isArchiveOpen && (
                          <ol className="mt-3 divide-y divide-[#F5F7FA]/10 border border-[#F5F7FA]/10 bg-[#080D16]">
                            {archiveReleases.map((rel, idx) => {
                              const relSize = formatFileSize(rel.fileSizeMb, lang);
                              const relChannel = formatReleaseChannel(rel.channel, lang);
                              const relIsAab = isAabRelease(rel);
                              const relUrl = sanitizeDownloadUrl(rel.downloadUrl);
                              const relIsLocal = Boolean(
                                relUrl && isSafeRelativeAssetPath(relUrl)
                              );
                              const relIsInsecure = Boolean(
                                relUrl && !relIsLocal && !isHttpsUrl(relUrl)
                              );
                              const relShaValid = Boolean(rel.sha256 && isValidSha256(rel.sha256));
                              const relShaKey = `rel-${product.id}-${rel.version}-${idx}`;
                              const relNotes = isAr ? rel.notesAr : rel.notesEn;

                              return (
                                <li
                                  key={`${rel.version}-${rel.date}-${idx}`}
                                  className="p-4 flex flex-col gap-2.5 text-xs"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-3">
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
                                      {rel.minAndroid && (
                                        <span dir="ltr" className="font-mono text-[#A9B7C6]">
                                          Android {rel.minAndroid}
                                        </span>
                                      )}
                                    </div>

                                    {relIsAab ? (
                                      <span className="px-2.5 py-1 text-[11px] border border-dashed border-[#F5F7FA]/15 text-[#A9B7C6]">
                                        {isAr
                                          ? 'حزمة AAB (لـ Google Play فقط)'
                                          : 'AAB (Google Play Console only)'}
                                      </span>
                                    ) : relUrl ? (
                                      <a
                                        href={relUrl}
                                        {...(relIsLocal
                                          ? { download: true }
                                          : { target: '_blank', rel: 'noopener noreferrer' })}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors whitespace-nowrap"
                                      >
                                        <Download className="w-3 h-3 shrink-0" aria-hidden="true" />
                                        <span>
                                          {rel.fileFormat
                                            ? isAr
                                              ? `تنزيل ${rel.fileFormat}`
                                              : `Download ${rel.fileFormat}`
                                            : isAr
                                            ? 'تنزيل'
                                            : 'Download'}
                                        </span>
                                      </a>
                                    ) : null}
                                  </div>

                                  {relIsInsecure && (
                                    <p className="text-[11px] text-[#F2CD72]">
                                      {isAr
                                        ? 'تنبيه أمان: هذا الرابط يستخدم HTTP غير مشفر.'
                                        : 'Security note: this link uses unencrypted HTTP.'}
                                    </p>
                                  )}

                                  {relShaValid && (
                                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#A9B7C6]">
                                      <span className="font-medium">SHA-256:</span>
                                      <code dir="ltr" className="font-mono text-[#F5F7FA] break-all">
                                        {rel.sha256!.trim().toLowerCase()}
                                      </code>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleCopySha256(relShaKey, rel.sha256!)
                                        }
                                        className="inline-flex items-center gap-1 px-2 py-0.5 border border-[#F5F7FA]/15 text-[#F5F7FA] hover:border-[#E8B84A] cursor-pointer"
                                      >
                                        {copiedHashKey === relShaKey ? (
                                          <span className="text-[#E8B84A]">
                                            {isAr ? 'تم النسخ' : 'Copied'}
                                          </span>
                                        ) : (
                                          <span>{isAr ? 'نسخ' : 'Copy'}</span>
                                        )}
                                      </button>
                                    </div>
                                  )}

                                  {relNotes && relNotes.length > 0 && (
                                    <ul className="list-disc ps-4 space-y-0.5 text-[#A9B7C6]">
                                      {relNotes.map((n) => (
                                        <li key={n}>{n}</li>
                                      ))}
                                    </ul>
                                  )}
                                </li>
                              );
                            })}
                          </ol>
                        )}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Comprehensive Latest Updates Section */}
      <section className="py-14 sm:py-20 border-t border-[#F5F7FA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-medium text-[#E8B84A]">
                <History className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'سجل التحديثات الشامل' : 'Unified Changelog'}</span>
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#F5F7FA]">
                {isAr
                  ? `سجل التغييرات عبر المنظومة (${productsWithChangelog.length})`
                  : `Ecosystem Release Notes (${productsWithChangelog.length} Items)`}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {productsWithChangelog.length > 0 && (
                <label className="inline-flex items-center gap-2 text-xs text-[#A9B7C6]">
                  <span>{isAr ? 'تصفية بالمنتج:' : 'Filter by item:'}</span>
                  <select
                    value={updatesProductFilter}
                    onChange={(e) => {
                      setUpdatesProductFilter(e.target.value);
                      setVisibleUpdatesCount(UPDATES_PAGE_SIZE);
                    }}
                    className="bg-[#0E1522] border border-[#F5F7FA]/15 px-3 py-1.5 text-xs text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                  >
                    <option value="all">
                      {isAr ? 'جميع المنتجات' : 'All products'}
                    </option>
                    {productsWithChangelog.map((p) => (
                      <option key={p.id} value={p.id}>
                        {isAr ? p.displayTitleAr : p.displayTitleEn}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <p className="text-xs font-mono text-[#A9B7C6] tabular-nums">
                {isAr
                  ? `${visibleUpdates.length} من ${allUpdates.length}`
                  : `${visibleUpdates.length} of ${allUpdates.length}`}
              </p>
            </div>
          </div>

          {visibleUpdates.length === 0 ? (
            <p className="text-sm text-[#A9B7C6] border border-[#F5F7FA]/10 bg-[#0E1522] p-6">
              {isAr ? 'لا توجد تحديثات مسجلة حالياً.' : 'No updates recorded yet.'}
            </p>
          ) : (
            <div className="space-y-4">
              <div className="divide-y divide-[#F5F7FA]/10 border border-[#F5F7FA]/10 bg-[#0E1522]">
                {visibleUpdates.map(({ key, product, entry }) => {
                  const notes = isAr ? entry.notesAr : entry.notesEn;
                  return (
                    <article
                      key={key}
                      className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start gap-4"
                    >
                      <ItemIcon
                        product={product}
                        lang={lang}
                        sizeClass="w-10 h-10"
                        textSizeClass="text-xs"
                      />
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectProduct(product)}
                              className="font-semibold text-[#F5F7FA] hover:text-[#E8B84A] transition-colors cursor-pointer"
                            >
                              {isAr ? product.displayTitleAr : product.displayTitleEn}
                            </button>
                            <span className="text-[#F5F7FA]/25" aria-hidden="true">·</span>
                            <span dir="ltr" className="font-mono text-[#E8B84A]">
                              v{entry.version}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 border border-[#F5F7FA]/10 bg-[#080D16] text-[#A9B7C6] rounded-sm">
                              {product.itemType === 'app'
                                ? isAr
                                  ? 'تطبيق'
                                  : 'App'
                                : isAr
                                ? 'منتج رقمي / خدمة'
                                : 'Digital / Service'}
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

              {(hasMoreUpdates || visibleUpdatesCount > UPDATES_PAGE_SIZE) && (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {hasMoreUpdates && (
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleUpdatesCount((prev) => prev + UPDATES_PAGE_SIZE)
                      }
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/40 hover:border-[#E8B84A] transition-colors cursor-pointer"
                    >
                      <span>
                        {isAr
                          ? `عرض المزيد (${allUpdates.length - visibleUpdates.length} متبقية)`
                          : `Show More (${allUpdates.length - visibleUpdates.length} remaining)`}
                      </span>
                    </button>
                  )}
                  {visibleUpdatesCount > UPDATES_PAGE_SIZE && (
                    <button
                      type="button"
                      onClick={() => setVisibleUpdatesCount(UPDATES_PAGE_SIZE)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/15 text-[#A9B7C6] hover:text-[#F5F7FA] hover:border-[#E8B84A] transition-colors cursor-pointer"
                    >
                      <span>{isAr ? 'إظهار الأحدث فقط' : 'Show Latest Only'}</span>
                    </button>
                  )}
                </div>
              )}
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
