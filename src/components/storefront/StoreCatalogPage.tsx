import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { Language } from '../../data/brandData';
import {
  OFFICIAL_ASSETS,
  PRODUCT_CATEGORIES,
  ProductCategoryId,
  STORE_PRODUCTS,
  StoreProduct,
} from '../../data/products';

interface StoreCatalogPageProps {
  lang: Language;
  onSelectProduct: (product: StoreProduct) => void;
}

export function StoreCatalogPage({ lang, onSelectProduct }: StoreCatalogPageProps) {
  const isAr = lang === 'ar';
  const ForwardIcon = isAr ? ArrowLeft : ArrowRight;
  const [selectedCategory, setSelectedCategory] = useState<ProductCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STORE_PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        product.nameAr.toLowerCase().includes(q) ||
        product.nameEn.toLowerCase().includes(q) ||
        product.displayTitleAr.toLowerCase().includes(q) ||
        product.displayTitleEn.toLowerCase().includes(q) ||
        product.shortDescAr.toLowerCase().includes(q) ||
        product.shortDescEn.toLowerCase().includes(q) ||
        product.audienceAr.toLowerCase().includes(q) ||
        product.audienceEn.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const activeCategoryMeta = PRODUCT_CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <main>
      {/* Store Header */}
      <section className="py-12 sm:py-16 border-b border-[#F5F7FA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p
                className={`text-xs font-medium text-[#E8B84A] ${
                  isAr ? '' : 'tracking-[0.2em] uppercase'
                }`}
              >
                {isAr ? 'متجر التطبيقات الرسمي' : 'Official Application Storefront'}
              </p>
              <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F7FA] leading-tight">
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
                {isAr ? 'ابحث في التطبيقات' : 'Search applications'}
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
                    isAr ? 'ابحث بالاسم أو الوصف...' : 'Search by name or focus...'
                  }
                  className={`w-full bg-[#0E1522] border border-[#F5F7FA]/15 py-2.5 text-sm text-[#F5F7FA] placeholder:text-[#A9B7C6]/70 focus:outline-none focus:border-[#E8B84A] transition-colors ${
                    isAr ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label={isAr ? 'تصنيفات التطبيقات' : 'Application categories'}
              className="flex flex-wrap items-center gap-2"
            >
              {PRODUCT_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#E8B84A] text-[#080D16] border-[#E8B84A]'
                        : 'bg-[#0E1522] text-[#A9B7C6] border-[#F5F7FA]/15 hover:text-[#F5F7FA] hover:border-[#F5F7FA]/35'
                    }`}
                  >
                    {isAr ? category.labelAr : category.labelEn}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#A9B7C6] font-mono tabular-nums">
              {isAr
                ? `النتائج: ${filteredProducts.length} من ${STORE_PRODUCTS.length}`
                : `Showing ${filteredProducts.length} of ${STORE_PRODUCTS.length}`}
            </p>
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
                  ? 'لا توجد تطبيقات مطابقة لمعايير البحث الحالية.'
                  : 'No applications match your current filter.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-[#E8B84A] hover:text-[#F0C764] transition-colors cursor-pointer"
              >
                {isAr ? 'إعادة ضبط البحث والتصنيف' : 'Reset filter & search'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProducts.map((product) => {
                const category = PRODUCT_CATEGORIES.find(
                  (c) => c.id === product.category
                );
                return (
                  <article
                    key={product.id}
                    className="border border-[#F5F7FA]/10 bg-[#0E1522] flex flex-col hover:border-[#E8B84A]/50 transition-colors"
                  >
                    {/* Preview Header Strip */}
                    <div className="p-6 border-b border-[#F5F7FA]/10 flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div
                          className="w-14 h-14 flex items-center justify-center border shrink-0 font-bold text-lg"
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
                          <h2 className="text-xl font-semibold text-[#F5F7FA] leading-snug">
                            {isAr ? product.displayTitleAr : product.displayTitleEn}
                          </h2>
                          <p className="mt-1 text-xs text-[#A9B7C6]">
                            <span>
                              {category
                                ? isAr
                                  ? category.labelAr
                                  : category.labelEn
                                : product.category}
                            </span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span dir="ltr" className="font-mono">
                              {product.version}
                            </span>
                          </p>
                        </div>
                      </div>
                      <span dir="ltr" className="font-mono text-xs text-[#E8B84A] tabular-nums shrink-0">
                        {product.index}
                      </span>
                    </div>

                    {/* Body */}
                    <div className="p-6 flex-1 flex flex-col gap-5">
                      <p className="text-sm text-[#A9B7C6] leading-relaxed">
                        {isAr ? product.shortDescAr : product.shortDescEn}
                      </p>

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-[#F5F7FA]/10 pt-4">
                        <div>
                          <dt className="text-[#A9B7C6]">
                            {isAr ? 'المنصات' : 'Platforms'}
                          </dt>
                          <dd dir="ltr" className={`mt-1 font-mono text-[#F5F7FA] ${isAr ? 'text-right' : 'text-left'}`}>
                            {product.platforms.join(' · ')}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#A9B7C6]">
                            {isAr ? 'حالة الإصدار' : 'Release Status'}
                          </dt>
                          <dd className="mt-1 text-[#E8B84A]">
                            {isAr ? product.statusLabelAr : product.statusLabelEn}
                          </dd>
                        </div>
                      </dl>

                      {/* Endorsement + CTA */}
                      <div className="mt-auto pt-4 border-t border-[#F5F7FA]/10 flex flex-wrap items-center justify-between gap-4">
                        <div dir="ltr" className="inline-flex items-center gap-2 text-xs text-[#A9B7C6]">
                          <img
                            src={OFFICIAL_ASSETS.monogramDark}
                            alt=""
                            className="w-3.5 h-3.5 object-contain shrink-0"
                          />
                          <span>{product.endorsement}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>{isAr ? 'التفاصيل والمعاينة' : 'Details & Preview'}</span>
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
      </section>
    </main>
  );
}
