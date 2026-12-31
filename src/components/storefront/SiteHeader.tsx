import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Language } from '../../data/brandData';
import { OFFICIAL_ASSETS } from '../../data/products';

export type AppRoute =
  | 'home'
  | 'about'
  | 'store'
  | 'downloads'
  | 'support'
  | 'brand-guide'
  | 'visual-quality-review'
  | 'manage';

interface SiteHeaderProps {
  lang: Language;
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onLanguageChange: (lang: Language) => void;
}

const NAV_ITEMS: Array<{ route: AppRoute; ar: string; en: string; href: string }> = [
  { route: 'home', ar: 'الرئيسية', en: 'Home', href: '#/' },
  { route: 'about', ar: 'من نحن', en: 'About', href: '#/about' },
  { route: 'store', ar: 'المتجر', en: 'Store', href: '#/store' },
  { route: 'downloads', ar: 'التحميل', en: 'Downloads', href: '#/downloads' },
  { route: 'support', ar: 'الدعم', en: 'Support', href: '#/support' },
];

export function SiteHeader({
  lang,
  route,
  onNavigate,
  onLanguageChange,
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [identityOpen, setIdentityOpen] = useState(false);
  const identityMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);
  const isAr = lang === 'ar';

  const isIdentityRoute =
    route === 'brand-guide' || route === 'visual-quality-review';

  useEffect(() => {
    if (!mobileOpen && !identityOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileOpen) {
          setMobileOpen(false);
          mobileToggleRef.current?.focus();
        }
        if (identityOpen) {
          setIdentityOpen(false);
        }
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        identityOpen &&
        identityMenuRef.current &&
        !identityMenuRef.current.contains(e.target as Node)
      ) {
        setIdentityOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [mobileOpen, identityOpen]);

  const handleLinkClick = (target: AppRoute) => {
    setMobileOpen(false);
    setIdentityOpen(false);
    onNavigate(target);
  };

  const handleLanguageSwitch = (nextLang: Language) => {
    setMobileOpen(false);
    setIdentityOpen(false);
    onLanguageChange(nextLang);
  };

  const isNavActive = (itemRoute: AppRoute) => route === itemRoute;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E8B84A]/20 bg-[#080D16]/90 shadow-[0_8px_30px_rgba(0,0,0,0.18)] backdrop-blur-xl after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-gradient-to-r after:from-transparent after:via-[#E8B84A]/35 after:to-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-3 sm:gap-6">
        {/* Official Horizontal Logo SVG (always LTR protected) */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          dir="ltr"
          aria-label={isAr ? 'WADDAH AI — الرئيسية' : 'WADDAH AI — Home'}
          className="group inline-flex items-center shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#E8B84A]"
        >
          <img
            src={OFFICIAL_ASSETS.logoHorizontalDark}
            alt="WADDAH AI"
            className="h-7 sm:h-8 w-auto max-w-[156px] sm:max-w-[180px] object-contain transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <span className="hidden xl:flex flex-col ms-3 border-s border-[#E8B84A]/25 ps-3 leading-tight">
            <span className="text-[10px] font-semibold tracking-[0.18em] text-[#E8B84A]">WADDAH AI</span>
            <span className="mt-1 text-[10px] text-[#A9B7C6]">{isAr ? "ابتكار ذكي. حلول تصنع الفرق." : "Smart innovation. Solutions that make a difference."}</span>
          </span>
        </a>

        {/* Primary Desktop Navigation */}
        <nav
          aria-label={isAr ? 'التنقل الرئيسي' : 'Primary navigation'}
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.route);
            return (
              <a
                key={item.route}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#E8B84A]'
                    : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                }`}
              >
                {isAr ? item.ar : item.en}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#E8B84A]"
                  />
                )}
              </a>
            );
          })}

          <div ref={identityMenuRef} className="relative flex items-center">
            <button
              type="button"
              onClick={() => setIdentityOpen((prev) => !prev)}
              aria-expanded={identityOpen}
              aria-haspopup="menu"
              className={`relative inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isIdentityRoute
                  ? 'text-[#F5F7FA]'
                  : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
              }`}
            >
              <span>{isAr ? 'الهوية' : 'Brand'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  identityOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
              {isIdentityRoute && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#E8B84A]"
                />
              )}
            </button>

            {identityOpen && (
              <div
                role="menu"
                aria-label={isAr ? 'روابط الهوية والجودة' : 'Brand & QA links'}
                className={`absolute top-full mt-4 min-w-[220px] border border-[#F5F7FA]/15 bg-[#0E1522] p-1.5 shadow-xl z-50 ${
                  isAr ? 'left-0' : 'right-0'
                }`}
              >
                <a
                  role="menuitem"
                  href="#/brand-guide"
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick('brand-guide');
                  }}
                  aria-current={route === 'brand-guide' ? 'page' : undefined}
                  className={`block px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    route === 'brand-guide'
                      ? 'bg-[#123D63]/50 text-[#E8B84A]'
                      : 'text-[#A9B7C6] hover:text-[#F5F7FA] hover:bg-[#080D16]'
                  }`}
                >
                  {isAr ? 'دليل الهوية البصرية' : 'Brand Identity Guide'}
                </a>
                <a
                  role="menuitem"
                  href="#/visual-quality-review"
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick('visual-quality-review');
                  }}
                  aria-current={
                    route === 'visual-quality-review' ? 'page' : undefined
                  }
                  className={`block px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    route === 'visual-quality-review'
                      ? 'bg-[#123D63]/50 text-[#E8B84A]'
                      : 'text-[#A9B7C6] hover:text-[#F5F7FA] hover:bg-[#080D16]'
                  }`}
                >
                  {isAr ? 'مراجعة الجودة البصرية' : 'Visual Quality Review'}
                </a>
              </div>
            )}
          </div>
        </nav>

        {/* Language Toggle + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            role="group"
            aria-label={isAr ? 'اختيار اللغة' : 'Language selector'}
            dir="rtl"
            className="inline-flex items-center bg-[#0E1522] border border-[#F5F7FA]/15 p-0.5 text-xs font-medium shrink-0"
          >
            <button
              type="button"
              onClick={() => handleLanguageSwitch('ar')}
              aria-pressed={isAr}
              className={`px-2 sm:px-2.5 py-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                isAr
                  ? 'bg-[#E8B84A] text-[#080D16]'
                  : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
              }`}
            >
              العربية
            </button>
            <span className="text-[#F5F7FA]/25 px-0.5 select-none" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => handleLanguageSwitch('en')}
              aria-pressed={!isAr}
              className={`px-2 sm:px-2.5 py-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                !isAr
                  ? 'bg-[#E8B84A] text-[#080D16]'
                  : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
              }`}
            >
              English
            </button>
          </div>

          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-nav"
            aria-label={isAr ? 'قائمة التنقل' : 'Toggle navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 border border-[#F5F7FA]/15 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <nav
          id="mobile-site-nav"
          aria-label={isAr ? 'قائمة الجوال' : 'Mobile navigation'}
          className="lg:hidden border-t border-[#F5F7FA]/10 bg-[#080D16] px-4 py-4 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.route);
            return (
              <a
                key={item.route}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                aria-current={active ? 'page' : undefined}
                className={`block px-3 py-2.5 text-sm font-medium border transition-colors ${
                  active
                    ? 'border-[#E8B84A]/50 bg-[#0E1522] text-[#E8B84A]'
                    : 'border-transparent text-[#A9B7C6] hover:text-[#F5F7FA] hover:bg-[#0E1522]'
                }`}
              >
                {isAr ? item.ar : item.en}
              </a>
            );
          })}

          <div className="pt-3 mt-3 border-t border-[#F5F7FA]/10 grid grid-cols-1 gap-1">
            <a
              href="#/brand-guide"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('brand-guide');
              }}
              className={`block px-3 py-2 text-xs font-medium transition-colors ${
                route === 'brand-guide'
                  ? 'text-[#E8B84A]'
                  : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
              }`}
            >
              {isAr ? 'دليل الهوية البصرية (المرحلة 01–02)' : 'Brand Identity Guide (Phase 01–02)'}
            </a>
            <a
              href="#/visual-quality-review"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('visual-quality-review');
              }}
              className={`block px-3 py-2 text-xs font-medium transition-colors ${
                route === 'visual-quality-review'
                  ? 'text-[#E8B84A]'
                  : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
              }`}
            >
              {isAr ? 'مراجعة الجودة البصرية' : 'Visual Quality Review'}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
