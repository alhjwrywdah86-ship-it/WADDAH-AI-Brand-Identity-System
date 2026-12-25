import { Check, Layers } from 'lucide-react';
import {
  ASSET_CHECKLIST,
  BRAND_GUIDELINES,
  BRAND_META,
  Language,
} from '../data/brandData';
import { WMonogram } from './LogoMarks';

import PRESENTATION_BACKDROP from '../assets/images/brand_presentation_backdrop_1797968703955.jpg';
import SOCIAL_BACKDROP from '../assets/images/social_cover_backdrop_1797968706160.jpg';

export function BrandGuidelinesSection({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';

  return (
    <section id="guidelines" className="py-16 sm:py-20 lg:py-28 border-t border-[#F5F7FA]/10 bg-[#0A101B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Heading */}
        <div className="max-w-3xl">
          <p
            className={`text-xs font-medium text-[#E8B84A] ${
              isAr ? '' : 'tracking-[0.2em] uppercase'
            }`}
          >
            {isAr ? '06 · ضوابط الهوية وقائمة الإنتاج' : '06 · Governance & Production Checklist'}
          </p>
          <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F5F7FA] text-balance leading-snug">
            {isAr
              ? 'القواعد التطبيقية وحالة إنتاج الأصول الموثّقة'
              : 'Operational Rules & Verified Asset Status'}
          </h2>
        </div>

        {/* Brand Guideline Specifications */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {BRAND_GUIDELINES.map((guide) => (
            <div
              key={guide.id}
              className="border border-[#F5F7FA]/10 bg-[#0E1522] p-6 sm:p-8 flex flex-col"
            >
              <div className="flex items-baseline gap-3">
                <span dir="ltr" className="font-mono text-xs text-[#E8B84A] tabular-nums">
                  {guide.code}
                </span>
                <h3 className="text-xl font-semibold text-[#F5F7FA]">
                  {isAr ? guide.titleAr : guide.title}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#A9B7C6]">
                {isAr ? guide.summaryAr : guide.summary}
              </p>

              <dl className="mt-6 pt-5 border-t border-[#F5F7FA]/10 space-y-3.5 text-xs">
                {guide.specs.map((row) => (
                  <div key={row.label} className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                    <dt className="sm:col-span-4 font-medium text-[#F5F7FA]">
                      {isAr ? row.labelAr : row.label}
                    </dt>
                    <dd className="sm:col-span-8 text-[#A9B7C6] leading-relaxed">
                      {isAr ? row.valueAr : row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        {/* Editorial Cover Mockups (graphic previews stay LTR to match exported SVG masters 1:1) */}
        <div className="mt-14 sm:mt-16">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
            <h3 className="text-xl font-semibold text-[#F5F7FA]">
              {isAr ? 'معاينات التطبيق الرسمي والمنصات' : 'Executive Application Previews'}
            </h3>
            <span className="text-xs text-[#A9B7C6]">
              {isAr
                ? 'غلاف العرض التقديمي (16:9) · غلاف منصات التواصل (3:1)'
                : 'Presentation Cover (16:9) · Social Media Header (3:1)'}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div
              dir="ltr"
              className="lg:col-span-7 relative overflow-hidden border border-[#F5F7FA]/15 bg-[#080D16] aspect-[16/9] flex flex-col justify-between p-5 sm:p-10"
            >
              <img
                src={PRESENTATION_BACKDROP}
                alt={
                  isAr
                    ? 'غلاف العرض التقديمي الرسمي لـ WADDAH AI'
                    : 'WADDAH AI matte obsidian and brushed gold architectural cover backdrop'
                }
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#080D16]/95 via-[#080D16]/75 to-[#080D16]/25" />

              <div className="relative z-10 flex items-center justify-between gap-4 text-[10px] sm:text-[11px] font-mono text-[#A9B7C6] tracking-[0.18em]">
                <span>{BRAND_META.phase.toUpperCase()}</span>
                <span>{BRAND_META.year}</span>
              </div>

              <div className="relative z-10 max-w-md">
                <WMonogram className="w-9 h-9 sm:w-12 sm:h-12 mb-3 sm:mb-4" variant="dark" />
                <p className="text-xl sm:text-4xl font-bold tracking-[0.09em] text-[#F5F7FA]">
                  WADDAH <span className="text-[#E8B84A]">AI</span>
                </p>
                <p className="mt-1 text-[10px] sm:text-[11px] tracking-[0.24em] text-[#A9B7C6]">
                  {BRAND_META.descriptor}
                </p>
                <p className="mt-3 sm:mt-4 text-xs sm:text-base text-[#F5F7FA]/90">
                  {BRAND_META.positioningEn}
                </p>
                <p
                  className="mt-1 text-xs sm:text-base text-[#E8B84A] font-[IBM_Plex_Sans_Arabic]"
                  dir="rtl"
                >
                  {BRAND_META.sloganAr}
                </p>
              </div>

              <div className="relative z-10 flex items-center justify-between text-[10px] sm:text-[11px] text-[#A9B7C6] border-t border-[#F5F7FA]/15 pt-2.5 sm:pt-3">
                <span>
                  {BRAND_META.founderTitle}: {BRAND_META.founder}
                </span>
                <span className="font-mono">1920 × 1080</span>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div
                dir="ltr"
                className="relative flex-1 overflow-hidden border border-[#F5F7FA]/15 bg-[#080D16] min-h-[200px] flex flex-col justify-center p-6"
              >
                <img
                  src={SOCIAL_BACKDROP}
                  alt={
                    isAr
                      ? 'غلاف منصات التواصل الاجتماعي لـ WADDAH AI'
                      : 'WADDAH AI smoked glass and anodized aluminum social cover texture'
                  }
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080D16]/90 via-[#080D16]/65 to-[#080D16]/45" />
                <div className="relative z-10">
                  <div className="flex items-center gap-3">
                    <WMonogram className="w-8 h-8" variant="dark" />
                    <div>
                      <p className="text-lg font-bold tracking-[0.09em] text-[#F5F7FA]">
                        WADDAH <span className="text-[#E8B84A]">AI</span>
                      </p>
                      <p className="text-[10px] tracking-[0.22em] text-[#A9B7C6]">
                        {BRAND_META.descriptor}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-xs text-[#F5F7FA]/90">
                    {BRAND_META.positioningEn}
                  </p>
                  <p className="mt-1 text-xs text-[#E8B84A] font-[IBM_Plex_Sans_Arabic]" dir="rtl">
                    {BRAND_META.sloganAr}
                  </p>
                </div>
              </div>

              <div className="border border-[#F5F7FA]/10 bg-[#0E1522] p-5 flex items-center gap-4">
                <div className="w-16 h-16 shrink-0 bg-[#080D16] border border-[#123D63] flex items-center justify-center">
                  <WMonogram className="w-10 h-10" variant="dark" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#F5F7FA]">
                    {isAr ? 'أيقونة آمنة للقص الدائري' : 'Circular-Safe Avatar Format'}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A9B7C6]">
                    {isAr
                      ? 'توسيط الرمز يحفظ الهوامش الآمنة داخل إطارات الحسابات الدائرية ومتجر Google Play.'
                      : 'Centered monogram preserves clear margin inside LinkedIn, X, Instagram, and Google Play crops.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Honest Production Checklist */}
        <div className="mt-14 sm:mt-16 border border-[#F5F7FA]/10 bg-[#080D16]">
          <div className="p-5 sm:p-6 border-b border-[#F5F7FA]/10 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-[#F5F7FA]">
                {isAr
                  ? 'قائمة التحقق الفعلية من إنتاج الأصول'
                  : 'Verified Asset Production Checklist'}
              </h3>
              <p className="mt-1 text-xs text-[#A9B7C6]">
                {isAr
                  ? 'تميز بدقة بين الملفات المحفوظة فعلياً على القرص وتلك التي يتم تصديرها فورياً من المتصفح.'
                  : 'Strictly differentiates vector files stored on disk from client-side on-demand PNG rasterization.'}
              </p>
            </div>
            <span className="text-xs text-[#E8B84A] tabular-nums">
              <span dir="ltr" className="font-mono">
                {ASSET_CHECKLIST.filter((a) => a.status === 'created').length} / {ASSET_CHECKLIST.length}
              </span>{' '}
              {isAr ? 'ملفات محفوظة' : 'on disk'}
            </span>
          </div>

          <div className="divide-y divide-[#F5F7FA]/10">
            {ASSET_CHECKLIST.map((item) => (
              <div
                key={item.id}
                className="p-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 items-start"
              >
                <div className="lg:col-span-4 flex items-start gap-3">
                  {item.status === 'created' ? (
                    <Check className="w-4 h-4 text-[#E8B84A] shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <Layers className="w-4 h-4 text-[#A9B7C6] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-[#F5F7FA]">
                      {isAr ? item.assetNameAr : item.assetName}
                    </p>
                    <p dir="ltr" className={`text-xs font-mono text-[#A9B7C6] mt-0.5 ${isAr ? 'text-right' : 'text-left'}`}>
                      {item.format}
                    </p>
                  </div>
                </div>
                <div className="lg:col-span-6 text-xs leading-relaxed text-[#A9B7C6]">
                  {isAr ? item.notesAr : item.notes}
                </div>
                <div className={`lg:col-span-2 ${isAr ? 'lg:text-left' : 'lg:text-right'}`}>
                  <span className="text-xs font-medium text-[#F5F7FA]">
                    {item.status === 'created'
                      ? isAr
                        ? 'ملف جاهز'
                        : 'File Created'
                      : isAr
                      ? 'تصدير فوري'
                      : 'Browser Export'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
