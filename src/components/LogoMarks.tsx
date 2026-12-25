import { X } from 'lucide-react';
import { Language } from '../data/brandData';

export function WMonogram({
  className = 'w-12 h-12',
  variant = 'dark',
}: {
  className?: string;
  variant?: 'dark' | 'light' | 'mono-light' | 'mono-dark';
}) {
  const outer =
    variant === 'dark'
      ? '#E8B84A'
      : variant === 'light'
      ? '#080D16'
      : variant === 'mono-light'
      ? '#F5F7FA'
      : '#080D16';
  const leftInner =
    variant === 'dark'
      ? '#F5F7FA'
      : variant === 'light'
      ? '#E8B84A'
      : variant === 'mono-light'
      ? '#F5F7FA'
      : '#080D16';
  const rightInner =
    variant === 'dark'
      ? '#C9D4E0'
      : variant === 'light'
      ? '#123D63'
      : variant === 'mono-light'
      ? '#F5F7FA'
      : '#080D16';

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <polygon points="2.8,14 11.2,14 23.7,50 15.3,50" fill={outer} />
      <polygon points="15.3,50 23.7,50 32,27.4 32,16 27.8,16" fill={leftInner} />
      <polygon points="48.7,50 40.3,50 32,27.4 32,16 36.2,16" fill={rightInner} />
      <polygon points="61.2,14 52.8,14 40.3,50 48.7,50" fill={outer} />
    </svg>
  );
}

