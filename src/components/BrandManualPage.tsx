import { useState } from 'react';
import { ArrowLeft, ArrowRight, Download, Eye, Printer } from 'lucide-react';
import {
  BRAND_META,
  BRAND_PERSONALITY,
  FOCUS_AREAS,
  INITIAL_PRODUCTS,
  Language,
} from '../data/brandData';
import {
  IncorrectLogoUsageGrid,
  LogoConstructionBlueprint,
  WMonogram,
} from './LogoMarks';
import { ColorAndTypeSection } from './ColorAndTypeSection';
import { ProductEndorsementSection } from './ProductEndorsementSection';
import { BrandAssetsVault } from './BrandAssetsVault';
import { OfficialBrandAssetsKit } from './OfficialBrandAssetsKit';
import { BrandGuidelinesSection } from './BrandGuidelinesSection';

import HERO_BACKDROP from '../assets/images/brand_presentation_backdrop_1797968703955.jpg';

interface BrandManualPageProps {
  lang: Language;
  onOpenReview: () => void;
  onBackToSite: () => void;
}

export function BrandManualPage({
  lang,
  onOpenReview,
  onBackToSite,
}: BrandManualPageProps) {
  const [logoSurface, setLogoSurface] = useState<'dark' | 'light'>('dark');
  const isAr = lang === 'ar';
  const BackIcon = isAr ? ArrowRight : ArrowLeft;

  const manualSections = [
    { id: 'overview', ar: 'نظرة عامة', en: 'Overview' },
    { id: 'logos', ar: 'الشعارات', en: 'Logos' },
    { id: 'color-type', ar: 'الألوان والخطوط', en: 'Color & Type' },
    { id: 'products', ar: 'اعتماد المنتجات', en: 'Endorsement' },
    { id: 'assets', ar: 'الأصول', en: 'Assets' },
    { id: 'official-assets', ar: 'حزمة ZIP الرسمية', en: 'Official ZIP Kit' },
  ];

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main id="top">
      {/* Hero Split */}
      <section className="relative isolate overflow-hidden py-12 sm:py-16 lg:py-20 before:pointer-events-none before:absolute before:-top-44 before:end-[-8rem] before:h-[30rem] before:w-[30rem] before:rounded-full before:bg-[#E8B84A]/[0.055] before:blur-3xl">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          {/* Hero Utility Bar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-6 sm:pb-8 mb-6 border-b border-[#F5F7FA]/10">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border border-[#F5F7FA]/15 text-[#A9B7C6] hover:text-[#F5F7FA] hover:border-[#E8B84A] transition-colors whitespace-nowrap cursor-pointer"
              >
                <BackIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'العودة إلى الموقع الرسمي' : 'Back to Official Site'}</span>
              </button>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[#A9B7C6]">
                <span className="text-[#E8B84A] font-medium">
                  {isAr ? 'الإصدار الرسمي المتكامل' : 'Official Complete Edition'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isAr
                    ? 'نظام الهوية البصرية والأصول الرسمية'
                    : 'Brand Identity System & Official Assets'}
                </span>
                <span aria-hidden="true">·</span>
                <span dir="ltr" className="font-mono tabular-nums">
                  {BRAND_META.year}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenReview}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/40 hover:border-[#E8B84A] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 shrink-0 text-[#E8B84A]" aria-hidden="true" />
                <span>{isAr ? 'مراجعة الجودة البصرية' : 'Visual Quality Review'}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[#F5F7FA]/15 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'طباعة الدليل' : 'Print Spec'}</span>
              </button>
            </div>
          </div>

          {/* Local Section Jump Bar */}
          <nav
            aria-label={isAr ? 'أقسام دليل الهوية' : 'Brand manual sections'}
            className="no-print flex items-center gap-5 overflow-x-auto pb-4 mb-8 border-b border-[#F5F7FA]/10 text-xs font-medium text-[#A9B7C6]"
          >
            {manualSections.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => scrollToSection(section.id)}
                className="hover:text-[#E8B84A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isAr ? section.ar : section.en}
              </button>
            ))}
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Narrative Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p
                dir="ltr"
                className={`text-xs font-medium text-[#A9B7C6] uppercase tracking-[0.26em] ${
                  isAr ? 'text-right' : 'text-left'
                }`}
              >
                {BRAND_META.descriptor}
              </p>

              <h1
                dir="ltr"
                className={`mt-4 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[0.06em] text-[#F5F7FA] leading-[1.08] ${
                  isAr ? 'text-right' : 'text-left'
                }`}
              >
                WADDAH <span className="text-[#E8B84A]">AI</span>
              </h1>

              <p className="mt-6 text-xl sm:text-2xl font-medium text-[#F5F7FA] leading-snug text-balance">
                {isAr ? BRAND_META.sloganAr : BRAND_META.positioningEn}
              </p>

              <p className="mt-6 text-sm sm:text-base leading-relaxed text-[#A9B7C6] max-w-xl">
                {isAr
                  ? 'المرجع الرسمي الشامل للهوية البصرية ونظام الشعار والألوان والخطوط وضوابط اعتماد المنتجات المستقلة التابعة للعلامة الأم WADDAH AI.'
                  : 'A minimal, internationally scalable brand identity foundation governing WADDAH AI and every independent intelligent product built under its endorsement.'}
              </p>

              <div className="mt-8 pt-6 border-t border-[#F5F7FA]/10 flex flex-wrap items-center justify-between gap-6">
                <div dir={isAr ? 'rtl' : 'ltr'} className={isAr ? 'text-right' : 'text-left'}>
                  <p className="text-xs text-[#A9B7C6]">
                    {isAr ? BRAND_META.founderTitleAr : BRAND_META.founderTitle}
                  </p>
                  <p dir="ltr" className={`mt-0.5 text-sm font-semibold text-[#F5F7FA] ${isAr ? 'text-right' : 'text-left'}`}>
                    {BRAND_META.founder}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToSection('assets')}
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:-translate-y-0.5 hover:bg-[#F0C764] transition-all duration-300 whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'استعراض وتحميل الأصول' : 'Browse Brand Assets'}</span>
                </button>
              </div>
            </div>

            {/* Focal Visual Column */}
            <div className="lg:col-span-6 relative overflow-hidden rounded-2xl border border-[#E8B84A]/25 bg-[#080D16] shadow-[0_24px_64px_rgba(0,0,0,0.28)] min-h-[300px] sm:min-h-[360px] lg:min-h-[420px] flex flex-col items-center justify-center p-8 sm:p-10">
              <img
                src={HERO_BACKDROP}
                alt={
                  isAr
                    ? 'خلفية معمارية داكنة بالألوان الرسمية لـ WADDAH AI'
                    : 'Matte charcoal obsidian and brushed champagne gold architectural geometry'
                }
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080D16]/85 via-[#080D16]/35 to-[#080D16]/55" />

              <div className="relative z-10 flex flex-col items-center text-center" dir="ltr">
                <WMonogram className="w-24 h-24 sm:w-36 sm:h-36" variant="dark" />
                <p className="mt-6 text-2xl sm:text-3xl font-bold tracking-[0.14em] text-[#F5F7FA]">
                  WADDAH <span className="text-[#E8B84A]">AI</span>
                </p>
                <div className="mt-3 h-px w-16 bg-[#E8B84A]/60" />
                <p className="mt-3 text-[11px] tracking-[0.28em] text-[#A9B7C6]">
                  {BRAND_META.descriptor}
                </p>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Specification Strip Below Hero */}
          <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 border border-[#F5F7FA]/10 bg-[#0E1522]">
            {[
              {
                value: '04',
                labelEn: 'Core Brand Colors',
                labelAr: 'ألوان العلامة الأساسية',
                sub: '#080D16 · #E8B84A · #123D63 · #F5F7FA',
              },
              {
                value: '13',
                labelEn: 'Vector SVG Assets',
                labelAr: 'ملفات SVG متجهة فعلية',
                sub: isAr ? 'محفوظة داخل المشروع' : 'Stored in /public/brand-assets',
              },
              {
                value: String(INITIAL_PRODUCTS.length).padStart(2, '0'),
                labelEn: 'Endorsed Products',
                labelAr: 'منتجات مستقلة معتمدة',
                sub: 'A WADDAH AI Product',
              },
              {
                value: '02 + 01',
                labelEn: 'Typography Pairing',
                labelAr: 'منظومة الخطوط الثنائية',
                sub: 'Jakarta · IBM Plex Arabic · Mono',
              },
            ].map((item, idx) => (
              <div
                key={item.labelEn}
                className={`p-4 sm:p-6 ${
                  idx % 2 === 1 ? 'border-s border-[#F5F7FA]/10' : ''
                } ${idx >= 2 ? 'border-t lg:border-t-0 lg:border-s border-[#F5F7FA]/10' : ''}`}
              >
                <p
                  dir="ltr"
                  className={`text-2xl sm:text-3xl font-semibold text-[#F5F7FA] font-mono tabular-nums ${
                    isAr ? 'text-right' : 'text-left'
                  }`}
                >
                  {item.value}
                </p>
                <p className="mt-1.5 text-sm font-medium text-[#F5F7FA]">
                  {isAr ? item.labelAr : item.labelEn}
                </p>
                {idx === 0 ? (
                  <div
                    dir="ltr"
                    className={`mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs leading-relaxed text-[#A9B7C6] font-mono tabular-nums ${
                      isAr ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {item.sub.split(' · ').map((hex) => (
                      <span key={hex} className="whitespace-nowrap">
                        {hex}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p
                    dir={idx === 1 && isAr ? 'rtl' : 'ltr'}
                    className={`mt-1 text-xs text-[#A9B7C6] font-mono truncate ${
                      isAr && !(idx === 1) ? 'text-right' : ''
                    }`}
                  >
                    {item.sub}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 01: Vision, Focus Areas & Brand Personality */}
      <section id="overview" className="py-16 sm:py-20 lg:py-28 border-t border-[#F5F7FA]/10 bg-[#0A101B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-5">
              <p
                className={`text-xs font-medium text-[#E8B84A] ${
                  isAr ? '' : 'tracking-[0.2em] uppercase'
                }`}
              >
                {isAr ? '01 · الرؤية والرسالة' : '01 · Brand Vision & Mission'}
              </p>
              <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F5F7FA] text-balance leading-snug">
                {isAr
                  ? 'هوية مؤسسية مصممة للاستدامة والوضوح والتوسع الدولي'
                  : 'Engineered for Longevity, Clarity & Global Scale'}
              </h2>
              <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#A9B7C6]">
                {isAr
                  ? 'تأسست WADDAH AI لبناء حلول رقمية ذكية ومنضبطة في مجالات الذكاء الاصطناعي والتعليم والإنتاجية. يضمن هذا الدليل حضوراً موحداً وموثوقاً مع احترام استقلال كل منتج.'
                  : 'WADDAH AI exists to build disciplined, intelligent software across artificial intelligence, education, and productivity. This foundation ensures every application speaks with consistent credibility while keeping each product visually distinct.'}
              </p>

              <div className="mt-8 pt-6 border-t border-[#F5F7FA]/10 space-y-2 text-xs text-[#A9B7C6]">
                <p className="text-[#F5F7FA] font-medium">
                  {isAr ? 'نطاق المرحلة الأولى' : 'Phase 01 Scope Boundary'}
                </p>
                <p className="leading-relaxed">
                  {isAr
                    ? 'يقتصر هذا الدليل على تأسيس الهوية البصرية ونظام الشعار والألوان والخطوط وقواعد الاستخدام والأصول الفعلية المعتمدة للمشروع.'
                    : 'This manual documents brand identity architecture, logo systems, colors, typography, rules, and verified assets preserved for all phases.'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#F5F7FA]/10 border-t border-b border-[#F5F7FA]/10">
              {FOCUS_AREAS.map((area) => (
                <div key={area.num} className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                  <div className="sm:col-span-5 flex items-baseline gap-3">
                    <span dir="ltr" className="font-mono text-xs text-[#E8B84A] tabular-nums">
                      {area.num}
                    </span>
                    <h3 className="text-base font-semibold text-[#F5F7FA]">
                      {isAr ? area.ar : area.en}
                    </h3>
                  </div>
                  <p className="sm:col-span-7 text-sm leading-relaxed text-[#A9B7C6]">
                    {isAr ? area.descAr : area.descEn}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Personality Traits */}
          <div className="mt-14 sm:mt-16 pt-10 sm:pt-12 border-t border-[#F5F7FA]/10">
            <h3 className="text-lg font-semibold text-[#F5F7FA] mb-6">
              {isAr ? 'سمات شخصية العلامة' : 'Brand Personality Attributes'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {BRAND_PERSONALITY.map((item) => (
                <div
                  key={item.traitEn}
                  className="border border-[#F5F7FA]/10 bg-[#0E1522] p-6"
                >
                  <h4 className="text-base font-semibold text-[#F5F7FA]">
                    {isAr ? item.traitAr : item.traitEn}
                  </h4>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#A9B7C6]">
                    {isAr ? item.detailAr : item.detailEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 02: Complete Logo System */}
      <section id="logos" className="py-16 sm:py-20 lg:py-28 border-t border-[#F5F7FA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-3xl">
              <p
                className={`text-xs font-medium text-[#E8B84A] ${
                  isAr ? '' : 'tracking-[0.2em] uppercase'
                }`}
              >
                {isAr ? '02 · منظومة الشعارات الكاملة' : '02 · Complete Logo System'}
              </p>
              <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F5F7FA] text-balance leading-snug">
                {isAr
                  ? 'النسخ الأساسية والعمودية والرمز المستقل والأحادي اللون'
                  : 'Primary, Stacked, Monogram & Monochrome Lockups'}
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A9B7C6]">
                {isAr
                  ? 'تحافظ كل نسخة على نفس الهندسة الدقيقة لرمز W وتوازن بصري متكافئ على الخلفيات الداكنة والفاتحة والطباعة أحادية اللون.'
                  : 'Every variation maintains identical W monogram geometry and balanced optical spacing across dark, light, and single-ink print surfaces.'}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#0E1522] border border-[#F5F7FA]/10">
              <button
                type="button"
                onClick={() => setLogoSurface('dark')}
                className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  logoSurface === 'dark'
                    ? 'bg-[#E8B84A] text-[#080D16]'
                    : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                }`}
              >
                {isAr ? 'أسطح داكنة' : 'Dark Surfaces'}
              </button>
              <button
                type="button"
                onClick={() => setLogoSurface('light')}
                className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  logoSurface === 'light'
                    ? 'bg-[#E8B84A] text-[#080D16]'
                    : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                }`}
              >
                {isAr ? 'أسطح فاتحة' : 'Light Surfaces'}
              </button>
            </div>
          </div>

          {/* 4 Core Lockup Showcase Cards */}
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 border border-[#F5F7FA]/10 bg-[#0E1522]">
              <div
                className={`h-52 sm:h-60 flex items-center justify-center p-6 sm:p-10 border-b border-[#F5F7FA]/10 transition-colors ${
                  logoSurface === 'dark' ? 'bg-[#080D16]' : 'bg-[#F5F7FA]'
                }`}
              >
                <img
                  src={
                    logoSurface === 'dark'
                      ? './brand-assets/waddah-ai-primary-horizontal-dark.svg'
                      : './brand-assets/waddah-ai-primary-horizontal-light.svg'
                  }
                  alt={isAr ? 'الشعار الأفقي الأساسي لـ WADDAH AI' : 'WADDAH AI Primary Horizontal Logo'}
                  className="w-full max-w-[420px] h-auto"
                />
              </div>
              <div className="p-5 flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-[#F5F7FA]">
                    {isAr ? 'الشعار الأفقي الأساسي' : 'Primary Horizontal Logo'}
                  </h3>
                  <p className="text-xs text-[#A9B7C6] mt-0.5">
                    {isAr
                      ? 'الخيار المعتمد للرؤوس الرقمية والمراسلات الرسمية والمنصات الدولية.'
                      : 'Preferred lockup for digital headers, official correspondence, and international media.'}
                  </p>
                </div>
                <span dir="ltr" className="font-mono text-xs text-[#E8B84A]">
                  420 × 88 SVG
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 border border-[#F5F7FA]/10 bg-[#0E1522]">
              <div
                className={`h-52 sm:h-60 flex items-center justify-center p-8 sm:p-10 border-b border-[#F5F7FA]/10 transition-colors ${
                  logoSurface === 'dark' ? 'bg-[#080D16]' : 'bg-[#F5F7FA]'
                }`}
              >
                <img
                  src={
                    logoSurface === 'dark'
                      ? './brand-assets/waddah-ai-monogram-dark.svg'
                      : './brand-assets/waddah-ai-monogram-light.svg'
                  }
                  alt={isAr ? 'رمز W المستقل لـ WADDAH AI' : 'WADDAH AI Standalone W Monogram'}
                  className="w-28 h-28 sm:w-32 sm:h-32"
                />
              </div>
              <div className="p-5">
                <h3 className="text-base font-semibold text-[#F5F7FA]">
                  {isAr ? 'رمز W المستقل' : 'Standalone W Monogram'}
                </h3>
                <p className="text-xs text-[#A9B7C6] mt-0.5">
                  {isAr ? 'أيقونات المواقع والتطبيقات وأختام الاعتماد.' : 'Favicons, app icons, and endorsement seals.'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 border border-[#F5F7FA]/10 bg-[#0E1522]">
              <div
                className={`h-52 sm:h-56 flex items-center justify-center p-8 border-b border-[#F5F7FA]/10 transition-colors ${
                  logoSurface === 'dark' ? 'bg-[#080D16]' : 'bg-[#F5F7FA]'
                }`}
              >
                <img
                  src={
                    logoSurface === 'dark'
                      ? './brand-assets/waddah-ai-secondary-stacked-dark.svg'
                      : './brand-assets/waddah-ai-secondary-stacked-light.svg'
                  }
                  alt={isAr ? 'الشعار العمودي الثانوي لـ WADDAH AI' : 'WADDAH AI Secondary Stacked Logo'}
                  className="max-h-36 sm:max-h-40 w-auto"
                />
              </div>
              <div className="p-5 flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="text-base font-semibold text-[#F5F7FA]">
                  {isAr ? 'الشعار العمودي الثانوي' : 'Secondary Stacked Logo'}
                </h3>
                <span dir="ltr" className="font-mono text-xs text-[#E8B84A]">
                  320 × 200 SVG
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 border border-[#F5F7FA]/10 bg-[#0E1522]">
              <div
                className={`h-52 sm:h-56 flex items-center justify-center p-8 border-b border-[#F5F7FA]/10 transition-colors ${
                  logoSurface === 'dark' ? 'bg-[#080D16]' : 'bg-[#F5F7FA]'
                }`}
              >
                <img
                  src={
                    logoSurface === 'dark'
                      ? './brand-assets/waddah-ai-monochrome-light.svg'
                      : './brand-assets/waddah-ai-monochrome-dark.svg'
                  }
                  alt={isAr ? 'الشعار أحادي اللون لـ WADDAH AI' : 'WADDAH AI Monochrome Logo'}
                  className="w-full max-w-[380px] h-auto"
                />
              </div>
              <div className="p-5 flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="text-base font-semibold text-[#F5F7FA]">
                  {isAr ? 'النسخة أحادية اللون' : 'Monochrome Single-Ink Logo'}
                </h3>
                <span dir={isAr ? 'rtl' : 'ltr'} className={`text-xs text-[#E8B84A] ${isAr ? '' : 'font-mono'}`}>
                  {isAr ? (
                    <>
                      <span dir="ltr" className="font-mono">
                        {logoSurface === 'dark' ? '#F5F7FA' : '#080D16'}
                      </span>{' '}
                      فقط
                    </>
                  ) : logoSurface === 'dark' ? (
                    '#F5F7FA Only'
                  ) : (
                    '#080D16 Only'
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <LogoConstructionBlueprint lang={lang} />
          </div>

          <IncorrectLogoUsageGrid lang={lang} />
        </div>
      </section>

      {/* Section 03: Color Palette & Typography */}
      <ColorAndTypeSection lang={lang} />

      {/* Section 04: Brand Architecture & Product Endorsement */}
      <ProductEndorsementSection lang={lang} />

      {/* Section 05: Exportable Assets Vault (Phase 01 Core SVGs) */}
      <BrandAssetsVault lang={lang} />

      {/* Phase 02: Official Brand Assets Kit & Reusable Templates */}
      <OfficialBrandAssetsKit lang={lang} />

      {/* Section 06: Guidelines, Cover Previews & Production Checklist */}
      <BrandGuidelinesSection lang={lang} />
    </main>
  );
}
