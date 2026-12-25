import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  History,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { Language } from '../../data/brandData';
import {
  ChangelogEntry,
  ItemType,
  PRODUCT_CATEGORIES,
  ProductCategoryId,
  RELEASE_STATUS_META,
  ReleaseStatus,
  STORE_PRODUCTS,
  StoreProduct,
} from '../../data/products';
import {
  isValidAssetUrlInput,
  isValidExternalUrlInput,
  useProducts,
} from '../../context/ProductsContext';
import { ItemIcon } from './ItemIcon';

interface AppManagerPageProps {
  lang: Language;
  onOpenCatalog: () => void;
}

interface EditorForm {
  id: string;
  itemType: ItemType;
  category: Exclude<ProductCategoryId, 'all'>;
  nameAr: string;
  nameEn: string;
  displayTitleAr: string;
  displayTitleEn: string;
  shortDescAr: string;
  shortDescEn: string;
  fullDescriptionAr: string;
  fullDescriptionEn: string;
  featuresArText: string;
  featuresEnText: string;
  audienceAr: string;
  audienceEn: string;
  iconUrl: string;
  iconText: string;
  accentHex: string;
  surfaceHex: string;
  version: string;
  releaseStatus: ReleaseStatus;
  lastUpdated: string;
  androidFormat: string;
  webLaunchUrl: string;
  googlePlayUrl: string;
  apkDownloadUrl: string;
}

interface ChangelogForm {
  version: string;
  date: string;
  titleAr: string;
  titleEn: string;
  notesArText: string;
  notesEnText: string;
}

function toEditorForm(item: StoreProduct): EditorForm {
  return {
    id: item.id,
    itemType: item.itemType,
    category: item.category,
    nameAr: item.nameAr,
    nameEn: item.nameEn,
    displayTitleAr: item.displayTitleAr,
    displayTitleEn: item.displayTitleEn,
    shortDescAr: item.shortDescAr,
    shortDescEn: item.shortDescEn,
    fullDescriptionAr: item.fullDescriptionAr || item.fullDescAr,
    fullDescriptionEn: item.fullDescriptionEn || item.fullDescEn,
    featuresArText: item.featuresAr.join('\n'),
    featuresEnText: item.featuresEn.join('\n'),
    audienceAr: item.audienceAr,
    audienceEn: item.audienceEn,
    iconUrl: item.iconUrl ?? '',
    iconText: item.iconText,
    accentHex: item.accentHex,
    surfaceHex: item.surfaceHex,
    version: item.version,
    releaseStatus: item.releaseStatus,
    lastUpdated: item.lastUpdated,
    androidFormat: item.androidFormat,
    webLaunchUrl: item.webLaunchUrl ?? '',
    googlePlayUrl: item.googlePlayUrl ?? '',
    apkDownloadUrl: item.apkDownloadUrl ?? '',
  };
}

function createBlankChangelog(defaultVersion: string): ChangelogForm {
  return {
    version: defaultVersion,
    date: new Date().toISOString().slice(0, 10),
    titleAr: '',
    titleEn: '',
    notesArText: '',
    notesEnText: '',
  };
}

