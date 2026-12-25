import { Suspense, lazy, useEffect, useState } from 'react';
import { Language } from './data/brandData';
import { StoreProduct } from './data/products';
import { ProductsProvider, useProducts } from './context/ProductsContext';
import { AppRoute, SiteHeader } from './components/storefront/SiteHeader';
import { SiteFooter } from './components/storefront/SiteFooter';
import { StoreHomePage } from './components/storefront/StoreHomePage';

const ProductDetailModal = lazy(() =>
  import('./components/storefront/ProductDetailModal').then((m) => ({
    default: m.ProductDetailModal,
  }))
);

const BrandManualPage = lazy(() =>
  import('./components/BrandManualPage').then((m) => ({ default: m.BrandManualPage }))
);
const VisualQualityReviewPage = lazy(() =>
  import('./components/VisualQualityReviewPage').then((m) => ({
    default: m.VisualQualityReviewPage,
  }))
);
const StoreAboutPage = lazy(() =>
  import('./components/storefront/StoreAboutPage').then((m) => ({
    default: m.StoreAboutPage,
  }))
);
const StoreCatalogPage = lazy(() =>
  import('./components/storefront/StoreCatalogPage').then((m) => ({
    default: m.StoreCatalogPage,
  }))
);
const StoreDownloadsPage = lazy(() =>
  import('./components/storefront/StoreDownloadsPage').then((m) => ({
    default: m.StoreDownloadsPage,
  }))
);
const StoreSupportPage = lazy(() =>
  import('./components/storefront/StoreSupportPage').then((m) => ({
    default: m.StoreSupportPage,
  }))
);
const AppManagerPage = lazy(() =>
  import('./components/storefront/AppManagerPage').then((m) => ({
    default: m.AppManagerPage,
  }))
);

const LANG_STORAGE_KEY = 'waddah_ai_lang';

const ROUTE_TO_HASH: Record<AppRoute, string> = {
  home: '#/',
  about: '#/about',
  store: '#/store',
  downloads: '#/downloads',
  support: '#/support',
  'brand-guide': '#/brand-guide',
  'visual-quality-review': '#/visual-quality-review',
  manage: '#/manage',
};

function parseRouteFromHash(rawHash: string): AppRoute {
  const normalized = rawHash.replace(/^#\/?/, '').trim().toLowerCase();
  switch (normalized) {
    case 'about':
      return 'about';
    case 'store':
      return 'store';
    case 'downloads':
      return 'downloads';
    case 'support':
      return 'support';
    case 'brand-guide':
      return 'brand-guide';
    case 'visual-quality-review':
      return 'visual-quality-review';
    case 'manage':
      return 'manage';
    default:
      return 'home';
  }
}

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

function getPageTitle(route: AppRoute, lang: Language): string {
  const isAr = lang === 'ar';
  switch (route) {
    case 'visual-quality-review':
      return isAr
        ? 'WADDAH AI — مراجعة الجودة البصرية'
        : 'WADDAH AI — Visual Quality Review';
    case 'brand-guide':
      return isAr
        ? 'WADDAH AI — دليل الهوية البصرية الرسمية'
        : 'WADDAH AI — Brand Identity Guide';
    case 'about':
      return isAr ? 'WADDAH AI — من نحن والمؤسس' : 'WADDAH AI — About & Founder';
    case 'store':
      return isAr
        ? 'WADDAH AI — متجر التطبيقات والمنتجات الرقمية'
        : 'WADDAH AI — Storefront & Digital Catalog';
    case 'downloads':
      return isAr
        ? 'WADDAH AI — مركز التحميل والتحديثات'
        : 'WADDAH AI — Download Center & Updates';
    case 'support':
      return isAr ? 'WADDAH AI — الدعم والتواصل' : 'WADDAH AI — Support & Contact';
    case 'manage':
      return isAr
        ? 'WADDAH AI — إدارة التطبيقات والكتالوج'
        : 'WADDAH AI — App Manager';
    default:
      return isAr
        ? 'WADDAH AI — الموقع الرسمي ومتجر التطبيقات'
        : 'WADDAH AI — Official Website & App Storefront';
  }
}

function AppShell() {
  const { items } = useProducts();
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRouteFromHash(window.location.hash)
  );
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const selectedProduct = selectedProductId
    ? items.find((item) => item.id === selectedProductId) ?? null
    : null;

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRouteFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = getPageTitle(route, lang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage access restrictions
    }
  }, [lang, route]);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    const targetHash = ROUTE_TO_HASH[nextRoute];
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLanguageChange = (nextLang: Language) => {
    if (nextLang !== lang) {
      setLang(nextLang);
    }
  };

  const handleSelectProduct = (product: StoreProduct) => {
    setSelectedProductId(product.id);
  };

  const isAr = lang === 'ar';

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#080D16] text-[#F5F7FA] overflow-x-hidden ${
        isAr ? 'font-[IBM_Plex_Sans_Arabic]' : ''
      }`}
    >
      <SiteHeader
        lang={lang}
        route={route}
        onNavigate={navigate}
        onLanguageChange={handleLanguageChange}
      />

      <div className="flex-1">
        <Suspense
          fallback={
            <div
              role="status"
              aria-live="polite"
              className="min-h-[calc(100vh-4rem)] min-h-[calc(100dvh-4rem)] flex items-center justify-center px-4 text-sm text-[#A9B7C6]"
            >
              <span>{isAr ? 'جارٍ تحميل الصفحة…' : 'Loading page…'}</span>
            </div>
          }
        >
          {route === 'home' && (
            <StoreHomePage
              lang={lang}
              onNavigate={navigate}
              onSelectProduct={handleSelectProduct}
            />
          )}

          {route === 'about' && (
            <StoreAboutPage lang={lang} onNavigate={navigate} />
          )}

          {route === 'store' && (
            <StoreCatalogPage
              lang={lang}
              onSelectProduct={handleSelectProduct}
            />
          )}

          {route === 'downloads' && (
            <StoreDownloadsPage
              lang={lang}
              onSelectProduct={handleSelectProduct}
            />
          )}

          {route === 'support' && <StoreSupportPage lang={lang} />}

          {route === 'manage' && (
            <AppManagerPage
              lang={lang}
              onOpenCatalog={() => navigate('store')}
            />
          )}

          {route === 'brand-guide' && (
            <BrandManualPage
              lang={lang}
              onOpenReview={() => navigate('visual-quality-review')}
              onBackToSite={() => navigate('home')}
            />
          )}

          {route === 'visual-quality-review' && (
            <VisualQualityReviewPage
              lang={lang}
              onBack={() => navigate('brand-guide')}
            />
          )}
        </Suspense>
      </div>

      <SiteFooter lang={lang} onNavigate={navigate} />

      {selectedProduct && (
        <Suspense fallback={null}>
          <ProductDetailModal
            product={selectedProduct}
            lang={lang}
            onClose={() => setSelectedProductId(null)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ProductsProvider>
      <AppShell />
    </ProductsProvider>
  );
}
