import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Language } from '../../data/brandData';

const FOUNDER_PORTRAIT_SRC = './images/waddah-founder.webp';

const FOUNDER_COPY = {
  ar: {
    eyebrow: 'المؤسس',
    homeHeading: 'من يقف خلف WADDAH AI؟',
    name: 'وضاح أحمد حسن الزليل',
    role: 'مؤسس ومطوّر WADDAH AI',
    bio: '«أعمل على بناء حلول رقمية وأدوات ذكية تجمع بين التقنية والهوية الإبداعية، بهدف تحويل الأفكار إلى منتجات رقمية عملية وتجارب استخدام احترافية.»',
    cta: 'اقرأ المزيد في صفحة من نحن',
    alt: 'الصورة الشخصية الرسمية لمؤسس ومطوّر WADDAH AI وضاح أحمد حسن الزليل',
  },
  en: {
    eyebrow: 'The Founder',
    homeHeading: 'Who Is Behind WADDAH AI?',
    name: 'Waddah Ahmed Hassan Al-Zulil',
    role: 'Founder & Developer of WADDAH AI',
    bio: '"I build digital solutions and intelligent tools that unite technology with creative identity, transforming ideas into practical digital products and refined user experiences."',
    cta: 'Read more on the About page',
    alt: 'Official portrait of WADDAH AI founder and developer Waddah Ahmed Hassan Al-Zulil',
  },
} as const;

interface FounderSectionProps {
  lang: Language;
  variant: 'home' | 'about';
  onOpenAbout?: () => void;
}

export function FounderSection({ lang, variant, onOpenAbout }: FounderSectionProps) {
  const isAr = lang === 'ar';
  const copy = isAr ? FOUNDER_COPY.ar : FOUNDER_COPY.en;
  const ForwardIcon = isAr ? ArrowLeft : ArrowRight;

  if (variant === 'home') {
    return (
      <section className="py-14 sm:py-20 border-t border-[#F5F7FA]/10 bg-[#080D16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="border border-[#F5F7FA]/10 bg-[#0C131F] p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="md:col-span-5 lg:col-span-4">
                <div className="overflow-hidden rounded-xl border border-[#E8B84A]/25 bg-[#0E1522] shadow-lg shadow-black/40">
                  <img
                    src={FOUNDER_PORTRAIT_SRC}
                    alt={copy.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full aspect-[4/3] object-cover object-top block"
                  />
                </div>
              </div>

              <div className="md:col-span-7 lg:col-span-8">
                <p
                  className={`text-xs font-medium text-[#E8B84A] ${
                    isAr ? '' : 'tracking-[0.2em] uppercase'
                  }`}
                >
                  {copy.eyebrow}
                </p>
                <h2 className="mt-2.5 text-2xl sm:text-3xl font-semibold text-[#F5F7FA] leading-snug">
                  {copy.homeHeading}
                </h2>

                <div className="mt-5 border-s-2 border-[#E8B84A]/60 ps-4">
                  <p className="text-base sm:text-lg font-semibold text-[#F5F7FA]">
                    {copy.name}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-[#E8B84A]">
                    {copy.role}
                  </p>
                </div>

                <p className="mt-4 text-sm sm:text-base text-[#A9B7C6] leading-relaxed max-w-2xl">
                  {copy.bio}
                </p>

                {onOpenAbout && (
                  <button
                    type="button"
                    onClick={onOpenAbout}
                    className="mt-6 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#E8B84A] hover:text-[#F0C764] transition-colors cursor-pointer"
                  >
                    <span>{copy.cta}</span>
                    <ForwardIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-14 sm:py-20 border-b border-[#F5F7FA]/10 bg-[#080D16]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-[#E8B84A]/30 bg-[#0E1522] shadow-xl shadow-black/45">
              <img
                src={FOUNDER_PORTRAIT_SRC}
                alt={copy.alt}
                loading="lazy"
                decoding="async"
                className="w-full aspect-[4/3] object-cover object-top block"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p
              className={`text-xs font-medium text-[#E8B84A] ${
                isAr ? '' : 'tracking-[0.2em] uppercase'
              }`}
            >
              {copy.homeHeading}
            </p>
            <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-bold text-[#F5F7FA] leading-tight">
              {copy.name}
            </h2>
            <p className="mt-2 text-sm sm:text-base font-medium text-[#E8B84A]">
              {copy.role}
            </p>

            <div className="my-6 h-px w-16 bg-[#E8B84A]/50" aria-hidden="true" />

            <blockquote className="text-sm sm:text-base lg:text-lg text-[#D4DEE8] leading-relaxed max-w-2xl">
              {copy.bio}
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
