import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ChangelogEntry,
  RELEASE_STATUS_META,
  STORE_PRODUCTS,
  StoreProduct,
} from '../data/products';

const STORAGE_KEY = 'waddah_ai_products_v1';

interface ProductsContextValue {
  items: StoreProduct[];
  apps: StoreProduct[];
  services: StoreProduct[];
  hasLocalEdits: boolean;
  updateItem: (id: string, patch: Partial<StoreProduct>) => void;
  addItem: (item: StoreProduct) => void;
  deleteItem: (id: string) => void;
  addChangelogEntry: (id: string, entry: ChangelogEntry) => void;
  resetToDefaults: () => void;
  exportJson: () => void;
}

const ProductsContext = createContext<ProductsContextValue | null>(null);

function sanitizeExternalUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

function sanitizeAssetUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('./') && !trimmed.includes('..') && !/[\s<>"'`\\]/.test(trimmed)) {
    return trimmed;
  }
  return sanitizeExternalUrl(trimmed);
}

function normalizeProduct(raw: Partial<StoreProduct>, fallbackIndex: number): StoreProduct | null {
  if (!raw || typeof raw.id !== 'string' || !raw.id.trim()) return null;
  const fullAr =
    typeof raw.fullDescriptionAr === 'string'
      ? raw.fullDescriptionAr
      : typeof raw.fullDescAr === 'string'
      ? raw.fullDescAr
      : '';
  const fullEn =
    typeof raw.fullDescriptionEn === 'string'
      ? raw.fullDescriptionEn
      : typeof raw.fullDescEn === 'string'
      ? raw.fullDescEn
      : '';
  const releaseStatus =
    raw.releaseStatus && raw.releaseStatus in RELEASE_STATUS_META
      ? raw.releaseStatus
      : 'in-development';
  const statusMeta = RELEASE_STATUS_META[releaseStatus];

  return {
    id: raw.id.trim(),
    slug: typeof raw.slug === 'string' && raw.slug.trim() ? raw.slug.trim() : raw.id.trim(),
    index:
      typeof raw.index === 'string' && raw.index.trim()
        ? raw.index.trim()
        : String(fallbackIndex + 1).padStart(2, '0'),
    itemType: raw.itemType === 'service-product' ? 'service-product' : 'app',
    category: raw.category ?? 'smart-education',
    nameAr: typeof raw.nameAr === 'string' ? raw.nameAr : raw.displayTitleAr ?? raw.id,
    nameEn: typeof raw.nameEn === 'string' ? raw.nameEn : raw.displayTitleEn ?? raw.id,
    displayTitleAr:
      typeof raw.displayTitleAr === 'string' && raw.displayTitleAr.trim()
        ? raw.displayTitleAr
        : raw.nameAr ?? raw.id,
    displayTitleEn:
      typeof raw.displayTitleEn === 'string' && raw.displayTitleEn.trim()
        ? raw.displayTitleEn
        : raw.nameEn ?? raw.id,
    shortDescAr: typeof raw.shortDescAr === 'string' ? raw.shortDescAr : '',
    shortDescEn: typeof raw.shortDescEn === 'string' ? raw.shortDescEn : '',
    fullDescAr: fullAr,
    fullDescEn: fullEn,
    fullDescriptionAr: fullAr,
    fullDescriptionEn: fullEn,
    featuresAr: Array.isArray(raw.featuresAr)
      ? raw.featuresAr.filter((s): s is string => typeof s === 'string')
      : [],
    featuresEn: Array.isArray(raw.featuresEn)
      ? raw.featuresEn.filter((s): s is string => typeof s === 'string')
      : [],
    iconUrl: sanitizeAssetUrl(raw.iconUrl),
    accentHex: typeof raw.accentHex === 'string' && raw.accentHex.trim() ? raw.accentHex : '#E8B84A',
    surfaceHex: typeof raw.surfaceHex === 'string' && raw.surfaceHex.trim() ? raw.surfaceHex : '#101826',
    textHex: typeof raw.textHex === 'string' && raw.textHex.trim() ? raw.textHex : '#F5F7FA',
    iconText: typeof raw.iconText === 'string' && raw.iconText.trim() ? raw.iconText : 'WA',
    version: typeof raw.version === 'string' && raw.version.trim() ? raw.version : '1.0.0',
    platforms:
      Array.isArray(raw.platforms) && raw.platforms.length > 0
        ? raw.platforms
        : raw.itemType === 'service-product'
        ? ['Excel / Sheets']
        : ['Android', 'Web'],
    androidFormat:
      typeof raw.androidFormat === 'string' && raw.androidFormat.trim()
        ? raw.androidFormat
        : raw.itemType === 'service-product'
        ? 'Digital Product'
        : 'APK / AAB Planned',
    releaseStatus,
    googlePlayStatus: releaseStatus,
    statusLabelAr:
      typeof raw.statusLabelAr === 'string' && raw.statusLabelAr.trim()
        ? raw.statusLabelAr
        : statusMeta.labelAr,
    statusLabelEn:
      typeof raw.statusLabelEn === 'string' && raw.statusLabelEn.trim()
        ? raw.statusLabelEn
        : statusMeta.labelEn,
    lastUpdated:
      typeof raw.lastUpdated === 'string' && raw.lastUpdated.trim()
        ? raw.lastUpdated
        : new Date().toISOString().slice(0, 10),
    changelog: Array.isArray(raw.changelog)
      ? raw.changelog.filter(
          (entry): entry is ChangelogEntry =>
            Boolean(entry) &&
            typeof entry.version === 'string' &&
            typeof entry.date === 'string'
        )
      : [],
    webLaunchUrl: sanitizeExternalUrl(raw.webLaunchUrl),
    googlePlayUrl: sanitizeExternalUrl(raw.googlePlayUrl),
    apkDownloadUrl: sanitizeExternalUrl(raw.apkDownloadUrl),
    endorsement: 'A WADDAH AI Product',
    audienceAr: typeof raw.audienceAr === 'string' ? raw.audienceAr : '',
    audienceEn: typeof raw.audienceEn === 'string' ? raw.audienceEn : '',
    previewImagePath:
      sanitizeAssetUrl(raw.previewImagePath) ??
      './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
  };
}