function linesToArray(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

const EDITABLE_CATEGORIES = PRODUCT_CATEGORIES.filter(
  (c): c is typeof c & { id: Exclude<ProductCategoryId, 'all'> } => c.id !== 'all'
);

export function AppManagerPage({ lang, onOpenCatalog }: AppManagerPageProps) {
  const isAr = lang === 'ar';
  const {
    items,
    apps,
    services,
    hasLocalEdits,
    storageError,
    updateItem,
    addItem,
    deleteItem,
    addChangelogEntry,
    resetToDefaults,
    exportJson,
  } = useProducts();

  const [listFilter, setListFilter] = useState<'all' | ItemType>('all');
  const [selectedId, setSelectedId] = useState<string>(() => items[0]?.id ?? STORE_PRODUCTS[0].id);
  const [form, setForm] = useState<EditorForm>(() =>
    toEditorForm(items[0] ?? STORE_PRODUCTS[0])
  );
  const [changelogForm, setChangelogForm] = useState<ChangelogForm>(() =>
    createBlankChangelog(items[0]?.version ?? '1.0.0')
  );
  type SaveNoticeKey =
    | 'saved'
    | 'added-persisted'
    | 'added-memory'
    | 'reset-restored'
    | 'deleted';
  type SaveErrorKey =
    | 'missing-name'
    | 'invalid-icon'
    | 'invalid-url'
    | 'save-failed'
    | 'save-memory-only'
    | 'add-duplicate'
    | 'add-failed'
    | 'reset-memory-only'
    | 'delete-memory-only';
  type ChangelogNoticeKey =
    | 'missing-fields'
    | 'append-failed'
    | 'added-persisted'
    | 'added-memory';

  const [saveNoticeKey, setSaveNoticeKey] = useState<SaveNoticeKey | null>(null);
  const [saveErrorKey, setSaveErrorKey] = useState<SaveErrorKey | null>(null);
  const [changelogNoticeKey, setChangelogNoticeKey] = useState<ChangelogNoticeKey | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const saveNoticeMessages: Record<SaveNoticeKey, { ar: string; en: string }> = {
    saved: {
      ar: 'تم حفظ التعديلات محلياً وتحديث المتجر فوراً.',
      en: 'Changes saved locally and reflected across the site.',
    },
    'added-persisted': {
      ar: 'تمت إضافة عنصر جديد — يمكنك تعديله الآن.',
      en: 'New item added — edit details below.',
    },
    'added-memory': {
      ar: 'أُضيف العنصر مؤقتاً، لكن تعذّر الحفظ في localStorage.',
      en: 'Item added in memory, but localStorage write failed.',
    },
    'reset-restored': {
      ar: 'تمت استعادة البيانات الافتراضية الرسمية.',
      en: 'Restored default official catalog data.',
    },
    deleted: {
      ar: 'تم حذف العنصر من السجل المحلي.',
      en: 'Item removed from local registry.',
    },
  };

  const saveErrorMessages: Record<SaveErrorKey, { ar: string; en: string }> = {
    'missing-name': {
      ar: 'يرجى إدخال اسم العنصر بالعربية أو بالإنجليزية قبل الحفظ.',
      en: 'Please enter an Arabic or English name before saving.',
    },
    'invalid-icon': {
      ar: 'رابط الأيقونة غير صالح. استخدم مساراً نسبياً آمناً يبدأ بـ ./ أو رابط http/https صحيح.',
      en: 'Invalid iconUrl. Use a safe relative path starting with ./ or a valid http/https URL.',
    },
    'invalid-url': {
      ar: 'أحد الروابط الخارجية غير صالح. اترك الحقل فارغاً أو أدخل رابطاً يبدأ بـ https:// أو http://.',
      en: 'One or more external URLs are invalid. Leave empty or enter a valid https:// or http:// URL.',
    },
    'save-failed': {
      ar: 'تعذّر حفظ التعديلات. تحقق من صحة البيانات.',
      en: 'Could not save changes. Please verify your inputs.',
    },
    'save-memory-only': {
      ar: 'تم تحديث العرض مؤقتاً لكن تعذّر الحفظ في المتصفح (localStorage). قد تُفقد التعديلات عند إعادة التحميل.',
      en: 'Updated in memory, but browser localStorage write failed. Changes may not survive reload.',
    },
    'add-duplicate': {
      ar: 'تعذرت الإضافة: معرّف العنصر مكرر.',
      en: 'Could not add item: duplicate ID.',
    },
    'add-failed': {
      ar: 'تعذرت إضافة العنصر الجديد.',
      en: 'Could not add new item.',
    },
    'reset-memory-only': {
      ar: 'استُعيدت البيانات مؤقتاً، لكن تعذّر مسح localStorage في المتصفح.',
      en: 'Defaults restored in memory, but browser localStorage could not be cleared.',
    },
    'delete-memory-only': {
      ar: 'حُذف العنصر مؤقتاً، لكن تعذّر حفظ التغيير في localStorage.',
      en: 'Item removed in memory, but localStorage write failed.',
    },
  };

  const changelogNoticeMessages: Record<ChangelogNoticeKey, { ar: string; en: string }> = {
    'missing-fields': {
      ar: 'يرجى إدخال رقم الإصدار وعنوان التحديث.',
      en: 'Please enter a version number and update title.',
    },
    'append-failed': {
      ar: 'تعذّرت إضافة التحديث.',
      en: 'Failed to append release entry.',
    },
    'added-persisted': {
      ar: 'تمت إضافة التحديث وظهوره فوراً في التفاصيل ومركز التحميل.',
      en: 'Changelog entry added and synced to Details & Downloads.',
    },
    'added-memory': {
      ar: 'أُضيف التحديث مؤقتاً لكن تعذّر الحفظ في localStorage.',
      en: 'Entry added in memory, but localStorage write failed.',
    },
  };

  const saveNotice = saveNoticeKey ? (isAr ? saveNoticeMessages[saveNoticeKey].ar : saveNoticeMessages[saveNoticeKey].en) : null;
  const saveError = saveErrorKey ? (isAr ? saveErrorMessages[saveErrorKey].ar : saveErrorMessages[saveErrorKey].en) : null;
  const changelogNotice = changelogNoticeKey
    ? isAr
      ? changelogNoticeMessages[changelogNoticeKey].ar
      : changelogNoticeMessages[changelogNoticeKey].en
    : null;

  const saveTimerRef = useRef<number | null>(null);
  const changelogTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
      if (changelogTimerRef.current !== null) window.clearTimeout(changelogTimerRef.current);
    };
  }, []);

  const visibleItems = useMemo(() => {
    if (listFilter === 'all') return items;
    return items.filter((item) => item.itemType === listFilter);
  }, [items, listFilter]);

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedId) ?? items[0] ?? null,
    [items, selectedId]
  );

  useEffect(() => {
    if (!selectedItem) return;
    if (selectedItem.id !== selectedId) {
      setSelectedId(selectedItem.id);
    }
    setForm(toEditorForm(selectedItem));
    setChangelogForm(createBlankChangelog(selectedItem.version));
    setConfirmDelete(false);
  }, [selectedItem?.id]);

  const showTransient = <T extends string>(
    setter: (v: T | null) => void,
    timerRef: React.MutableRefObject<number | null>,
    key: T
  ) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setter(key);
    timerRef.current = window.setTimeout(() => {
      setter(null);
      timerRef.current = null;
    }, 3600);
  };

  const clearSaveNotice = () => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    setSaveNoticeKey(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    setSaveErrorKey(null);

    if (!form.nameAr.trim() && !form.nameEn.trim()) {
      clearSaveNotice();
      setSaveErrorKey('missing-name');
      return;
    }

    if (!isValidAssetUrlInput(form.iconUrl)) {
      clearSaveNotice();
      setSaveErrorKey('invalid-icon');
      return;
    }

    if (
      !isValidExternalUrlInput(form.webLaunchUrl) ||
      !isValidExternalUrlInput(form.googlePlayUrl) ||
      !isValidExternalUrlInput(form.apkDownloadUrl)
    ) {
      clearSaveNotice();
      setSaveErrorKey('invalid-url');
      return;
    }

    const statusMeta = RELEASE_STATUS_META[form.releaseStatus];
    const result = updateItem(selectedItem.id, {
      itemType: form.itemType,
      category: form.category,
      nameAr: form.nameAr.trim() || selectedItem.nameAr,
      nameEn: form.nameEn.trim() || selectedItem.nameEn,
      displayTitleAr: form.displayTitleAr.trim() || form.nameAr.trim() || selectedItem.displayTitleAr,
      displayTitleEn: form.displayTitleEn.trim() || form.nameEn.trim() || selectedItem.displayTitleEn,
      shortDescAr: form.shortDescAr.trim(),
      shortDescEn: form.shortDescEn.trim(),
      fullDescriptionAr: form.fullDescriptionAr.trim(),
      fullDescriptionEn: form.fullDescriptionEn.trim(),
      featuresAr: linesToArray(form.featuresArText),
      featuresEn: linesToArray(form.featuresEnText),
      audienceAr: form.audienceAr.trim(),
      audienceEn: form.audienceEn.trim(),
      iconUrl: form.iconUrl.trim() || null,
      iconText: form.iconText.trim() || 'WA',
      accentHex: form.accentHex.trim() || '#E8B84A',
      surfaceHex: form.surfaceHex.trim() || '#101826',
      version: form.version.trim() || '1.0.0',
      releaseStatus: form.releaseStatus,
      statusLabelAr: statusMeta.labelAr,
      statusLabelEn: statusMeta.labelEn,
      lastUpdated: form.lastUpdated.trim() || new Date().toISOString().slice(0, 10),
      androidFormat: form.androidFormat.trim() || 'Planned',
      webLaunchUrl: form.webLaunchUrl.trim() || null,
      googlePlayUrl: form.googlePlayUrl.trim() || null,
      apkDownloadUrl: form.apkDownloadUrl.trim() || null,
    });

    if (!result.ok) {
      clearSaveNotice();
      setSaveErrorKey('save-failed');
      return;
    }

    if (!result.persisted) {
      clearSaveNotice();
      setSaveErrorKey('save-memory-only');
      return;
    }

    showTransient(setSaveNoticeKey, saveTimerRef, 'saved');
  };

  const handleAddNew = () => {
    const uid = `item-${Date.now().toString(36)}`;
    const today = new Date().toISOString().slice(0, 10);
    const defaultType: ItemType = listFilter === 'service-product' ? 'service-product' : 'app';
    const newItem: StoreProduct = {
      id: uid,
      slug: uid,
      index: String(items.length + 1).padStart(2, '0'),
      itemType: defaultType,
      category: defaultType === 'app' ? 'smart-education' : 'excel-sheets',
      nameAr: defaultType === 'app' ? 'تطبيق جديد' : 'منتج رقمي جديد',
      nameEn: defaultType === 'app' ? 'New Application' : 'New Digital Product',
      displayTitleAr: defaultType === 'app' ? 'تطبيق جديد' : 'منتج رقمي جديد',
      displayTitleEn: defaultType === 'app' ? 'New Application' : 'New Digital Product',
      shortDescAr: 'وصف موجز للمنتج أو التطبيق الجديد.',
      shortDescEn: 'Short description for the new app or digital product.',
      fullDescAr: 'أضف الوصف التفصيلي هنا.',
      fullDescEn: 'Add the full detailed description here.',
      fullDescriptionAr: 'أضف الوصف التفصيلي هنا.',
      fullDescriptionEn: 'Add the full detailed description here.',
      featuresAr: ['ميزة رئيسية أولى.'],
      featuresEn: ['First key capability.'],
      iconUrl: null,
      accentHex: '#E8B84A',
      surfaceHex: '#101826',
      textHex: '#F5F7FA',
      iconText: defaultType === 'app' ? 'WA' : 'DP',
      version: '1.0.0-dev',
      platforms: defaultType === 'app' ? ['Android', 'Web'] : ['Excel / Sheets'],
      androidFormat: defaultType === 'app' ? 'APK / AAB Planned' : 'Excel / Google Sheets',
      releaseStatus: 'in-development',
      googlePlayStatus: 'in-development',
      statusLabelAr: RELEASE_STATUS_META['in-development'].labelAr,
      statusLabelEn: RELEASE_STATUS_META['in-development'].labelEn,
      lastUpdated: today,
      changelog: [
        {
          version: '1.0.0-dev',
          date: today,
          titleAr: 'إنشاء السجل الأولي',
          titleEn: 'Initial item created',
          notesAr: ['تمت إضافة العنصر من لوحة إدارة التطبيقات.'],
          notesEn: ['Created from the local App Manager console.'],
        },
      ],
      webLaunchUrl: null,
      googlePlayUrl: null,
      apkDownloadUrl: null,
      endorsement: 'A WADDAH AI Product',
      audienceAr: 'الجمهور المستهدف',
      audienceEn: 'Target audience',
      previewImagePath: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
    };
    const result = addItem(newItem);
    if (!result.ok) {
      clearSaveNotice();
      setSaveErrorKey(result.error === 'duplicate' ? 'add-duplicate' : 'add-failed');
      return;
    }
    setSaveErrorKey(null);
    setSelectedId(uid);
    setForm(toEditorForm(newItem));
    setChangelogForm(createBlankChangelog(newItem.version));
    showTransient(
      setSaveNoticeKey,
      saveTimerRef,
      result.persisted ? 'added-persisted' : 'added-memory'
    );
  };

  const handleAddChangelog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    if (!changelogForm.version.trim() || (!changelogForm.titleAr.trim() && !changelogForm.titleEn.trim())) {
      showTransient(setChangelogNoticeKey, changelogTimerRef, 'missing-fields');
      return;
    }
    const entry: ChangelogEntry = {
      version: changelogForm.version.trim(),
      date: changelogForm.date.trim() || new Date().toISOString().slice(0, 10),
      titleAr: changelogForm.titleAr.trim() || changelogForm.titleEn.trim(),
      titleEn: changelogForm.titleEn.trim() || changelogForm.titleAr.trim(),
      notesAr: linesToArray(changelogForm.notesArText),
      notesEn: linesToArray(changelogForm.notesEnText),
    };
    const result = addChangelogEntry(selectedItem.id, entry);
    if (!result.ok) {
      showTransient(setChangelogNoticeKey, changelogTimerRef, 'append-failed');
      return;
    }
    setForm((prev) => ({
      ...prev,
      version: entry.version,
      lastUpdated: entry.date,
    }));
    setChangelogForm(createBlankChangelog(entry.version));
    showTransient(
      setChangelogNoticeKey,
      changelogTimerRef,
      result.persisted ? 'added-persisted' : 'added-memory'
    );
  };

  const handleConfirmReset = () => {
    const result = resetToDefaults();
    setConfirmReset(false);
    const firstDefault = STORE_PRODUCTS[0];
    setSelectedId(firstDefault.id);
    setForm(toEditorForm(firstDefault));
    setChangelogForm(createBlankChangelog(firstDefault.version));
    if (result.persisted) {
      setSaveErrorKey(null);
      showTransient(setSaveNoticeKey, saveTimerRef, 'reset-restored');
    } else {
      clearSaveNotice();
      setSaveErrorKey('reset-memory-only');
    }
  };

  const handleConfirmDelete = () => {
    if (!selectedItem || items.length <= 1) return;
    const remaining = items.find((i) => i.id !== selectedItem.id);
    const result = deleteItem(selectedItem.id);
    setConfirmDelete(false);
    if (!result.ok) return;
    if (remaining) {
      setSelectedId(remaining.id);
    }
    if (result.persisted) {
      setSaveErrorKey(null);
      showTransient(setSaveNoticeKey, saveTimerRef, 'deleted');
    } else {
      clearSaveNotice();
      setSaveErrorKey('delete-memory-only');
    }
  };

  return (
    <main>
      {/* Header */}
      <section className="py-10 sm:py-14 border-b border-[#F5F7FA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p
                className={`text-xs font-medium text-[#E8B84A] ${
                  isAr ? '' : 'tracking-[0.2em] uppercase'
                }`}
              >
                {isAr ? 'لوحة إدارة التطبيقات والكتالوج' : 'App & Catalog Management Console'}
              </p>
              <h1 className="mt-2.5 text-2xl sm:text-3xl lg:text-4xl font-bold text-[#F5F7FA] leading-tight">
                {isAr ? 'إدارة التطبيقات والمنتجات والتحديثات' : 'Manage Apps, Products & Updates'}
              </h1>
              <p className="mt-3 text-xs sm:text-sm text-[#A9B7C6] leading-relaxed">
                {isAr
                  ? 'تنبيه مهم: تُحفظ جميع التعديلات محلياً داخل هذا المتصفح فقط (localStorage: waddah_ai_products_v1). هذه اللوحة لا تعدّل مستودع GitHub مباشرة؛ لنشر التغييرات للجميع صدّر ملف JSON وحدّث src/data/products.ts يدوياً.'
                  : 'Notice: All edits are saved locally in this browser only (localStorage: waddah_ai_products_v1). This console cannot modify the GitHub repository directly; export JSON and update src/data/products.ts manually to publish changes.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleAddNew}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'إضافة عنصر جديد' : 'Add New Item'}</span>
              </button>

              <button
                type="button"
                onClick={exportJson}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/40 hover:border-[#E8B84A] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0 text-[#E8B84A]" aria-hidden="true" />
                <span>{isAr ? 'تصدير JSON' : 'Export JSON'}</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmReset((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/20 text-[#A9B7C6] hover:text-[#F5F7FA] hover:border-[#E8B84A] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'إعادة الضبط للافتراضي' : 'Reset to Default'}</span>
              </button>
            </div>
          </div>

          {/* Local status + Reset confirmation */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs border-t border-[#F5F7FA]/10 pt-4">
            <p className={`text-[#A9B7C6] ${isAr ? '' : 'font-mono'}`}>
              {isAr ? (
                <>
                  العناصر:{' '}
                  <span dir="ltr" className="font-mono tabular-nums">{items.length}</span> (
                  <span dir="ltr" className="font-mono tabular-nums">{apps.length}</span> تطبيقات ·{' '}
                  <span dir="ltr" className="font-mono tabular-nums">{services.length}</span> منتجات رقمية وخدمات) ·{' '}
                </>
              ) : (
                `Total: ${items.length} (${apps.length} Apps · ${services.length} Products/Services) · `
              )}
              <span className={hasLocalEdits ? 'text-[#E8B84A]' : 'text-[#A9B7C6]'}>
                {hasLocalEdits
                  ? isAr
                    ? 'توجد تعديلات محلية نشطة'
                    : 'Local edits active'
                  : isAr
                  ? 'يعرض البيانات الافتراضية'
                  : 'Using default data'}
              </span>
            </p>

            <button
              type="button"
              onClick={onOpenCatalog}
              className="text-xs font-medium text-[#E8B84A] hover:text-[#F0C764] transition-colors cursor-pointer"
            >
              {isAr ? 'معاينة المتجر المباشر' : 'Preview Live Store'}
            </button>
          </div>

          {confirmReset && (
            <div className="border border-[#E8B84A]/50 bg-[#0E1522] p-4 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-[#F5F7FA]">
                {isAr
                  ? 'هل أنت متأكد من مسح جميع التعديلات المحلية واستعادة البيانات الافتراضية من src/data/products.ts؟'
                  : 'Are you sure you want to discard all local edits and restore default data from src/data/products.ts?'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] cursor-pointer"
                >
                  {isAr ? 'نعم، إعادة الضبط' : 'Confirm Reset'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3.5 py-1.5 text-xs font-medium border border-[#F5F7FA]/20 text-[#A9B7C6] hover:text-[#F5F7FA] cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          {(saveError || storageError) && (
            <div
              role="alert"
              className="border border-red-400/50 bg-[#1B1216] px-4 py-3 text-xs sm:text-sm text-red-200 leading-relaxed"
            >
              {saveError ||
                (isAr
                  ? 'تنبيه تخزين: تعذّر الوصول الكامل إلى localStorage في هذا المتصفح.'
                  : 'Storage warning: browser localStorage access is currently unavailable.')}
            </div>
          )}

          {saveNotice && (
            <div
              role="status"
              className="border border-[#E8B84A]/40 bg-[#0E1522] px-4 py-3 text-xs sm:text-sm text-[#E8B84A] flex items-center gap-2"
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{saveNotice}</span>
            </div>
          )}
        </div>
      </section>

      {/* Main Editor Grid */}
      <section className="py-10 sm:py-14 bg-[#0A101B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar List */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="grid grid-cols-3 border border-[#F5F7FA]/15 bg-[#0E1522] p-0.5 text-[11px] sm:text-xs font-medium">
              {(
                [
                  { id: 'all' as const, ar: `الكل (${items.length})`, en: `All (${items.length})` },
                  { id: 'app' as const, ar: `تطبيقات (${apps.length})`, en: `Apps (${apps.length})` },
                  {
                    id: 'service-product' as const,
                    ar: `خدمات (${services.length})`,
                    en: `Digital (${services.length})`,
                  },
                ]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setListFilter(tab.id)}
                  className={`py-2 px-1 transition-colors cursor-pointer whitespace-nowrap ${
                    listFilter === tab.id
                      ? 'bg-[#E8B84A] text-[#080D16]'
                      : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                  }`}
                >
                  {isAr ? tab.ar : tab.en}
                </button>
              ))}
            </div>

            <div className="border border-[#F5F7FA]/10 bg-[#0E1522] divide-y divide-[#F5F7FA]/10 max-h-[60vh] lg:max-h-[75vh] overflow-y-auto">
              {visibleItems.length === 0 ? (
                <p className="p-4 text-xs text-[#A9B7C6] text-center">
                  {isAr ? 'لا توجد عناصر ضمن هذا التصنيف.' : 'No items in this filter.'}
                </p>
              ) : (
                visibleItems.map((item) => {
                  const active = selectedItem?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id);
                        setSaveErrorKey(null);
                      }}
                      className={`w-full text-start p-3.5 flex items-center gap-3 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#123D63]/45 border-s-2 border-[#E8B84A]'
                          : 'hover:bg-[#080D16]/60'
                      }`}
                    >
                      <ItemIcon product={item} lang={lang} sizeClass="w-10 h-10" textSizeClass="text-xs" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#F5F7FA] truncate">
                          {isAr ? item.displayTitleAr : item.displayTitleEn}
                        </p>
                        <p className={`text-[11px] text-[#A9B7C6] truncate ${isAr ? '' : 'font-mono'}`}>
                          {item.itemType === 'app'
                            ? isAr
                              ? 'تطبيق'
                              : 'app'
                            : isAr
                            ? 'منتج رقمي / خدمة'
                            : 'service-product'}{' '}
                          · <span dir="ltr" className="font-mono">v{item.version}</span>
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Active Item Form */}
          {selectedItem && (
            <div className="lg:col-span-8 space-y-8 min-w-0">
              <form
                onSubmit={handleSave}
                noValidate
                className="border border-[#F5F7FA]/10 bg-[#0E1522] p-5 sm:p-7 space-y-6"
              >
                {/* Live Icon Preview + Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#F5F7FA]/10">
                  <div className="flex items-center gap-4 min-w-0">
                    <ItemIcon
                      product={{
                        iconUrl: form.iconUrl.trim() || null,
                        iconText: form.iconText || 'WA',
                        surfaceHex: form.surfaceHex || '#101826',
                        textHex: selectedItem.textHex,
                        accentHex: form.accentHex || '#E8B84A',
                        nameAr: form.nameAr,
                        nameEn: form.nameEn,
                      }}
                      lang={lang}
                      sizeClass="w-14 h-14"
                      textSizeClass="text-base"
                    />
                    <div className="min-w-0">
                      <p dir="ltr" className="font-mono text-xs text-[#E8B84A]">
                        ID: {selectedItem.id}
                      </p>
                      <h2 className="text-lg font-semibold text-[#F5F7FA] truncate">
                        {isAr ? form.displayTitleAr : form.displayTitleEn}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{isAr ? 'حفظ التعديلات' : 'Save Changes'}</span>
                    </button>

                    {items.length > 1 && !confirmDelete && (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        aria-label={isAr ? 'حذف العنصر' : 'Delete item'}
                        className="inline-flex items-center justify-center w-9 h-9 border border-[#F5F7FA]/15 text-[#A9B7C6] hover:text-[#E8B84A] hover:border-[#E8B84A] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {confirmDelete && (
                  <div className="border border-[#E8B84A]/50 bg-[#080D16] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="text-[#F5F7FA]">
                      {isAr ? 'تأكيد حذف هذا العنصر من الكتالوج المحلي؟' : 'Delete this item from local catalog?'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleConfirmDelete}
                        className="px-3 py-1 bg-[#E8B84A] text-[#080D16] font-semibold cursor-pointer"
                      >
                        {isAr ? 'تأكيد الحذف' : 'Delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-3 py-1 border border-[#F5F7FA]/20 text-[#A9B7C6] cursor-pointer"
                      >
                        {isAr ? 'إلغاء' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Classification & Release */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                      {isAr ? 'النوع (itemType)' : 'Item Type'}
                    </label>
                    <select
                      value={form.itemType}
                      onChange={(e) => {
                        const nextType = e.target.value as ItemType;
                        setForm((prev) => {
                          const currentCat = PRODUCT_CATEGORIES.find((c) => c.id === prev.category);
                          const catMatches =
                            currentCat &&
                            currentCat.id !== 'all' &&
                            (currentCat.scope === 'all' || currentCat.scope === nextType);
                          const nextCategory = catMatches
                            ? prev.category
                            : nextType === 'app'
                            ? 'smart-education'
                            : 'excel-sheets';
                          return {
                            ...prev,
                            itemType: nextType,
                            category: nextCategory,
                          };
                        });
                      }}
                      className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                    >
                      <option value="app">{isAr ? 'تطبيق رسمي (app)' : 'Application (app)'}</option>
                      <option value="service-product">
                        {isAr
                          ? 'منتج رقمي / خدمة (service-product)'
                          : 'Digital Product / Service (service-product)'}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                      {isAr ? 'التصنيف' : 'Category'}
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          category: e.target.value as Exclude<ProductCategoryId, 'all'>,
                        }))
                      }
                      className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                    >
                      {EDITABLE_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {isAr ? cat.labelAr : cat.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                      {isAr ? 'حالة الإصدار (releaseStatus)' : 'Release Status'}
                    </label>
                    <select
                      value={form.releaseStatus}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          releaseStatus: e.target.value as ReleaseStatus,
                        }))
                      }
                      className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                    >
                      {(Object.keys(RELEASE_STATUS_META) as ReleaseStatus[]).map((status) => (
                        <option key={status} value={status}>
                          {isAr
                            ? RELEASE_STATUS_META[status].labelAr
                            : RELEASE_STATUS_META[status].labelEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'رقم الإصدار' : 'Version'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={form.version}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, version: e.target.value }))
                        }
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm font-mono text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'آخر تحديث' : 'Last Updated'}
                      </label>
                      <input
                        type="date"
                        dir="ltr"
                        value={form.lastUpdated}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, lastUpdated: e.target.value }))
                        }
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-2.5 py-2 text-xs font-mono text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                  </div>
                </div>

                {/* Names & Display Titles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#F5F7FA]/10">
                  <div>
                    <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                      {isAr ? 'الاسم بالعربية' : 'Arabic Name'}
                    </label>
                    <input
                      type="text"
                      dir="rtl"
                      value={form.nameAr}
                      onChange={(e) => setForm((prev) => ({ ...prev, nameAr: e.target.value }))}
                      className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                      {isAr ? 'الاسم بالإنجليزية' : 'English Name'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={form.nameEn}
                      onChange={(e) => setForm((prev) => ({ ...prev, nameEn: e.target.value }))}
                      className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                      {isAr ? 'عنوان العرض (عربي)' : 'Display Title (AR)'}
                    </label>
                    <input
                      type="text"
                      dir="rtl"
                      value={form.displayTitleAr}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, displayTitleAr: e.target.value }))
                      }
                      className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                      {isAr ? 'عنوان العرض (إنجليزي)' : 'Display Title (EN)'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={form.displayTitleEn}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, displayTitleEn: e.target.value }))
                      }
                      className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                    />
                  </div>
                </div>

                {/* Short & Full Descriptions */}
                <div className="space-y-4 pt-4 border-t border-[#F5F7FA]/10">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'وصف مختصر (عربي)' : 'Short Description (AR)'}
                      </label>
                      <textarea
                        rows={2}
                        dir="rtl"
                        value={form.shortDescAr}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, shortDescAr: e.target.value }))
                        }
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'وصف مختصر (إنجليزي)' : 'Short Description (EN)'}
                      </label>
                      <textarea
                        rows={2}
                        dir="ltr"
                        value={form.shortDescEn}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, shortDescEn: e.target.value }))
                        }
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'وصف تفصيلي (عربي)' : 'Full Description (AR)'}
                      </label>
                      <textarea
                        rows={4}
                        dir="rtl"
                        value={form.fullDescriptionAr}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, fullDescriptionAr: e.target.value }))
                        }
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'وصف تفصيلي (إنجليزي)' : 'Full Description (EN)'}
                      </label>
                      <textarea
                        rows={4}
                        dir="ltr"
                        value={form.fullDescriptionEn}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, fullDescriptionEn: e.target.value }))
                        }
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                  </div>
                </div>

                {/* Features */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#F5F7FA]/10">
                  <div>
                    <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                      {isAr ? 'المزايا بالعربية (ميزة لكل سطر)' : 'Features AR (one per line)'}
                    </label>
                    <textarea
                      rows={4}
                      dir="rtl"
                      value={form.featuresArText}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, featuresArText: e.target.value }))
                      }
                      className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-xs sm:text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                      {isAr ? 'المزايا بالإنجليزية (ميزة لكل سطر)' : 'Features EN (one per line)'}
                    </label>
                    <textarea
                      rows={4}
                      dir="ltr"
                      value={form.featuresEnText}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, featuresEnText: e.target.value }))
                      }
                      className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-xs sm:text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                    />
                  </div>
                </div>

                {/* Icon & URLs */}
                <div className="space-y-4 pt-4 border-t border-[#F5F7FA]/10">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'رابط الأيقونة الرسمية (iconUrl)' : 'Official Icon URL (iconUrl)'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={form.iconUrl}
                        onChange={(e) => setForm((prev) => ({ ...prev, iconUrl: e.target.value }))}
                        placeholder="./brand-assets/png/waddah-ai-icon-192.png"
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-xs font-mono text-[#F5F7FA] placeholder:text-[#A9B7C6]/50 focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'نص الرمز البديل' : 'Fallback Monogram'}
                      </label>
                      <input
                        type="text"
                        value={form.iconText}
                        onChange={(e) => setForm((prev) => ({ ...prev, iconText: e.target.value }))}
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'رابط الويب (فارغ = null)' : 'Web URL (empty = null)'}
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={form.webLaunchUrl}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, webLaunchUrl: e.target.value }))
                        }
                        placeholder="https://..."
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-xs font-mono text-[#F5F7FA] placeholder:text-[#A9B7C6]/40 focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'رابط Google Play (فارغ = null)' : 'Google Play URL (empty = null)'}
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={form.googlePlayUrl}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, googlePlayUrl: e.target.value }))
                        }
                        placeholder="https://play.google.com/..."
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-xs font-mono text-[#F5F7FA] placeholder:text-[#A9B7C6]/40 focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'رابط APK / التحميل (فارغ = null)' : 'APK / Download URL (empty = null)'}
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={form.apkDownloadUrl}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, apkDownloadUrl: e.target.value }))
                        }
                        placeholder="https://..."
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-xs font-mono text-[#F5F7FA] placeholder:text-[#A9B7C6]/40 focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                  </div>
                </div>
              </form>

              {/* Add Changelog Entry Form + Existing Entries */}
              <div className="border border-[#F5F7FA]/10 bg-[#0E1522] p-5 sm:p-7 space-y-6">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-[#E8B84A] shrink-0" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-[#F5F7FA]">
                    {isAr ? 'إضافة تحديث جديد إلى السجل' : 'Add Changelog Release Entry'}
                  </h3>
                </div>

                {changelogNotice && (
                  <p
                    role={
                      changelogNoticeKey === 'missing-fields' ||
                      changelogNoticeKey === 'append-failed'
                        ? 'alert'
                        : 'status'
                    }
                    className={`text-xs ${
                      changelogNoticeKey === 'missing-fields' ||
                      changelogNoticeKey === 'append-failed'
                        ? 'text-red-300'
                        : 'text-[#E8B84A]'
                    }`}
                  >
                    {changelogNotice}
                  </p>
                )}

                <form onSubmit={handleAddChangelog} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'إصدار التحديث' : 'Release Version'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={changelogForm.version}
                        onChange={(e) =>
                          setChangelogForm((prev) => ({ ...prev, version: e.target.value }))
                        }
                        placeholder="1.1.0"
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm font-mono text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'تاريخ التحديث' : 'Date'}
                      </label>
                      <input
                        type="date"
                        dir="ltr"
                        value={changelogForm.date}
                        onChange={(e) =>
                          setChangelogForm((prev) => ({ ...prev, date: e.target.value }))
                        }
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-xs font-mono text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'عنوان التحديث (عربي)' : 'Update Title (AR)'}
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        value={changelogForm.titleAr}
                        onChange={(e) =>
                          setChangelogForm((prev) => ({ ...prev, titleAr: e.target.value }))
                        }
                        placeholder={isAr ? 'تحسينات الأداء وتحديث الواجهة' : 'Arabic title'}
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'عنوان التحديث (إنجليزي)' : 'Update Title (EN)'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={changelogForm.titleEn}
                        onChange={(e) =>
                          setChangelogForm((prev) => ({ ...prev, titleEn: e.target.value }))
                        }
                        placeholder={isAr ? 'عنوان التحديث بالإنجليزية' : 'Performance & UI enhancements'}
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'ملاحظات عربية (سطر لكل بند)' : 'Arabic Notes (one per line)'}
                      </label>
                      <textarea
                        rows={3}
                        dir="rtl"
                        value={changelogForm.notesArText}
                        onChange={(e) =>
                          setChangelogForm((prev) => ({ ...prev, notesArText: e.target.value }))
                        }
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-xs text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'ملاحظات إنجليزية (سطر لكل بند)' : 'English Notes (one per line)'}
                      </label>
                      <textarea
                        rows={3}
                        dir="ltr"
                        value={changelogForm.notesEnText}
                        onChange={(e) =>
                          setChangelogForm((prev) => ({ ...prev, notesEnText: e.target.value }))
                        }
                        className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-xs text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/40 hover:border-[#E8B84A] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0 text-[#E8B84A]" aria-hidden="true" />
                    <span>{isAr ? 'إضافة التحديث للسجل' : 'Append Release Entry'}</span>
                  </button>
                </form>

                {/* Current Changelog History */}
                {selectedItem.changelog.length > 0 && (
                  <ol className="divide-y divide-[#F5F7FA]/10 border-t border-[#F5F7FA]/10 pt-4 text-xs space-y-3">
                    {selectedItem.changelog.map((entry, idx) => (
                      <li key={`${entry.version}-${entry.date}-${idx}`} className="pt-3 first:pt-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium text-[#F5F7FA]">
                            <span dir="ltr" className="font-mono text-[#E8B84A] me-2">
                              v{entry.version}
                            </span>
                            {isAr ? entry.titleAr : entry.titleEn}
                          </span>
                          <span dir="ltr" className="font-mono tabular-nums text-[#A9B7C6]">
                            {entry.date}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
