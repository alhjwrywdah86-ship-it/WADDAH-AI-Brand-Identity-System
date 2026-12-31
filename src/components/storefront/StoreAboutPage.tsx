import { useEffect, useState } from 'react';
import { BookOpen, Eye } from 'lucide-react';
import {
  BRAND_META,
  BRAND_PERSONALITY,
  FOCUS_AREAS,
  Language,
} from '../../data/brandData';
import { OFFICIAL_ASSETS } from '../../data/products';
import { AppRoute } from './SiteHeader';
import { FounderSection } from './FounderSection';

interface StoreAboutPageProps {
  lang: Language;
  onNavigate: (route: AppRoute) => void;
}

export function StoreAboutPage({ lang, onNavigate }: StoreAboutPageProps) {
  const isAr = lang === 'ar';
  const [cardLang, setCardLang] = useState<Language>(lang);

  useEffect(() => {
    setCardLang(lang);
  }, [lang]);

  return (
    <main>
      {/* Page Header */}
      <section className="relative isolate overflow-hidden py-14 sm:py-20 lg:py-24 border-b border-[#E8B84A]/15 before:pointer-events-none before:absolute before:-top-36 before:end-[-7rem] before:h-[26rem] before:w-[26rem] before:rounded-full before:bg-[#E8B84A]/[0.06] before:blur-3xl">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <p
            className={`text-xs font-medium text-[#E8B84A] ${
              isAr ? '' : 'tracking-[0.2em] uppercase'
            }`}
          >
            {isAr ? 'من نحن والمؤسس' : 'About & Founder'}
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F7FA] leading-tight max-w-3xl">
            {isAr
              ? 'رؤية تقنية واضحة لصناعة حلول ذكية تدوم وتصنع الفرق'
              : 'A Clear Technology Vision for Intelligent Solutions That Endure'}
          </h1>
          <p className="mt-5 text-sm sm:text-base text-[#A9B7C6] leading-relaxed max-w-2xl">
            {isAr
              ? 'تأسست WADDAH AI كعلامة أم تجمع تحت مظلتها تطبيقات ومنتجات رقمية مستقلة في مجالات الذكاء الاصطناعي والتعليم والإنتاجية، وفق معايير عالية من الوضوح والمصداقية وجودة التنفيذ.'
              : 'WADDAH AI operates as a parent technology brand housing independent applications in artificial intelligence, education, and productivity—governed by disciplined clarity, credibility, and craft.'}
          </p>
        </div>
      </section>

      {/* Official Founder Portrait Section */}
      <FounderSection lang={lang} variant="about" />

      {/* Brand Story & Mission + Official Cover */}
      <section className="py-16 sm:py-20 bg-[#0A101B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#F5F7FA]">
                {isAr ? 'رسالتنا ومبادئنا' : 'Our Mission & Principles'}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#A9B7C6] leading-relaxed">
                {isAr
                  ? 'نؤمن أن التكنولوجيا المفيدة لا تحتاج إلى ضجيج بصري أو وعود مبالغ فيها. كل منتج نطلقه يُصمم لحل حاجة حقيقية بأسلوب هادئ، متاح، وسهل الاستخدام عبر الهاتف والويب.'
                  : 'We believe meaningful technology needs neither visual noise nor exaggerated claims. Each product is shaped around a genuine human need with calm usability across mobile and web.'}
              </p>
            </div>

            <div className="border-t border-[#F5F7FA]/10 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BRAND_PERSONALITY.map((item) => (
                <div
                  key={item.traitEn}
                  className="rounded-xl border border-[#F5F7FA]/10 bg-gradient-to-br from-[#151E2C] to-[#0E1522] p-5 shadow-[0_10px_28px_rgba(0,0,0,0.14)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E8B84A]/35"
                >
                  <h3 className="text-sm font-semibold text-[#F5F7FA]">
                    {isAr ? item.traitAr : item.traitEn}
                  </h3>
                  <p className="mt-2 text-xs text-[#A9B7C6] leading-relaxed">
                    {isAr ? item.detailAr : item.detailEn}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="overflow-hidden rounded-2xl border border-[#E8B84A]/20 bg-[#080D16] shadow-[0_18px_48px_rgba(0,0,0,0.24)]">
              <img
                src={
                  isAr
                    ? OFFICIAL_ASSETS.officialCoverSocialAr
                    : OFFICIAL_ASSETS.officialCoverBanner
                }
                alt={
                  isAr
                    ? 'الغلاف الرسمي التعريفي لـ WADDAH AI'
                    : 'Official WADDAH AI brand cover'
                }
                className="w-full h-auto block"
              />
            </div>

            <div className="rounded-2xl border border-[#F5F7FA]/10 bg-[#151E2C] p-5 divide-y divide-[#F5F7FA]/10">
              {FOCUS_AREAS.map((area) => (
                <div
                  key={area.num}
                  className="py-3 first:pt-0 last:pb-0 flex items-baseline justify-between gap-4 text-sm"
                >
                  <span className="font-medium text-[#F5F7FA]">
                    {isAr ? area.ar : area.en}
                  </span>
                  <span dir="ltr" className="font-mono text-xs text-[#E8B84A] tabular-nums">
                    {area.num}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bilingual Official Brand Intro & Founder Cards */}
      <section className="py-14 sm:py-20 border-t border-[#F5F7FA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <div>
              <p
                className={`text-xs font-medium text-[#E8B84A] ${
                  isAr ? '' : 'tracking-[0.2em] uppercase'
                }`}
              >
                {isAr ? 'البطاقات الرسمية المعتمدة' : 'Official Identity Cards'}
              </p>
              <h2 className="mt-2.5 text-2xl sm:text-3xl font-semibold text-[#F5F7FA]">
                {isAr
                  ? 'بطاقة العلامة التجارية وبطاقة المؤسس'
                  : 'Brand Intro & Founder Cards'}
              </h2>
              <p
                dir={isAr ? 'rtl' : 'ltr'}
                className="mt-2 text-sm text-[#A9B7C6]"
              >
                <span dir="ltr">{BRAND_META.founder}</span> ·{' '}
                {isAr ? BRAND_META.founderTitleAr : BRAND_META.founderTitle}
              </p>
            </div>

            <div className="inline-flex items-center p-1 bg-[#0E1522] border border-[#F5F7FA]/10 text-xs font-medium">
              <button
                type="button"
                onClick={() => setCardLang('ar')}
                aria-pressed={cardLang === 'ar'}
                className={`px-3.5 py-2 transition-colors cursor-pointer ${
                  cardLang === 'ar'
                    ? 'bg-[#E8B84A] text-[#080D16]'
                    : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                }`}
              >
                {isAr ? 'النسخة العربية' : 'Arabic Cards'}
              </button>
              <button
                type="button"
                onClick={() => setCardLang('en')}
                aria-pressed={cardLang === 'en'}
                className={`px-3.5 py-2 transition-colors cursor-pointer ${
                  cardLang === 'en'
                    ? 'bg-[#E8B84A] text-[#080D16]'
                    : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                }`}
              >
                {isAr ? 'النسخة الإنجليزية' : 'English Cards'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <figure className="overflow-hidden rounded-2xl border border-[#F5F7FA]/12 bg-[#151E2C] shadow-[0_12px_36px_rgba(0,0,0,0.18)]">
              <img
                src={
                  cardLang === 'ar'
                    ? OFFICIAL_ASSETS.brandIntroAr
                    : OFFICIAL_ASSETS.brandIntroEn
                }
                alt={
                  cardLang === 'ar'
                    ? 'بطاقة تعريف العلامة التجارية WADDAH AI بالعربية'
                    : 'WADDAH AI Brand Introduction Card in English'
                }
                className="w-full h-auto block"
              />
              <figcaption className="px-5 py-3.5 border-t border-[#F5F7FA]/10 flex items-center justify-between gap-3 text-xs text-[#A9B7C6]">
                <span>
                  {isAr ? 'بطاقة تعريف العلامة التجارية' : 'Brand Introduction Card'}
                </span>
                <span dir="ltr" className="font-mono text-[#E8B84A]">
                  {cardLang.toUpperCase()} SVG
                </span>
              </figcaption>
            </figure>

            <figure className="border border-[#F5F7FA]/15 bg-[#0E1522] overflow-hidden">
              <img
                src={
                  cardLang === 'ar'
                    ? OFFICIAL_ASSETS.founderCardAr
                    : OFFICIAL_ASSETS.founderCardEn
                }
                alt={
                  cardLang === 'ar'
                    ? 'بطاقة المؤسس والرئيس التنفيذي Waddah Al-Zulil بالعربية'
                    : 'Founder & CEO Waddah Al-Zulil Official Card in English'
                }
                className="w-full h-auto block"
              />
              <figcaption className="px-5 py-3.5 border-t border-[#F5F7FA]/10 flex items-center justify-between gap-3 text-xs text-[#A9B7C6]">
                <span>
                  {isAr ? 'بطاقة المؤسس والرئيس التنفيذي' : 'Founder & CEO Card'}
                </span>
                <span dir="ltr" className="font-mono text-[#E8B84A]">
                  {cardLang.toUpperCase()} SVG
                </span>
              </figcaption>
            </figure>
          </div>

          {/* Link to Full Brand Guide & QA */}
          <div className="mt-12 pt-8 border-t border-[#F5F7FA]/10 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('brand-guide')}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold bg-[#E8B84A] text-[#080D16] shadow-[0_8px_24px_rgba(232,184,74,0.14)] hover:-translate-y-0.5 hover:bg-[#F0C764] transition-all duration-300 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isAr ? 'الاطلاع على دليل الهوية البصرية الكامل' : 'View Full Brand Guidelines'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('visual-quality-review')}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-medium border border-[#F5F7FA]/20 bg-white/[0.025] text-[#F5F7FA] hover:-translate-y-0.5 hover:border-[#E8B84A]/70 transition-all duration-300 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 shrink-0 text-[#E8B84A]" aria-hidden="true" />
              <span>{isAr ? 'مراجعة الجودة البصرية' : 'Visual Quality Review'}</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
