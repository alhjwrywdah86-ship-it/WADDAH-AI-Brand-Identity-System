import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Download, ExternalLink, Search } from 'lucide-react';
import { Language } from '../../data/brandData';
import {
  ItemType,
  OFFICIAL_ASSETS,
  PRODUCT_CATEGORIES,
  ProductCategoryId,
  RELEASE_STATUS_META,
  StoreProduct,
  STORE_PRODUCTS,
} from '../../data/products';
import { useProducts } from '../../context/ProductsContext';
import { ItemIcon } from './ItemIcon';
import {
  getCategoryAccent,
  getItemTypeBadgeClass,
  getReleaseStatusBadgeClass,
} from './categoryAccents';

interface StoreCatalogPageProps {
  lang: Language;
  onSelectProduct: (product: StoreProduct) => void;
}

type TypeFilter = 'all' | ItemType;

const LEGACY_SHEET_PRODUCT_IDS = new Set([
  'auto-accounting-inventory-system',
  'smart-ecommerce-tracker-pro',
  'ad-budget-roas-sheet',
  'crm-commission-sales-sheet',
  'ai-ecommerce-toolkit',
  'inventory-net-profit-sheet',
  'ad-budget-planning-template',
]);

function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();
}

export function StoreCatalogPage({ lang, onSelectProduct }: StoreCatalogPageProps) {
  const isAr = lang === 'ar';
  const ForwardIcon = isAr ? ArrowLeft : ArrowRight;
  const { items, apps, services } = useProducts();

  // Build storefront cards from the canonical catalog first, then layer saved
  // edits over them. This prevents stale browser storage from hiding services.
  const catalogItems = useMemo(() => {
    const savedById = new Map(items.map((item) => [item.id, item]));
    const canonical = STORE_PRODUCTS.map((base) => {
      const saved = savedById.get(base.id);
      return saved
        ? { ...base, ...saved, itemType: base.itemType, category: base.category }
        : base;
    });
    const knownIds = new Set(STORE_PRODUCTS.map((item) => item.id));
    const extras = items.filter((item) => !knownIds.has(item.id));
    const withNetworkCards: StoreProduct[] = [];
    for (const product of [...canonical, ...extras]) {
      if (product.id !== 'smart-hotspot-pro') {
        withNetworkCards.push(product);
        continue;
      }
      withNetworkCards.push({
        ...product,
        displayTitleAr: 'نظام الشبكات SMART-HOTSPOT-PRO 1',
        displayTitleEn: 'SMART-HOTSPOT-PRO Network System 1',
        previewUrl2: null,
      });
      if (product.previewUrl2) {
        withNetworkCards.push({
          ...product,
          displayTitleAr: 'نظام الشبكات SMART-HOTSPOT-PRO 2',
          displayTitleEn: 'SMART-HOTSPOT-PRO Network System 2',
          previewUrl1: product.previewUrl2,
          previewUrl2: null,
          previewImagePath: product.previewImagePath2 || product.previewImagePath,
          previewImagePath2: undefined,
        });
      }
    }
    return withNetworkCards;
  }, [items]);

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewCard, setPreviewCard] = useState<StoreProduct | null>(null);

  const scopedItems = useMemo(() => {
    if (typeFilter === 'all') return catalogItems;
    return catalogItems.filter((item) => item.itemType === typeFilter);
  }, [catalogItems, typeFilter]);

  const availableCategories = useMemo(() => {
    const activeCounts = new Map<string, number>();
    for (const item of scopedItems) {
      activeCounts.set(item.category, (activeCounts.get(item.category) ?? 0) + 1);
    }
    return PRODUCT_CATEGORIES.filter((cat) => {
      if (cat.id === 'all' || cat.id === selectedCategory) return true;
      if (typeFilter !== 'all' && cat.scope !== 'all' && cat.scope !== typeFilter) {
        return false;
      }
      return (activeCounts.get(cat.id) ?? 0) > 0;
    });
  }, [scopedItems, typeFilter, selectedCategory]);

  const handleTypeChange = (nextType: TypeFilter) => {
    setTypeFilter(nextType);
    if (nextType === 'all') return;
    const catStillValid = PRODUCT_CATEGORIES.some(
      (c) =>
        c.id === selectedCategory && (c.scope === 'all' || c.scope === nextType)
    );
    if (!catStillValid) {
      setSelectedCategory('all');
    }
  };

  const filteredProducts = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    return scopedItems.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        product.nameAr,
        product.nameEn,
        product.displayTitleAr,
        product.displayTitleEn,
        product.shortDescAr,
        product.shortDescEn,
        product.fullDescriptionAr,
        product.fullDescriptionEn,
        product.audienceAr,
        product.audienceEn,
      ];
      return haystack.some((field) => normalizeSearchText(field).includes(q));
    });
  }, [scopedItems, selectedCategory, searchQuery]);

  const activeCategoryMeta = PRODUCT_CATEGORIES.find(
    (c) => c.id === selectedCategory
  );

  return (
    <main>
      {/* Store Header */}
      <section className="relative isolate overflow-hidden py-14 sm:py-20 border-b border-[#E8B84A]/15 before:pointer-events-none before:absolute before:-top-36 before:start-[-8rem] before:h-[25rem] before:w-[25rem] before:rounded-full before:bg-[#E8B84A]/[0.06] before:blur-3xl">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p
                className={`text-xs font-medium text-[#E8B84A] ${
                  isAr ? '' : 'tracking-[0.2em] uppercase'
                }`}
              >
                {isAr ? 'متجر التطبيقات والمنتجات الرقمية' : 'Official Storefront & Digital Catalog'}
              </p>
              <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F7FA] leading-[1.2] text-balance">
                {isAr ? 'كتالوج منتجات WADDAH AI' : 'WADDAH AI Product Catalog'}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#A9B7C6] leading-relaxed">
                {activeCategoryMeta
                  ? isAr
                    ? activeCategoryMeta.descriptionAr
                    : activeCategoryMeta.descriptionEn
                  : ''}
              </p>
            </div>

            {/* Search Input */}
            <div className="w-full lg:w-80">
              <label htmlFor="store-search" className="sr-only">
                {isAr ? 'ابحث في الكتالوج' : 'Search catalog'}
              </label>
              <div className="relative">
                <Search
                  className={`w-4 h-4 text-[#A9B7C6] absolute top-1/2 -translate-y-1/2 ${
                    isAr ? 'right-3.5' : 'left-3.5'
                  }`}
                  aria-hidden="true"
                />
                <input
                  id="store-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isAr
                      ? 'ابحث عن تطبيق أو شيت أو خدمة...'
                      : 'Search apps, sheets, or services...'
                  }
                  className={`w-full bg-[#0E1522] border border-[#F5F7FA]/15 py-2.5 text-sm text-[#F5F7FA] placeholder:text-[#A9B7C6]/70 focus:outline-none focus:border-[#E8B84A] transition-colors ${
                    isAr ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Primary Type Switcher: Apps vs Digital Products & Services */}
          <div className="mt-8 pb-6 border-b border-[#F5F7FA]/10 flex flex-wrap items-center justify-between gap-4">
            <div
              role="group"
              aria-label={isAr ? 'نوع العنصر' : 'Item type filter'}
              className="grid grid-cols-1 sm:inline-flex w-full sm:w-auto border border-[#F5F7FA]/15 bg-[#0E1522] p-1 gap-1"
            >
              {(
                [
                  {
                    id: 'all' as TypeFilter,
                    ar: `الكل (${catalogItems.length})`,
                    en: `All (${catalogItems.length})`,
                  },
                  {
                    id: 'app' as TypeFilter,
                    ar: `التطبيقات (${apps.length})`,
                    en: `Applications (${apps.length})`,
                  },
                  {
                    id: 'service-product' as TypeFilter,
                    ar: `المنتجات الرقمية والخدمات (${services.length})`,
                    en: `Digital Products & Services (${services.length})`,
                  },
                ]
              ).map((tab) => {
                const isActive = typeFilter === tab.id;
                const activeStyle =
                  tab.id === 'service-product'
                    ? 'bg-[#123D63] text-[#F5F7FA] border border-[#5CA2D6]/55'
                    : tab.id === 'app'
                    ? 'bg-[#E8B84A] text-[#080D16] border border-[#E8B84A]'
                    : 'bg-[#E8B84A] text-[#080D16] border border-[#E8B84A]';
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleTypeChange(tab.id)}
                    className={`px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                      isActive
                        ? activeStyle
                        : 'border-transparent text-[#A9B7C6] hover:text-[#F5F7FA]'
                    }`}
                  >
                    {isAr ? tab.ar : tab.en}
                  </button>
                );
              })}
            </div>

            <p className={`text-xs text-[#A9B7C6] tabular-nums ${isAr ? '' : 'font-mono'}`}>
              {isAr ? (
                <>
                  النتائج:{' '}
                  <span dir="ltr" className="font-mono">
                    {filteredProducts.length}
                  </span>{' '}
                  من{' '}
                  <span dir="ltr" className="font-mono">
                    {items.length}
                  </span>
                </>
              ) : (
                `Showing ${filteredProducts.length} of ${items.length}`
              )}
            </p>
          </div>

          {/* Sub-Category Filter Pills */}
          <div
            role="tablist"
            aria-label={isAr ? 'تصنيفات الكتالوج' : 'Catalog categories'}
            className="mt-5 flex flex-wrap items-center gap-2"
          >
            {availableCategories.map((category) => {
              const isActive = selectedCategory === category.id;
              const accent = getCategoryAccent(category.id);
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap cursor-pointer ${
                    isActive ? accent.pillActive : accent.pillIdle
                  }`}
                >
                  {category.id !== 'all' && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.dot}`}
                      aria-hidden="true"
                    />
                  )}
                  <span>{isAr ? category.labelAr : category.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="py-12 sm:py-16 bg-[#0A101B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          {filteredProducts.length === 0 ? (
            <div className="border border-[#F5F7FA]/10 bg-[#0E1522] p-10 text-center space-y-3">
              <p className="text-base font-medium text-[#F5F7FA]">
                {isAr
                  ? 'لا توجد عناصر مطابقة لمعايير البحث الحالية.'
                  : 'No catalog items match your current filter.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter('all');
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-[#E8B84A] hover:text-[#F0C764] transition-colors cursor-pointer"
              >
                {isAr ? 'إعادة ضبط البحث والتصنيف' : 'Reset filters & search'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProducts.map((product) => {
                const category = PRODUCT_CATEGORIES.find(
                  (c) => c.id === product.category
                );
                const releaseMeta = RELEASE_STATUS_META[product.releaseStatus];
                const accent = getCategoryAccent(product.category);
                const typeBadgeClass = getItemTypeBadgeClass(
                  product.itemType,
                  product.category
                );
                const statusBadgeClass = getReleaseStatusBadgeClass(
                  product.releaseStatus
                );
                const isLegacySheetProduct = LEGACY_SHEET_PRODUCT_IDS.has(product.id);
                const productPrice = isAr ? product.priceLabelAr : product.priceLabelEn;
                const whatsappMessage = `مرحبًا، أرغب في طلب المنتج التالي من متجر WADDAH AI:\n\nالمنتج: ${isAr ? product.displayTitleAr : product.displayTitleEn}\nالسعر: ${productPrice || 'يرجى تزويدي بالسعر'}\n\nأرجو تزويدي بتفاصيل إتمام الطلب والدفع.`;
                const whatsappUrl = `https://wa.me/967739981457?text=${encodeURIComponent(whatsappMessage)}`;
                const typeLabel =
                  product.itemType === 'app'
                    ? isAr
                      ? 'تطبيق'
                      : 'App'
                    : isAr
                    ? 'منتج رقمي / خدمة'
                    : 'Digital / Service';

                return (
                  <article
                    key={`${product.id}-${product.previewUrl1 || 'card'}`}
                    className={`group overflow-hidden rounded-2xl border bg-gradient-to-br from-[#151E2C] to-[#0C131F] flex flex-col shadow-[0_12px_36px_rgba(0,0,0,0.18)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_52px_rgba(0,0,0,0.30)] ${accent.cardBorder} ${accent.cardHover}`}
                  >
                    {/* Header */}
                    <div className="p-6 border-b border-[#F5F7FA]/10 bg-white/[0.015] flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <ItemIcon product={product} lang={lang} sizeClass="w-14 h-14 rounded-xl" textSizeClass="text-lg" />
                        <div className="min-w-0">
                          <h2 className="text-lg sm:text-xl font-semibold text-[#F5F7FA] leading-snug">
                            {isAr ? product.displayTitleAr : product.displayTitleEn}
                          </h2>
                          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2 py-0.5 border rounded-sm font-medium whitespace-nowrap ${typeBadgeClass}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.dot}`}
                                aria-hidden="true"
                              />
                              {typeLabel}
                            </span>
                            <span
                              className={`inline-flex items-center px-2 py-0.5 border rounded-sm font-medium whitespace-nowrap ${statusBadgeClass}`}
                            >
                              {isAr ? releaseMeta.labelAr : releaseMeta.labelEn}
                            </span>
                            <span className="text-[#A9B7C6] ms-1">
                              {category
                                ? isAr
                                  ? category.labelAr
                                  : category.labelEn
                                : product.category}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span dir="ltr" className="font-mono text-xs text-[#E8B84A] tabular-nums shrink-0">
                        {product.index}
                      </span>
                    </div>

                    {/* Original promotional image */}
                    {(product.previewImagePath.includes('alyamani-store/images/') || product.id === 'smart-cv-service' || product.id === 'smart-hotspot-pro') && (
                      <div className="w-full overflow-hidden bg-[#080D16] border-y border-[#E8B84A]/25">
                        <img src={product.previewImagePath} alt={isAr ? product.displayTitleAr : product.displayTitleEn} loading="lazy" className="block w-full h-auto max-h-[560px] object-contain object-center" />
                      </div>
                    )}

                    {/* Product description, legacy tag, price and two actions */}
                    <div className="p-6 flex-1 flex flex-col gap-4">
                      {product.legacyTagAr && (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex px-3 py-1 text-xs font-bold border border-[#E8B84A]/35 bg-[#E8B84A]/10 text-[#E8B84A]">{isAr ? product.legacyTagAr : product.legacyTagEn}</span>
                        </div>
                      )}
                      <p className="text-sm text-[#A9B7C6] leading-relaxed">{isAr ? product.shortDescAr : product.shortDescEn}</p>
                      {productPrice && <div className="text-lg font-extrabold text-[#E8B84A]">{productPrice}</div>}
                      {product.packagesAr && (
                        <div className="grid gap-2">
                          {((isAr ? product.packagesAr : product.packagesEn) || []).map((pack) => (
                            <div key={pack.name} className="border border-[#E8B84A]/25 bg-[#080D16] p-3">
                              <div className="flex justify-between items-center gap-2"><strong className="text-sm text-[#E8B84A]">{pack.name}</strong><span className="font-bold text-[#F5F7FA]">{pack.price}</span></div>
                              <p className="mt-1 text-xs text-[#A9B7C6]">{pack.description}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="mt-auto grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                        {isLegacySheetProduct && product.previewUrl1 && (
                          <a
                            href={`./guide.html?url=${encodeURIComponent(product.previewUrl1)}&title=${encodeURIComponent(isAr ? product.displayTitleAr : product.displayTitleEn)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" aria-hidden="true" />
                            {isAr ? 'معاينة وتجربة مباشرة' : 'Live Preview & Try'}
                          </a>
                        )}
                        {!isLegacySheetProduct && product.id === 'smart-cv-service' && product.previewUrl1 && (
                          <a href={product.previewUrl1} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors">{isAr ? 'معاينة نموذج السيرة الذاتية' : 'Preview CV Template 1'}</a>
                        )}
                        {!isLegacySheetProduct && product.id === 'smart-cv-service' && product.previewUrl2 && (
                          <a href={product.previewUrl2} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold border border-[#E8B84A]/60 text-[#E8B84A] hover:bg-[#E8B84A]/10 transition-colors">{isAr ? 'معاينة النموذج الثاني' : 'Preview CV Template 2'}</a>
                        )}
                        {!isLegacySheetProduct && product.id === 'smart-hotspot-pro' && product.previewUrl1 && (
                          <a href={product.previewUrl1} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors">{isAr ? 'معاينة النظام الأول' : 'Preview System 1'}</a>
                        )}
                        {!isLegacySheetProduct && product.id === 'smart-hotspot-pro' && product.previewUrl2 && (
                          <a href={product.previewUrl2} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold border border-[#E8B84A]/60 text-[#E8B84A] hover:bg-[#E8B84A]/10 transition-colors">{isAr ? 'معاينة النظام الثاني' : 'Preview System 2'}</a>
                        )}
                        {isLegacySheetProduct && (
                          <button type="button" onClick={() => setPreviewCard(product)} className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold border border-[#E8B84A]/60 text-[#E8B84A] hover:bg-[#E8B84A]/10 transition-colors">
                            {isAr ? 'معاينة البطاقة' : 'Preview Product Card'}
                          </button>
                        )}
                      </div>
                      {isLegacySheetProduct && (
                        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-extrabold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors">
                          {isAr ? 'اطلب المنتج الآن عبر الواتساب' : 'Order Now via WhatsApp'}
                        </a>
                      )}
                      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs border-t border-[#F5F7FA]/10 pt-4">
                        <div>
                          <dt className="text-[#A9B7C6]">
                            {isAr ? 'الإصدار' : 'Version'}
                          </dt>
                          <dd
                            dir="ltr"
                            className={`mt-1 font-mono text-[#F5F7FA] ${
                              isAr ? 'text-right' : 'text-left'
                            }`}
                          >
                            {product.version}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#A9B7C6]">
                            {isAr ? 'حالة الإصدار' : 'Status'}
                          </dt>
                          <dd className="mt-1 text-[#E8B84A]">
                            {isAr ? releaseMeta.labelAr : releaseMeta.labelEn}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#A9B7C6]">
                            {isAr ? 'آخر تحديث' : 'Last Updated'}
                          </dt>
                          <dd
                            dir="ltr"
                            className={`mt-1 font-mono tabular-nums text-[#F5F7FA] ${
                              isAr ? 'text-right' : 'text-left'
                            }`}
                          >
                            {product.lastUpdated}
                          </dd>
                        </div>
                      </dl>

                      {product.itemType === 'app' && (
                        <div
                          className="flex flex-wrap items-center gap-2 border-t border-[#F5F7FA]/10 pt-4"
                          aria-label={isAr ? 'روابط تشغيل التطبيق وتنزيله' : 'App launch and download links'}
                        >
                          {product.webLaunchUrl && (
                            <a
                              href={product.webLaunchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{isAr ? 'تشغيل نسخة الويب' : 'Launch Web App'}</span>
                            </a>
                          )}
                          {product.apkDownloadUrl && (
                            <a
                              href={product.apkDownloadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#F5F7FA]/25 text-[#F5F7FA] hover:border-[#E8B84A] hover:text-[#E8B84A] transition-colors"
                            >
                              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{isAr ? 'تنزيل الحزمة (APK)' : 'Download APK'}</span>
                            </a>
                          )}
                        </div>
                      )}

                      {/* Endorsement + CTA */}
                      <div className="mt-auto pt-4 border-t border-[#F5F7FA]/10 flex flex-wrap items-center justify-between gap-4">
                        <div dir="ltr" className="inline-flex items-center gap-2 text-xs text-[#A9B7C6]">
                          <img
                            src={OFFICIAL_ASSETS.monogramDark}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="w-3.5 h-3.5 object-contain shrink-0"
                          />
                          <span>{product.endorsement}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>{isAr ? 'التفاصيل والتحديثات' : 'Details & Updates'}</span>
                          <ForwardIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      {previewCard && LEGACY_SHEET_PRODUCT_IDS.has(previewCard.id) && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#080D16]/90 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="product-card-preview-title" onClick={() => setPreviewCard(null)}>
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto border border-[#E8B84A]/60 bg-[#0C131F] p-5 sm:p-7" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setPreviewCard(null)} aria-label={isAr ? 'إغلاق' : 'Close'} className="absolute top-3 end-3 z-10 w-9 h-9 border border-white/20 text-white text-xl">×</button>
            <img src={previewCard.previewImagePath} alt={isAr ? previewCard.displayTitleAr : previewCard.displayTitleEn} loading="lazy" decoding="async" className="w-full max-h-[340px] object-contain bg-[#080D16] mb-5" />
            <h2 id="product-card-preview-title" className="text-xl font-bold text-[#E8B84A]">{isAr ? previewCard.displayTitleAr : previewCard.displayTitleEn}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A9B7C6]">{isAr ? (previewCard.previewDescriptionAr || previewCard.shortDescAr) : (previewCard.previewDescriptionEn || previewCard.shortDescEn)}</p>
            <p className="mt-4 text-xl font-extrabold text-[#E8B84A]">{isAr ? previewCard.priceLabelAr : previewCard.priceLabelEn}</p>
            {LEGACY_SHEET_PRODUCT_IDS.has(previewCard.id) && <a href={`https://wa.me/967739981457?text=${encodeURIComponent(`مرحبًا، أرغب في طلب المنتج التالي من متجر WADDAH AI:\n\nالمنتج: ${isAr ? previewCard.displayTitleAr : previewCard.displayTitleEn}\nالسعر: ${isAr ? previewCard.priceLabelAr : previewCard.priceLabelEn}\n\nأرجو تزويدي بتفاصيل إتمام الطلب والدفع.`)}`} target="_blank" rel="noopener noreferrer" className="mt-5 flex w-full items-center justify-center bg-[#E8B84A] px-4 py-3 text-sm font-extrabold text-[#080D16] hover:bg-[#F0C764]">{isAr ? 'اطلب المنتج الآن عبر الواتساب' : 'Order Now via WhatsApp'}</a>}
          </div>
        </div>
      )}
      </section>
    </main>
  );
}
