import { useState, useEffect, useRef } from 'react';
import { Check, Copy } from 'lucide-react';
import { COLOR_PALETTE, TYPOGRAPHY_SPECS, Language, BRAND_META } from '../data/brandData';
import { copyToClipboard } from '../utils/exportAssets';

export function ColorAndTypeSection({ lang }: { lang: Language }) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [specimenLang, setSpecimenLang] = useState<Language>(lang);
  const [specimenText, setSpecimenText] = useState<string>('');
  const [specimenSize, setSpecimenSize] = useState<'mobile' | 'body' | 'display'>('display');

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSpecimenLang(lang);
    setSpecimenText('');
  }, [lang]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const isAr = lang === 'ar';
  const activeLang = specimenLang;
  const defaultSpecimen =
    activeLang === 'ar' ? BRAND_META.sloganAr : BRAND_META.positioningEn;
  const renderedText = specimenText.trim() || defaultSpecimen;

  const handleCopy = async (key: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      setCopiedKey(key);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedKey(null);
        copyTimerRef.current = null;
      }, 1600);
    }
  };

  return (
    <section id="color-type" className="py-16 sm:py-20 lg:py-28 border-t border-[#F5F7FA]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Heading */}
        <div className="max-w-3xl">
          <p
            className={`text-xs font-medium text-[#E8B84A] ${
              isAr ? '' : 'tracking-[0.2em] uppercase'
            }`}
          >
            {isAr ? '03 · نظام الألوان والخطوط' : '03 · Color & Typography System'}
          </p>
          <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F5F7FA] text-balance leading-snug">
            {isAr
              ? 'لوحة الألوان الرسمية والمنظومة الطباعية الثنائية'
              : 'Official Palette & Bilingual Typographic Architecture'}
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A9B7C6]">
            {isAr
              ? 'أربعة ألوان أساسية تضبط كل واجهة وتطبيق، وفق توزيع متوازن يضمن الفخامة والوضوح العالي في البيئتين الداكنة والفاتحة.'
              : 'Four core brand colors govern every surface, paired with a disciplined 60–15–15–10 distribution ratio and verified WCAG contrast pairings.'}
          </p>
        </div>

        {/* Visual Proportion Bar */}
        <div className="mt-10">
          <div
            className="flex h-3 w-full overflow-hidden border border-[#F5F7FA]/10"
            dir="ltr"
            role="img"
            aria-label={
              isAr
                ? 'شريط توزيع الألوان: 60% الأسود الفحمي، 15% الأزرق التقني، 15% الأبيض، 10% الذهبي'
                : 'Color proportion bar: 60% Charcoal Black, 15% Deep Tech Blue, 15% Crisp White, 10% Premium Gold'
            }
          >
            <div className="h-full bg-[#080D16] border-r border-[#F5F7FA]/15" style={{ width: '60%' }} />
            <div className="h-full bg-[#123D63]" style={{ width: '15%' }} />
            <div className="h-full bg-[#F5F7FA]" style={{ width: '15%' }} />
            <div className="h-full bg-[#E8B84A]" style={{ width: '10%' }} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#A9B7C6] tabular-nums">
            <span>
              <span dir="ltr" className="font-mono">60% #080D16</span>{' '}
              {isAr ? 'الأسود الفحمي' : 'Charcoal Black'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <span dir="ltr" className="font-mono">15% #123D63</span>{' '}
              {isAr ? 'الأزرق التقني العميق' : 'Deep Tech Blue'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <span dir="ltr" className="font-mono">15% #F5F7FA</span>{' '}
              {isAr ? 'الأبيض النقي' : 'Crisp White'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <span dir="ltr" className="font-mono">10% #E8B84A</span>{' '}
              {isAr ? 'الذهبي الفاخر' : 'Premium Gold'}
            </span>
          </div>
        </div>

        {/* Core 4 Color Swatches */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {COLOR_PALETTE.filter((c) => c.isCore).map((swatch) => {
            const isCopied = copiedKey === swatch.id;
            return (
              <div
                key={swatch.id}
                className="border border-[#F5F7FA]/10 bg-[#0E1522] flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => handleCopy(swatch.id, swatch.hex)}
                    className="w-full h-36 sm:h-40 relative group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8B84A] focus-visible:outline-offset-[-2px] border-b border-[#F5F7FA]/10"
                    style={{ backgroundColor: swatch.hex }}
                    aria-label={isAr ? `نسخ رمز اللون ${swatch.hex}` : `Copy HEX code ${swatch.hex}`}
                  >
                    <span
                      dir="ltr"
                      className={`absolute bottom-3 end-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono transition-opacity ${
                        swatch.isLightSurface
                          ? 'bg-[#080D16]/85 text-[#F5F7FA]'
                          : 'bg-[#F5F7FA]/90 text-[#080D16]'
                      } ${isCopied ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`}
                    >
                      {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {isCopied ? (isAr ? 'تم النسخ' : 'Copied') : swatch.hex}
                    </span>
                  </button>

                  <div className="p-5">
                    <div className="flex items-baseline justify-between gap-2 text-xs text-[#A9B7C6]">
                      <span>{isAr ? swatch.roleAr : swatch.role}</span>
                      <span dir="ltr" className="font-mono text-[#E8B84A] tabular-nums">
                        {swatch.allocation}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-semibold text-[#F5F7FA]">
                      {isAr ? swatch.nameAr : swatch.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#A9B7C6]">
                      {isAr ? swatch.usageAr : swatch.usage}
                    </p>
                  </div>
                </div>

                <dl className="px-5 pb-5 pt-3 border-t border-[#F5F7FA]/10 space-y-1.5 text-xs font-mono tabular-nums">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#A9B7C6]">HEX</dt>
                    <dd dir="ltr" className="text-[#F5F7FA]">
                      {swatch.hex}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#A9B7C6]">RGB</dt>
                    <dd dir="ltr" className="text-[#F5F7FA]">
                      {swatch.rgb}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#A9B7C6]">CMYK</dt>
                    <dd dir="ltr" className="text-[#A9B7C6]">
                      {swatch.cmyk}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#A9B7C6] font-sans">
                      {isAr ? 'التباين مع #080D16' : 'vs #080D16'}
                    </dt>
                    <dd dir="ltr" className="text-[#F5F7FA]">
                      {swatch.contrastOnObsidian}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#A9B7C6] font-sans">
                      {isAr ? 'التباين مع #F5F7FA' : 'vs #F5F7FA'}
                    </dt>
                    <dd dir="ltr" className="text-[#F5F7FA]">
                      {swatch.contrastOnWhite}
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>

        {/* Derived Structural Tokens */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          {COLOR_PALETTE.filter((c) => !c.isCore).map((swatch) => (
            <div
              key={swatch.id}
              className="border border-[#F5F7FA]/10 bg-[#0E1522] p-5 flex items-center gap-5"
            >
              <button
                type="button"
                onClick={() => handleCopy(swatch.id, swatch.hex)}
                className="w-16 h-16 shrink-0 border border-[#F5F7FA]/15 cursor-pointer"
                style={{ backgroundColor: swatch.hex }}
                aria-label={isAr ? `نسخ رمز اللون ${swatch.hex}` : `Copy ${swatch.hex}`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-[#F5F7FA]">
                    {isAr ? swatch.nameAr : swatch.name}
                  </span>
                  <button
                    type="button"
                    dir="ltr"
                    onClick={() => handleCopy(swatch.id, swatch.hex)}
                    className="font-mono text-xs text-[#E8B84A] hover:underline tabular-nums cursor-pointer"
                  >
                    {copiedKey === swatch.id ? (isAr ? 'تم النسخ' : 'Copied') : swatch.hex}
                  </button>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#A9B7C6]">
                  {isAr ? swatch.usageAr : swatch.usage}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Typography Specification Table */}
        <div className="mt-16 sm:mt-20 border-t border-[#F5F7FA]/10 pt-12 sm:pt-14">
          <div className="mb-8">
            <h3 className="text-2xl font-semibold text-[#F5F7FA]">
              {isAr ? 'الخطوط المعتمدة والموصى بها' : 'Typography Recommendations'}
            </h3>
            <p className="mt-1 text-sm text-[#A9B7C6]">
              {isAr
                ? 'توزيع منضبط (خطان أساسيان + خط تقني) لضمان وضوح القراءة العربية على الهواتف الذكية وهوية دولية عصرية.'
                : 'Strict 2 + 1 font pairing ensuring crystal-clear Arabic legibility on Android devices and modern international poise.'}
            </p>
          </div>

          <div className="divide-y divide-[#F5F7FA]/10 border-t border-b border-[#F5F7FA]/10">
            {TYPOGRAPHY_SPECS.map((spec) => (
              <div
                key={spec.id}
                className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                <div className="lg:col-span-4">
                  <p className="text-xs text-[#E8B84A]">
                    {isAr ? spec.roleAr : spec.role}
                  </p>
                  <h4
                    dir="ltr"
                    className={`mt-1 text-xl font-semibold text-[#F5F7FA] ${
                      isAr ? 'text-right' : 'text-left'
                    }`}
                  >
                    {spec.family}
                  </h4>
                  <p
                    dir="ltr"
                    className={`mt-1 font-mono text-xs text-[#A9B7C6] ${
                      isAr ? 'text-right' : 'text-left'
                    }`}
                  >
                    {spec.weights}
                  </p>
                </div>

                <div className="lg:col-span-4 text-sm text-[#A9B7C6] space-y-2">
                  <p className="leading-relaxed">
                    {isAr ? spec.usageAr : spec.usage}
                  </p>
                  <p className={`text-xs text-[#A9B7C6]/85 ${isAr ? '' : 'font-mono'}`}>
                    {isAr ? 'ارتفاع السطر:' : 'Line-height:'}{' '}
                    <span dir="ltr" className="font-mono">{spec.lineHeight}</span> ·{' '}
                    {isAr ? 'التباعد:' : 'Tracking:'}{' '}
                    <span dir={isAr && spec.letterSpacingAr ? 'rtl' : 'ltr'} className={isAr && spec.letterSpacingAr ? '' : 'font-mono'}>
                      {isAr && spec.letterSpacingAr ? spec.letterSpacingAr : spec.letterSpacing}
                    </span>
                  </p>
                </div>

                <div
                  className="lg:col-span-4 bg-[#0E1522] border border-[#F5F7FA]/10 p-5"
                  dir={spec.dir}
                >
                  <p
                    className={`${
                      spec.id === 'arabic-primary'
                        ? 'font-[IBM_Plex_Sans_Arabic] text-xl font-semibold leading-relaxed'
                        : spec.id === 'mono-spec'
                        ? 'font-mono text-xs text-[#E8B84A] tabular-nums'
                        : spec.id === 'latin-display'
                        ? 'text-lg font-bold tracking-tight leading-snug'
                        : 'text-sm leading-relaxed'
                    } text-[#F5F7FA]`}
                  >
                    {spec.sampleEn}
                  </p>
                  <p
                    className={`mt-2 text-xs text-[#A9B7C6] ${
                      spec.id === 'mono-spec' ? 'font-mono tabular-nums' : ''
                    }`}
                  >
                    {spec.sampleAr}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Live Bilingual Specimen Tester */}
          <div className="mt-10 border border-[#F5F7FA]/10 bg-[#0E1522] p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#F5F7FA]/10">
              <div>
                <h4 className="text-sm font-semibold text-[#F5F7FA]">
                  {isAr
                    ? 'مختبر المعاينة المباشرة للخطوط ثنائية اللغة'
                    : 'Interactive Bilingual Specimen Tester'}
                </h4>
                <p className="mt-0.5 text-xs text-[#A9B7C6]">
                  {isAr
                    ? 'اختبر وضوح الخط العربي على الهاتف وحجم العناوين الإنجليزية مباشرةً.'
                    : 'Preview Arabic mobile legibility and English display scale in real time.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 p-1 bg-[#080D16] border border-[#F5F7FA]/10">
                  <button
                    type="button"
                    onClick={() => {
                      setSpecimenLang('ar');
                      setSpecimenText('');
                    }}
                    className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      activeLang === 'ar'
                        ? 'bg-[#E8B84A] text-[#080D16]'
                        : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                    }`}
                  >
                    العربية
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSpecimenLang('en');
                      setSpecimenText('');
                    }}
                    className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      activeLang === 'en'
                        ? 'bg-[#E8B84A] text-[#080D16]'
                        : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                    }`}
                  >
                    English
                  </button>
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#080D16] border border-[#F5F7FA]/10">
                  {(['mobile', 'body', 'display'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSpecimenSize(sz)}
                      className={`px-2.5 sm:px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        specimenSize === sz
                          ? 'bg-[#123D63] text-[#F5F7FA]'
                          : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                      }`}
                    >
                      {sz === 'mobile'
                        ? isAr
                          ? 'هاتف 15px'
                          : 'Mobile 15px'
                        : sz === 'body'
                        ? isAr
                          ? 'نص 20px'
                          : 'Body 20px'
                        : isAr
                        ? 'عنوان 36px'
                        : 'Display 36px'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4">
                <label
                  htmlFor="specimen-input"
                  className="block text-xs text-[#A9B7C6] mb-2"
                >
                  {isAr ? 'نص معاينة مخصص' : 'Custom preview copy'}
                </label>
                <input
                  id="specimen-input"
                  type="text"
                  dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                  value={specimenText}
                  onChange={(e) => setSpecimenText(e.target.value)}
                  placeholder={defaultSpecimen}
                  className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3.5 py-2.5 text-sm text-[#F5F7FA] placeholder:text-[#A9B7C6]/50 focus:outline-none focus:border-[#E8B84A]"
                />
                <p
                  dir="ltr"
                  className={`mt-3 font-mono text-xs text-[#A9B7C6] ${
                    isAr ? 'text-right' : 'text-left'
                  }`}
                >
                  {activeLang === 'ar' ? 'IBM Plex Sans Arabic · 600' : 'Plus Jakarta Sans · 600'}
                </p>
              </div>

              <div
                className="lg:col-span-8 bg-[#080D16] border border-[#F5F7FA]/10 p-6 sm:p-8 min-h-[120px] flex items-center"
                dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
              >
                <p
                  className={`font-semibold text-[#F5F7FA] text-balance ${
                    activeLang === 'ar' ? 'font-[IBM_Plex_Sans_Arabic]' : ''
                  } ${
                    specimenSize === 'mobile'
                      ? 'text-[15px] leading-[1.65]'
                      : specimenSize === 'body'
                      ? 'text-[20px] leading-[1.5]'
                      : 'text-[26px] sm:text-[36px] leading-[1.2] tracking-tight'
                  }`}
                >
                  {renderedText}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
