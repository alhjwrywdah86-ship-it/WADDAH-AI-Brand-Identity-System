import { useState } from 'react';
import { BRAND_META, INITIAL_PRODUCTS, Language } from '../data/brandData';
import { WMonogram } from './LogoMarks';

type ContextMode = 'splash' | 'about' | 'playstore';

export function ProductEndorsementSection({ lang }: { lang: Language }) {
  const [contextMode, setContextMode] = useState<ContextMode>('splash');
  const isAr = lang === 'ar';

  const getOfficialDisplayName = (product: (typeof INITIAL_PRODUCTS)[number]) => {
    if (!isAr) {
      return product.nameEn;
    }
    if (product.id === 'al-muallim-ai') {
      return 'AL-MUALLIM AI – المدرس الذكي';
    }
    return product.nameAr;
  };

  return (
    <section id="products" className="py-16 sm:py-20 lg:py-28 border-t border-[#F5F7FA]/10 bg-[#0A101B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p
              className={`text-xs font-medium text-[#E8B84A] ${
                isAr ? '' : 'tracking-[0.2em] uppercase'
              }`}
            >
              {isAr ? '04 · هيكل العلامة واعتماد المنتجات' : '04 · Brand Architecture & Endorsement'}
            </p>
            <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F5F7FA] text-balance leading-snug">
              {isAr
                ? `علامة أم واحدة، و${INITIAL_PRODUCTS.length} هويات تطبيقات مستقلة.`
                : `One Parent Brand. ${INITIAL_PRODUCTS.length} Independent Identities.`}
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A9B7C6]">
              {isAr
                ? 'يحتفظ كل منتج باسمه الرسمي وألوانه وشخصيته الخاصة الموجهة لجمهوره، مع إظهار عبارة الاعتماد الرسمية الموحدة: «A WADDAH AI Product».'
                : 'Every product keeps its own name, color story, and audience tone while displaying the unified endorsement: “A WADDAH AI Product”.'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#080D16] border border-[#F5F7FA]/10">
            {([
              { id: 'splash', en: 'Splash Screen', ar: 'شاشة البداية' },
              { id: 'about', en: 'About Panel', ar: 'حول التطبيق' },
              { id: 'playstore', en: 'Play Store', ar: 'متجر Play' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setContextMode(tab.id)}
                className={`px-3 sm:px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  contextMode === tab.id
                    ? 'bg-[#E8B84A] text-[#080D16]'
                    : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                }`}
              >
                {isAr ? tab.ar : tab.en}
              </button>
            ))}
          </div>
        </div>

        {/* Hierarchy Parent Diagram Strip */}
        <div className="mt-10 sm:mt-12 border border-[#F5F7FA]/10 bg-[#080D16] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4" dir="ltr">
            <WMonogram className="w-11 h-11 shrink-0" variant="dark" />
            <div>
              <p className="text-lg font-bold tracking-[0.08em] text-[#F5F7FA]">
                WADDAH <span className="text-[#E8B84A]">AI</span>
              </p>
              <p className="text-xs tracking-[0.22em] text-[#A9B7C6] mt-0.5">
                {BRAND_META.descriptor}
              </p>
            </div>
          </div>
          <div className={`text-sm text-[#A9B7C6] max-w-md ${isAr ? 'sm:text-left' : 'sm:text-right'}`}>
            <p className="text-[#F5F7FA] font-medium">
              {isAr ? 'نموذج المحفظة المعتمدة' : 'Endorsed Portfolio Model'}
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              {isAr
                ? 'لا تُدمج المنتجات كميزات فرعية في موقع واحد؛ بل يبقى كل منتج تطبيقاً مستقلاً قائماً بذاته.'
                : 'Products are never merged into sub-features of one website; each remains an autonomous application.'}
            </p>
          </div>
        </div>

        {contextMode === 'playstore' && (
          <p className="mt-5 text-xs text-[#A9B7C6] border border-[#E8B84A]/30 bg-[#0E1522] px-4 py-2.5 leading-relaxed">
            {isAr
              ? 'معاينة تصميمية فقط: توضح هذه النماذج شكل عرض البطاقات داخل متجر Google Play ولا تعني نشر التطبيقات فعلياً بعد.'
              : 'Design preview only: these mockups illustrate planned Google Play listing presentation and do not indicate live store publication.'}
          </p>
        )}

        {/* Independent Product Cards */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          {INITIAL_PRODUCTS.map((product, index) => {
            const officialName = getOfficialDisplayName(product);
            const isOddLast =
              INITIAL_PRODUCTS.length % 2 === 1 &&
              index === INITIAL_PRODUCTS.length - 1;
            return (
              <article
                key={product.id}
                className={`border border-[#F5F7FA]/10 bg-[#0E1522] flex flex-col ${
                  isOddLast ? 'md:col-span-2' : ''
                }`}
              >
                <div
                  className="p-6 sm:p-8 border-b border-[#F5F7FA]/10 min-h-[210px] flex flex-col justify-between transition-colors"
                  style={{ backgroundColor: product.surfaceHex, color: product.textHex }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs opacity-75 tabular-nums">
                      <span dir="ltr" className="font-mono">{product.number}</span> ·{' '}
                      {isAr ? product.domainAr : product.domain}
                    </span>
                    <span
                      className="w-3 h-3 shrink-0"
                      style={{ backgroundColor: product.accentHex }}
                      title={isAr ? `لون هوية المنتج ${product.accentHex}` : `Product palette accent ${product.accentHex}`}
                    />
                  </div>

                  {contextMode === 'splash' && (
                    <div className="py-5 text-center">
                      <div
                        dir="ltr"
                        className="w-12 h-12 mx-auto flex items-center justify-center text-sm font-bold tracking-wider mb-3"
                        style={{
                          backgroundColor: product.accentHex,
                          color: '#FFFFFF',
                        }}
                      >
                        {product.monogramLetters}
                      </div>
                      <h3 className="text-xl font-bold tracking-normal" dir="auto">
                        {officialName}
                      </h3>
                    </div>
                  )}

                  {contextMode === 'about' && (
                    <div className="py-4 flex items-start gap-4">
                      <div
                        dir="ltr"
                        className="w-11 h-11 shrink-0 flex items-center justify-center text-xs font-bold"
                        style={{
                          backgroundColor: product.accentHex,
                          color: '#FFFFFF',
                        }}
                      >
                        {product.monogramLetters}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold" dir="auto">
                          {officialName}
                        </h3>
                        <p className="mt-1 text-xs opacity-80 leading-relaxed">
                          {isAr ? product.personalityAr : product.personality}
                        </p>
                      </div>
                    </div>
                  )}

                  {contextMode === 'playstore' && (
                    <div className="py-4 border-t border-b border-white/10">
                      <div className="flex items-center gap-3.5">
                        <div
                          dir="ltr"
                          className="w-12 h-12 rounded-xl shrink-0 flex items-center justify-center text-xs font-bold"
                          style={{
                            backgroundColor: product.accentHex,
                            color: '#FFFFFF',
                          }}
                        >
                          {product.monogramLetters}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold truncate" dir="auto">
                            {officialName}
                          </h3>
                          <p className="text-xs font-medium mt-0.5" style={{ color: '#E8B84A' }}>
                            <span dir="ltr">WADDAH AI</span> ·{' '}
                            {isAr ? product.domainAr : product.domain}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Unified Parent Brand Endorsement Footer (protected LTR lockup) */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <div dir="ltr" className="flex items-center gap-2">
                      <WMonogram className="w-4 h-4 shrink-0" variant="dark" />
                      <span className="text-xs font-medium tracking-[0.04em] opacity-90">
                        {BRAND_META.endorsementLine}
                      </span>
                    </div>
                    <span dir="ltr" className="font-mono text-[11px] opacity-65 tabular-nums">
                      {product.accentHex}
                    </span>
                  </div>
                </div>

                {/* Specification Notes */}
                <div className="p-6 space-y-2.5 text-xs leading-relaxed">
                  <p className="text-[#F5F7FA] font-medium">
                    {isAr ? product.endorsementNoteAr : product.endorsementNote}
                  </p>
                  <p className="text-[#A9B7C6]">
                    <span className="text-[#E8B84A]">
                      {isAr ? 'موضع الاعتماد: ' : 'Placement: '}
                    </span>
                    {isAr ? product.placementRuleAr : product.placementRule}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
