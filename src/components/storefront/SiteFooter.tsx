import { BRAND_META, Language } from '../../data/brandData';
import { OFFICIAL_ASSETS } from '../../data/products';
import { AppRoute } from './SiteHeader';

interface SiteFooterProps {
  lang: Language;
  onNavigate: (route: AppRoute) => void;
}

export function SiteFooter({ lang, onNavigate }: SiteFooterProps) {
  const isAr = lang === 'ar';

  const handleNav = (route: AppRoute) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <footer className="no-print border-t border-[#F5F7FA]/10 bg-[#080D16] py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#F5F7FA]/10">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a
              href="#/"
              onClick={handleNav('home')}
              dir="ltr"
              className="inline-block"
              aria-label="WADDAH AI"
            >
              <img
                src={OFFICIAL_ASSETS.logoHorizontalDark}
                alt="WADDAH AI"
                className="h-9 w-auto object-contain"
              />
            </a>
            <p className="mt-4 text-sm text-[#F5F7FA] leading-relaxed max-w-sm">
              {isAr ? BRAND_META.sloganAr : BRAND_META.positioningEn}
            </p>
            <p
              dir={isAr ? 'ltr' : 'rtl'}
              className={`mt-1.5 text-xs text-[#E8B84A]/90 max-w-sm ${
                isAr ? 'text-right' : 'text-left'
              }`}
            >
              {isAr ? BRAND_META.positioningEn : BRAND_META.sloganAr}
            </p>
            <p
              dir="ltr"
              className={`mt-5 text-xs text-[#A9B7C6] font-mono ${
                isAr ? 'text-right' : 'text-left'
              }`}
            >
              {BRAND_META.founder} · {BRAND_META.founderTitle}
            </p>
          </div>

          {/* Website Links */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold text-[#E8B84A] mb-4">
              {isAr ? 'الموقع والمتجر' : 'Website & Store'}
            </h2>
            <ul className="space-y-2.5 text-sm text-[#A9B7C6]">
              {[
                { route: 'home' as AppRoute, href: '#/', ar: 'الرئيسية', en: 'Home' },
                { route: 'about' as AppRoute, href: '#/about', ar: 'من نحن والمؤسس', en: 'About & Founder' },
                { route: 'store' as AppRoute, href: '#/store', ar: 'متجر التطبيقات', en: 'Application Store' },
                { route: 'downloads' as AppRoute, href: '#/downloads', ar: 'مركز التحميل', en: 'Download Center' },
                { route: 'support' as AppRoute, href: '#/support', ar: 'الدعم والتواصل', en: 'Support & Contact' },
              ].map((link) => (
                <li key={link.route}>
                  <a
                    href={link.href}
                    onClick={handleNav(link.route)}
                    className="hover:text-[#F5F7FA] transition-colors"
                  >
                    {isAr ? link.ar : link.en}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Preserved Identity Resources */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold text-[#E8B84A] mb-4">
              {isAr ? 'الهوية الرسمية والمراجعة' : 'Official Identity & QA'}
            </h2>
            <ul className="space-y-2.5 text-sm text-[#A9B7C6]">
              <li>
                <a
                  href="#/brand-guide"
                  onClick={handleNav('brand-guide')}
                  className="hover:text-[#F5F7FA] transition-colors"
                >
                  {isAr
                    ? 'دليل الهوية البصرية وحزمة الأصول'
                    : 'Brand Identity Guide & Assets Kit'}
                </a>
              </li>
              <li>
                <a
                  href="#/visual-quality-review"
                  onClick={handleNav('visual-quality-review')}
                  className="hover:text-[#F5F7FA] transition-colors"
                >
                  {isAr
                    ? 'مراجعة الجودة البصرية'
                    : 'Visual Quality Review'}
                </a>
              </li>
              <li>
                <a
                  href="#/manage"
                  onClick={handleNav('manage')}
                  className="text-xs text-[#A9B7C6]/80 hover:text-[#E8B84A] transition-colors"
                >
                  {isAr ? 'إدارة التطبيقات | App Manager' : 'App Manager | إدارة التطبيقات'}
                </a>
              </li>
            </ul>
            <p className="mt-5 text-xs text-[#A9B7C6] leading-relaxed">
              {isAr
                ? 'لا تُنشر أي روابط متجر أو بيانات اتصال غير موثقة. تُحدَّث الروابط الرسمية فور اعتماد كل إصدار.'
                : 'No unverified store links or contact details are published here. Official endpoints appear once each release is live.'}
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#A9B7C6]">
          <p dir="ltr" className={isAr ? 'text-right sm:text-right' : 'text-left'}>
            © {BRAND_META.year} WADDAH AI · {BRAND_META.descriptor}
          </p>
          <p>
            {isAr
              ? 'جميع المنتجات المستقلة تحمل اعتماد A WADDAH AI Product'
              : 'All independent products carry A WADDAH AI Product'}
          </p>
        </div>
      </div>
    </footer>
  );
}