function loadInitialProducts(): { items: StoreProduct[]; hasLocalEdits: boolean } {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return { items: STORE_PRODUCTS, hasLocalEdits: false };
    }
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return { items: STORE_PRODUCTS, hasLocalEdits: false };
    }
    const normalized = parsed
      .map((entry, idx) => normalizeProduct(entry, idx))
      .filter((item): item is StoreProduct => item !== null);
    if (normalized.length === 0) {
      return { items: STORE_PRODUCTS, hasLocalEdits: false };
    }
    return { items: normalized, hasLocalEdits: true };
  } catch {
    return { items: STORE_PRODUCTS, hasLocalEdits: false };
  }
}

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(loadInitialProducts);

  const persist = useCallback((nextItems: StoreProduct[]) => {
    setState({ items: nextItems, hasLocalEdits: true });
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
    } catch {
      // Ignore quota / privacy mode storage restrictions
    }
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setState(loadInitialProducts());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const updateItem = useCallback(
    (id: string, patch: Partial<StoreProduct>) => {
      const today = new Date().toISOString().slice(0, 10);
      const next = state.items.map((item) => {
        if (item.id !== id) return item;
        const nextReleaseStatus = patch.releaseStatus ?? item.releaseStatus;
        const fullAr =
          patch.fullDescriptionAr ?? patch.fullDescAr ?? item.fullDescriptionAr;
        const fullEn =
          patch.fullDescriptionEn ?? patch.fullDescEn ?? item.fullDescriptionEn;
        const statusMeta = RELEASE_STATUS_META[nextReleaseStatus];
        return {
          ...item,
          ...patch,
          fullDescAr: fullAr,
          fullDescEn: fullEn,
          fullDescriptionAr: fullAr,
          fullDescriptionEn: fullEn,
          releaseStatus: nextReleaseStatus,
          googlePlayStatus: nextReleaseStatus,
          statusLabelAr:
            patch.statusLabelAr ??
            (patch.releaseStatus ? statusMeta.labelAr : item.statusLabelAr),
          statusLabelEn:
            patch.statusLabelEn ??
            (patch.releaseStatus ? statusMeta.labelEn : item.statusLabelEn),
          lastUpdated: patch.lastUpdated ?? today,
          iconUrl:
            'iconUrl' in patch ? sanitizeAssetUrl(patch.iconUrl) : item.iconUrl,
          previewImagePath:
            'previewImagePath' in patch
              ? sanitizeAssetUrl(patch.previewImagePath) ??
                './brand-assets/marketing/waddah-ai-product-showcase-template.svg'
              : item.previewImagePath,
          webLaunchUrl:
            'webLaunchUrl' in patch
              ? sanitizeExternalUrl(patch.webLaunchUrl)
              : item.webLaunchUrl,
          googlePlayUrl:
            'googlePlayUrl' in patch
              ? sanitizeExternalUrl(patch.googlePlayUrl)
              : item.googlePlayUrl,
          apkDownloadUrl:
            'apkDownloadUrl' in patch
              ? sanitizeExternalUrl(patch.apkDownloadUrl)
              : item.apkDownloadUrl,
          endorsement: 'A WADDAH AI Product' as const,
        };
      });
      persist(next);
    },
    [state.items, persist]
  );

  const addItem = useCallback(
    (newItem: StoreProduct) => {
      const nextIndex = String(state.items.length + 1).padStart(2, '0');
      const normalized = normalizeProduct(
        { ...newItem, index: newItem.index || nextIndex },
        state.items.length
      );
      if (!normalized) return;
      persist([...state.items, normalized]);
    },
    [state.items, persist]
  );

  const deleteItem = useCallback(
    (id: string) => {
      const next = state.items
        .filter((item) => item.id !== id)
        .map((item, idx) => ({ ...item, index: String(idx + 1).padStart(2, '0') }));
      persist(next);
    },
    [state.items, persist]
  );

  const addChangelogEntry = useCallback(
    (id: string, entry: ChangelogEntry) => {
      const next = state.items.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          version: entry.version.trim() || item.version,
          lastUpdated: entry.date.trim() || new Date().toISOString().slice(0, 10),
          changelog: [entry, ...item.changelog],
        };
      });
      persist(next);
    },
    [state.items, persist]
  );

  const resetToDefaults = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    setState({ items: STORE_PRODUCTS, hasLocalEdits: false });
  }, []);

  const exportJson = useCallback(() => {
    const payload = JSON.stringify(state.items, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'waddah-ai-products.json';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }, [state.items]);

  const value = useMemo<ProductsContextValue>(() => {
    const apps = state.items.filter((item) => item.itemType === 'app');
    const services = state.items.filter((item) => item.itemType === 'service-product');
    return {
      items: state.items,
      apps,
      services,
      hasLocalEdits: state.hasLocalEdits,
      updateItem,
      addItem,
      deleteItem,
      addChangelogEntry,
      resetToDefaults,
      exportJson,
    };
  }, [
    state.items,
    state.hasLocalEdits,
    updateItem,
    addItem,
    deleteItem,
    addChangelogEntry,
    resetToDefaults,
    exportJson,
  ]);

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return ctx;
}