export function LogoConstructionBlueprint({ lang }: { lang: Language }) {
  return (
    <div className="border border-[#F5F7FA]/10 bg-[#0E1522] p-6 sm:p-10">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#F5F7FA]/10 pb-5 mb-8">
        <div>
          <h3 className="text-lg font-semibold text-[#F5F7FA]">
            {lang === 'en'
              ? 'Geometric Construction Grid & Proportions'
              : 'شبكة البناء الهندسي والنسب المعتمدة'}
          </h3>
          <p className="mt-1 text-sm text-[#A9B7C6]">
            {lang === 'en'
              ? 'Built on a strict 64×64 coordinate matrix with equal 8.4-unit strokes and matching 16.6-unit negative valleys.'
              : 'مبني على مصفوفة إحداثيات 64×64 بسُمك خطوط متساوٍ (8.4) وفراغات داخلية متناغمة (16.6).'}
          </p>
        </div>
        <span dir="ltr" className="font-mono text-xs text-[#E8B84A] tabular-nums">
          58.4 × 36.0 · 1 : 1.622 (≈ φ)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div dir="ltr" className="lg:col-span-7 bg-[#080D16] border border-[#F5F7FA]/10 p-6 sm:p-10 flex items-center justify-center">
          <svg
            viewBox="-14 -10 92 84"
            className="w-full max-w-[460px] h-auto"
            role="img"
            aria-label={
              lang === 'en'
                ? 'WADDAH AI W monogram geometric construction diagram'
                : 'مخطط البناء الهندسي لرمز W'
            }
          >
            {/* Outer safe-space dashed boundary */}
            <rect
              x="-8"
              y="2"
              width="80"
              height="60"
              stroke="#E8B84A"
              strokeOpacity="0.45"
              strokeWidth="0.45"
              strokeDasharray="1.8 1.4"
              fill="none"
            />
            {/* Key architectural guides */}
            <line x1="2.8" y1="-4" x2="2.8" y2="66" stroke="#123D63" strokeWidth="0.35" strokeOpacity="0.9" />
            <line x1="61.2" y1="-4" x2="61.2" y2="66" stroke="#123D63" strokeWidth="0.35" strokeOpacity="0.9" />
            <line x1="32" y1="-4" x2="32" y2="66" stroke="#E8B84A" strokeWidth="0.3" strokeOpacity="0.4" strokeDasharray="1 1" />
            <line x1="-10" y1="14" x2="74" y2="14" stroke="#123D63" strokeWidth="0.35" strokeOpacity="0.9" />
            <line x1="-10" y1="50" x2="74" y2="50" stroke="#123D63" strokeWidth="0.35" strokeOpacity="0.9" />
            <line x1="-10" y1="27.4" x2="74" y2="27.4" stroke="#F5F7FA" strokeWidth="0.25" strokeOpacity="0.2" strokeDasharray="1 1" />

            {/* Diagonal facet extensions */}
            <line x1="11.2" y1="14" x2="23.7" y2="50" stroke="#F5F7FA" strokeWidth="0.25" strokeOpacity="0.3" />
            <line x1="52.8" y1="14" x2="40.3" y2="50" stroke="#F5F7FA" strokeWidth="0.25" strokeOpacity="0.3" />

            {/* Primary mark */}
            <polygon points="2.8,14 11.2,14 23.7,50 15.3,50" fill="#E8B84A" />
            <polygon points="15.3,50 23.7,50 32,27.4 32,16 27.8,16" fill="#F5F7FA" />
            <polygon points="48.7,50 40.3,50 32,27.4 32,16 36.2,16" fill="#C9D4E0" />
            <polygon points="61.2,14 52.8,14 40.3,50 48.7,50" fill="#E8B84A" />

            {/* Dimension callouts */}
            <text x="32" y="-3" textAnchor="middle" fill="#A9B7C6" fontSize="2.8" fontFamily="'IBM Plex Mono', monospace">
              58.4 u
            </text>
            <text x="32" y="68" textAnchor="middle" fill="#E8B84A" fontSize="2.4" fontFamily="'IBM Plex Mono', monospace">
              CLEAR SPACE = X ON ALL SIDES
            </text>
            <text x="-11.5" y="33" textAnchor="middle" fill="#A9B7C6" fontSize="2.6" fontFamily="'IBM Plex Mono', monospace" transform="rotate(-90 -11.5 33)">
              36.0 u
            </text>
            <text x="7" y="11.5" textAnchor="middle" fill="#E8B84A" fontSize="2.2" fontFamily="'IBM Plex Mono', monospace">
              8.4
            </text>
            <text x="32" y="55.5" textAnchor="middle" fill="#A9B7C6" fontSize="2.2" fontFamily="'IBM Plex Mono', monospace">
              16.6
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 divide-y divide-[#F5F7FA]/10">
          {[
            {
              k: lang === 'en' ? 'Aspect Ratio' : 'نسبة الأبعاد',
              v: '58.4 : 36.0 (1.622)',
              note: lang === 'en' ? 'Matches the golden proportion for architectural balance.' : 'قريبة من النسبة الذهبية لتحقيق توازن بصري مستقر.',
            },
            {
              k: lang === 'en' ? 'Stroke Weight' : 'سُمك الأضلاع',
              v: lang === 'en' ? '8.4 units uniform' : '8.4 وحدة متساوية',
              note: lang === 'en' ? 'Consistent horizontal weight across all four facets.' : 'سُمك أفقي موحد عبر جميع الأجنحة الهندسية الأربعة.',
            },
            {
              k: lang === 'en' ? 'Harmonic Valleys' : 'الفراغات الداخلية',
              v: lang === 'en' ? '16.6 units × 3' : '16.6 وحدة × 3',
              note: lang === 'en' ? 'Left, center, and right negative spaces match identically.' : 'الفراغات الثلاثة (اليمين والوسط واليسار) متطابقة هندسياً.',
            },
            {
              k: lang === 'en' ? 'Protected Clear Space' : 'هامش الأمان المحيط',
              v: lang === 'en' ? 'X = inner peak height' : 'X = ارتفاع القمة الداخلية',
              note: lang === 'en' ? 'No text, borders, or visual marks may enter this buffer.' : 'يُمنع دخول أي نص أو إطار أو عنصر بصري داخل هذا النطاق.',
            },
          ].map((row) => (
            <div key={row.k} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm font-medium text-[#F5F7FA]">{row.k}</span>
                <span
                  dir={row.v.includes('(1.622)') || lang === 'en' ? 'ltr' : 'rtl'}
                  className="font-mono text-xs text-[#E8B84A] tabular-nums"
                >
                  {row.v}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#A9B7C6]">{row.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function IncorrectLogoUsageGrid({ lang }: { lang: Language }) {
  const examples = [
    {
      id: 'distort',
      title: lang === 'en' ? 'Do not stretch or distort' : 'يُمنع التمديد أو تشويه النسب',
      desc: lang === 'en' ? 'Never scale horizontally or vertically without locking aspect ratio.' : 'لا تقم بتكبير أو تصغير محور واحد دون تثبيت التناسب الهندسي.',
      preview: (
        <div className="flex items-center justify-center">
          <WMonogram className="w-28 h-9" variant="dark" />
        </div>
      ),
    },
    {
      id: 'rotate',
      title: lang === 'en' ? 'Do not rotate or tilt' : 'يُمنع التدوير أو الإمالة',
      desc: lang === 'en' ? 'The mark must always sit flat along the horizontal baseline.' : 'يجب أن يستند الشعار دائماً إلى خط أفقي مستوٍ دون ميلان.',
      preview: (
        <div className="flex items-center justify-center -rotate-18">
          <WMonogram className="w-16 h-16" variant="dark" />
        </div>
      ),
    },
    {
      id: 'colors',
      title: lang === 'en' ? 'Do not substitute arbitrary colors' : 'يُمنع تغيير الألوان المعتمدة',
      desc: lang === 'en' ? 'Avoid neon gradients, magenta hues, or unapproved color pairings.' : 'تجنّب الألوان الفاقعة أو التدرجات العشوائية خارج لوحة العلامة.',
      preview: (
        <svg viewBox="0 0 64 64" fill="none" className="w-16 h-16" aria-hidden="true">
          <polygon points="2.8,14 11.2,14 23.7,50 15.3,50" fill="#FF3D9A" />
          <polygon points="15.3,50 23.7,50 32,27.4 32,16 27.8,16" fill="#00F0FF" />
          <polygon points="48.7,50 40.3,50 32,27.4 32,16 36.2,16" fill="#7B61FF" />
          <polygon points="61.2,14 52.8,14 40.3,50 48.7,50" fill="#FF3D9A" />
        </svg>
      ),
    },
    {
      id: 'glow',
      title: lang === 'en' ? 'Do not apply glows or heavy shadows' : 'يُمنع إضافة التوهج أو الظلال الثقيلة',
      desc: lang === 'en' ? 'Flat precision communicates authority; drop shadows soften edges.' : 'القوة البصرية في بساطة الشكل المسطح دون توهجات أو ظلال ضبابية.',
      preview: (
        <div className="flex items-center justify-center drop-shadow-[0_0_16px_rgba(232,184,74,0.95)]">
          <WMonogram className="w-16 h-16" variant="dark" />
        </div>
      ),
    },
    {
      id: 'contrast',
      title: lang === 'en' ? 'Do not place on low-contrast surfaces' : 'يُمنع وضعه على خلفيات ضعيفة التباين',
      desc: lang === 'en' ? 'Never set gold monogram facets directly on pale gray or white backgrounds.' : 'لا تضع النسخة الداكنة ذات اللون الذهبي فوق خلفية فاتحة منخفضة التباين.',
      preview: (
        <div className="w-full h-full flex items-center justify-center bg-[#D5C38A]/70 py-4">
          <WMonogram className="w-14 h-14 opacity-60" variant="dark" />
        </div>
      ),
    },
    {
      id: 'crowd',
      title: lang === 'en' ? 'Do not crowd or invert RTL orientation' : 'يُمنع تضييق الهوامش أو عكس الاتجاه',
      desc: lang === 'en' ? 'Never mirror the W monogram or pack slogans into the clear-space zone.' : 'لا تعكس الرمز الهندسي ولا تلصق النصوص داخل منطقة الأمان المحددة.',
      preview: (
        <div dir="ltr" className="flex items-center justify-center border border-[#F5F7FA]/40 px-2 py-1 -scale-x-100">
          <WMonogram className="w-11 h-11" variant="dark" />
          <span className="text-sm font-bold text-[#F5F7FA] tracking-tight ml-0.5">WADDAH AI</span>
        </div>
      ),
    },
  ];

  return (
    <div className="mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
        <h3 className="text-lg font-semibold text-[#F5F7FA]">
          {lang === 'en' ? 'Incorrect Logo Usage Examples' : 'أمثلة للاستخدام غير الصحيح للشعار'}
        </h3>
        <span className="text-xs text-[#A9B7C6]">
          {lang === 'en' ? 'Six prohibited modifications across all channels' : 'ست تعديلات محظورة في جميع القنوات الرقمية والمطبوعة'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {examples.map((item) => (
          <div key={item.id} className="border border-[#F5F7FA]/10 bg-[#0E1522] flex flex-col">
            <div className="relative h-36 bg-[#080D16] flex items-center justify-center overflow-hidden border-b border-[#F5F7FA]/10">
              {item.preview}
              <div className="absolute top-3 end-3 flex items-center gap-1 text-xs font-medium text-[#E57373]">
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Avoid' : 'تجنّب'}</span>
              </div>
            </div>
            <div className="p-5">
              <h4 className="text-sm font-semibold text-[#F5F7FA]">{item.title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A9B7C6]">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
