import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Check,
  Download,
  FileJson,
  HardDriveDownload,
  History,
  Layers,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Language } from '../../data/brandData';
import {
  ChangelogEntry,
  ItemType,
  PRODUCT_CATEGORIES,
  ProductCategoryId,
  ProductRelease,
  RELEASE_STATUS_META,
  ReleaseChannel,
  ReleaseFileFormat,
  ReleaseStatus,
  STORE_PRODUCTS,
  StoreProduct,
} from '../../data/products';
import {
  ImportValidationResult,
  isValidAssetUrlInput,
  isValidDownloadUrlInput,
  isValidExternalUrlInput,
  useProducts,
  validateProductsImport,
} from '../../context/ProductsContext';
import {
  formatFileSize,
  formatReleaseChannel,
  isHttpsUrl,
  isPlayStoreUrl,
  isSafeRelativeAssetPath,
  isValidIsoDate,
  isValidSemVer,
  isValidSha256,
  RELEASE_CHANNEL_META,
  resolveNextReleaseMeta,
} from '../../utils/releaseHelpers';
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
  channel: '' | ReleaseChannel;
  versionCode: string;
  fileSizeMb: string;
  minAndroid: string;
  sha256: string;
  digitalDownloadUrl: string;
  sourceNote: string;
}

interface NewProductForm {
  id: string;
  itemType: ItemType;
  category: Exclude<ProductCategoryId, 'all'>;
  nameAr: string;
  nameEn: string;
  version: string;
  releaseStatus: ReleaseStatus;
}

interface ReleaseForm {
  version: string;
  channel: '' | ReleaseChannel;
  date: string;
  fileFormat: '' | ReleaseFileFormat;
  downloadUrl: string;
  fileSizeMb: string;
  sha256: string;
  minAndroid: string;
  versionCode: string;
  notesArText: string;
  notesEnText: string;
}

interface ChangelogForm {
  version: string;
  date: string;
  titleAr: string;
  titleEn: string;
  notesArText: string;
  notesEnText: string;
}

interface ImportPreviewState {
  fileName: string;
  result: ImportValidationResult;
  confirmingReplace: boolean;
}

const LEGACY_MINOR_VERSION_RE = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const PRODUCT_ID_RE = /^[a-z0-9][a-z0-9-_]{1,63}$/;
const CHANNEL_OPTIONS: ReleaseChannel[] = ['stable', 'beta', 'alpha', 'dev'];
const FILE_FORMAT_OPTIONS: ReleaseFileFormat[] = [
  'APK',
  'AAB',
  'XLSX',
  'PDF',
  'ZIP',
  'WEB',
  'OTHER',
];

const EDITABLE_CATEGORIES = PRODUCT_CATEGORIES.filter(
  (c): c is typeof c & { id: Exclude<ProductCategoryId, 'all'> } => c.id !== 'all'
);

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
    channel: item.channel ?? '',
    versionCode: item.versionCode !== undefined ? String(item.versionCode) : '',
    fileSizeMb: item.fileSizeMb !== undefined ? String(item.fileSizeMb) : '',
    minAndroid: item.minAndroid ?? '',
    sha256: item.sha256 ?? '',
    digitalDownloadUrl: item.digitalDownloadUrl ?? '',
    sourceNote: item.sourceNote ?? '',
  };
}

function createBlankNewProduct(defaultType: ItemType): NewProductForm {
  return {
    id: '',
    itemType: defaultType,
    category: defaultType === 'app' ? 'smart-education' : 'excel-sheets',
    nameAr: '',
    nameEn: '',
    version: '1.0.0',
    releaseStatus: 'in-development',
  };
}

function createBlankRelease(defaultVersion: string): ReleaseForm {
  return {
    version: defaultVersion,
    channel: '',
    date: new Date().toISOString().slice(0, 10),
    fileFormat: '',
    downloadUrl: '',
    fileSizeMb: '',
    sha256: '',
    minAndroid: '',
    versionCode: '',
    notesArText: '',
    notesEnText: '',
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

function parseOptionalPositiveInt(raw: string): { ok: boolean; value: number | undefined } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: undefined };
  if (!/^\d+$/.test(trimmed)) return { ok: false, value: undefined };
  const num = Number(trimmed);
  if (!Number.isInteger(num) || num <= 0) return { ok: false, value: undefined };
  return { ok: true, value: num };
}

function parseOptionalPositiveNumber(raw: string): { ok: boolean; value: number | undefined } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: undefined };
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num <= 0) return { ok: false, value: undefined };
  return { ok: true, value: num };
}

function isInsecureHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || isSafeRelativeAssetPath(trimmed)) return false;
  return /^http:\/\//i.test(trimmed) && !isHttpsUrl(trimmed);
}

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
    deleteChangelogEntry,
    addReleaseEntry,
    deleteReleaseEntry,
    applyImport,
    resetToDefaults,
    exportJson,
    exportBackupJson,
  } = useProducts();

  const [listFilter, setListFilter] = useState<'all' | ItemType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(() => items[0]?.id ?? STORE_PRODUCTS[0].id);
  const [form, setForm] = useState<EditorForm>(() =>
    toEditorForm(items[0] ?? STORE_PRODUCTS[0])
  );
  const [releaseForm, setReleaseForm] = useState<ReleaseForm>(() =>
    createBlankRelease(items[0]?.version ?? '1.0.0')
  );
  const [changelogForm, setChangelogForm] = useState<ChangelogForm>(() =>
    createBlankChangelog(items[0]?.version ?? '1.0.0')
  );

  // New item creation drawer state
  const [showNewForm, setShowNewForm] = useState(false);
  const [newForm, setNewForm] = useState<NewProductForm>(() => createBlankNewProduct('app'));
  const [newFormError, setNewFormError] = useState<string | null>(null);

  // Notices & errors
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saveErrors, setSaveErrors] = useState<string[]>([]);
  const [saveWarnings, setSaveWarnings] = useState<string[]>([]);

  const [releaseNotice, setReleaseNotice] = useState<string | null>(null);
  const [releaseErrors, setReleaseErrors] = useState<string[]>([]);
  const [confirmDeleteReleaseIdx, setConfirmDeleteReleaseIdx] = useState<number | null>(null);

  const [changelogNotice, setChangelogNotice] = useState<string | null>(null);
  const [changelogErrors, setChangelogErrors] = useState<string[]>([]);
  const [confirmDeleteChangelogIdx, setConfirmDeleteChangelogIdx] = useState<number | null>(null);

  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // JSON Import preview state
  const [importPreview, setImportPreview] = useState<ImportPreviewState | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const saveTimerRef = useRef<number | null>(null);
  const releaseTimerRef = useRef<number | null>(null);
  const changelogTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
      if (releaseTimerRef.current !== null) window.clearTimeout(releaseTimerRef.current);
      if (changelogTimerRef.current !== null) window.clearTimeout(changelogTimerRef.current);
    };
  }, []);

  const flashMessage = (
    setter: (v: string | null) => void,
    timerRef: React.MutableRefObject<number | null>,
    msg: string
  ) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setter(msg);
    timerRef.current = window.setTimeout(() => {
      setter(null);
      timerRef.current = null;
    }, 4500);
  };

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (listFilter !== 'all' && item.itemType !== listFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.nameAr.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.displayTitleAr.toLowerCase().includes(q) ||
        item.displayTitleEn.toLowerCase().includes(q) ||
        item.version.toLowerCase().includes(q)
      );
    });
  }, [items, listFilter, searchQuery]);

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
    setReleaseForm(createBlankRelease(selectedItem.version));
    setChangelogForm(createBlankChangelog(selectedItem.version));
    setSaveErrors([]);
    setSaveWarnings([]);
    setReleaseErrors([]);
    setChangelogErrors([]);
    setConfirmDelete(false);
    setConfirmDeleteReleaseIdx(null);
    setConfirmDeleteChangelogIdx(null);
  }, [selectedItem?.id]);

  // Trigger file picker for JSON import / restore
  const handleTriggerImport = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleImportFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaveNotice(null);
    setSaveErrors([]);
    try {
      const text = await file.text();
      const result = validateProductsImport(text, items);
      setImportPreview({
        fileName: file.name,
        result,
        confirmingReplace: false,
      });
    } catch {
      setImportPreview({
        fileName: file.name,
        result: {
          canApply: false,
          schemaVersion: null,
          exportedAt: null,
          totalInFile: 0,
          validProducts: [],
          newCount: 0,
          updatedCount: 0,
          rejectedCount: 0,
          errors: [
            {
              messageAr: 'تعذرت قراءة محتوى الملف. تأكد من أنه ملف JSON نصي بترميز UTF-8.',
              messageEn: 'Could not read file contents. Ensure it is a UTF-8 JSON text file.',
            },
          ],
          warnings: [],
        },
        confirmingReplace: false,
      });
    }
  };

  const handleApplyImport = (mode: 'merge' | 'replace') => {
    if (!importPreview || !importPreview.result.canApply) return;
    if (mode === 'replace' && !importPreview.confirmingReplace) {
      setImportPreview((prev) => (prev ? { ...prev, confirmingReplace: true } : null));
      return;
    }

    const res = applyImport(importPreview.result.validProducts, mode);
    if (!res.ok) {
      setSaveErrors([
        isAr
          ? 'تعذّر تطبيق الاستيراد. لم يتم تعديل البيانات الحالية.'
          : 'Import could not be applied. Existing data remains unchanged.',
      ]);
      return;
    }

    const firstId = importPreview.result.validProducts[0]?.id;
    setImportPreview(null);
    if (mode === 'replace' && firstId) {
      setSelectedId(firstId);
    }

    if (!res.persisted) {
      setSaveErrors([
        isAr
          ? 'تم تطبيق الاستيراد مؤقتاً لكن تعذّر الحفظ في localStorage.'
          : 'Import applied in memory, but browser localStorage write failed.',
      ]);
      return;
    }

    const msg =
      mode === 'replace'
        ? isAr
          ? `تم استبدال الكتالوج بالكامل بنجاح (${res.total} عنصر).`
          : `Catalog replaced successfully (${res.total} items).`
        : isAr
        ? `تم دمج البيانات بنجاح: ${res.added} جديد، ${res.updated} محدّث (الإجمالي ${res.total}).`
        : `Data merged successfully: ${res.added} added, ${res.updated} updated (${res.total} total).`;
    flashMessage(setSaveNotice, saveTimerRef, msg);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    const errors: string[] = [];
    const warnings: string[] = [];

    if (!form.nameAr.trim() && !form.nameEn.trim()) {
      errors.push(
        isAr
          ? 'يرجى إدخال اسم العنصر بالعربية أو بالإنجليزية.'
          : 'Please enter an Arabic or English name.'
      );
    }

    const versionTrimmed = form.version.trim();
    if (!versionTrimmed) {
      errors.push(isAr ? 'رقم الإصدار مطلوب.' : 'Version is required.');
    } else if (!isValidSemVer(versionTrimmed)) {
      if (LEGACY_MINOR_VERSION_RE.test(versionTrimmed)) {
        warnings.push(
          isAr
            ? `الإصدار (${versionTrimmed}) يستخدم صيغة قديمة؛ يُفضّل SemVer مثل 1.0.0.`
            : `Version (${versionTrimmed}) uses legacy format; SemVer like 1.0.0 is preferred.`
        );
      } else {
        errors.push(
          isAr
            ? `صيغة الإصدار غير صالحة (${versionTrimmed}). استخدم SemVer مثل 1.0.0 أو 1.2.0-beta.1.`
            : `Invalid version format (${versionTrimmed}). Use SemVer like 1.0.0 or 1.2.0-beta.1.`
        );
      }
    }

    if (!isValidIsoDate(form.lastUpdated)) {
      errors.push(
        isAr
          ? 'تاريخ آخر تحديث غير صالح (استخدم YYYY-MM-DD).'
          : 'Invalid lastUpdated date (use YYYY-MM-DD).'
      );
    }

    if (!isValidAssetUrlInput(form.iconUrl)) {
      errors.push(
        isAr
          ? 'رابط الأيقونة غير صالح. استخدم مساراً نسبياً آمناً يبدأ بـ ./ أو رابط http/https.'
          : 'Invalid iconUrl. Use a safe ./ relative path or valid http/https URL.'
      );
    }

    if (!isValidExternalUrlInput(form.webLaunchUrl)) {
      errors.push(
        isAr
          ? 'رابط الويب غير آمن أو غير صالح.'
          : 'Web URL is invalid or unsafe.'
      );
    } else if (isInsecureHttpUrl(form.webLaunchUrl)) {
      warnings.push(
        isAr
          ? 'رابط الويب يستخدم HTTP غير مشفر؛ يُنصح باستخدام HTTPS.'
          : 'Web URL uses unencrypted HTTP; HTTPS is recommended.'
      );
    }

    const playTrimmed = form.googlePlayUrl.trim();
    if (playTrimmed && !isPlayStoreUrl(playTrimmed)) {
      errors.push(
        isAr
          ? 'رابط Google Play يجب أن يكون عبر النطاق الرسمي https://play.google.com/store/apps/.'
          : 'Google Play URL must use https://play.google.com/store/apps/.'
      );
    }

    if (!isValidDownloadUrlInput(form.apkDownloadUrl)) {
      errors.push(
        isAr
          ? 'رابط APK غير آمن أو غير صالح. استخدم ./ أو رابط https://.'
          : 'APK download URL is invalid or unsafe. Use ./ or https://.'
      );
    } else if (isInsecureHttpUrl(form.apkDownloadUrl)) {
      warnings.push(
        isAr
          ? 'رابط APK يستخدم HTTP غير مشفر؛ يُنصح باستخدام HTTPS.'
          : 'APK download URL uses unencrypted HTTP; HTTPS is recommended.'
      );
    }

    if (!isValidDownloadUrlInput(form.digitalDownloadUrl)) {
      errors.push(
        isAr
          ? 'رابط تحميل المنتج الرقمي غير آمن أو غير صالح.'
          : 'Digital download URL is invalid or unsafe.'
      );
    } else if (isInsecureHttpUrl(form.digitalDownloadUrl)) {
      warnings.push(
        isAr
          ? 'رابط المنتج الرقمي يستخدم HTTP غير مشفر؛ يُنصح باستخدام HTTPS.'
          : 'Digital download URL uses unencrypted HTTP; HTTPS is recommended.'
      );
    }

    const versionCodeParsed = parseOptionalPositiveInt(form.versionCode);
    if (!versionCodeParsed.ok) {
      errors.push(
        isAr
          ? 'رقم البناء (versionCode) يجب أن يكون عدداً صحيحاً موجباً.'
          : 'versionCode must be a positive integer.'
      );
    }

    const fileSizeParsed = parseOptionalPositiveNumber(form.fileSizeMb);
    if (!fileSizeParsed.ok) {
      errors.push(
        isAr
          ? 'حجم الملف (MB) يجب أن يكون رقماً موجباً.'
          : 'fileSizeMb must be a positive number.'
      );
    }

    const shaTrimmed = form.sha256.trim();
    if (shaTrimmed && !isValidSha256(shaTrimmed)) {
      errors.push(
        isAr
          ? 'بصمة SHA-256 غير صالحة (يجب أن تتكون من 64 محرفاً سداسي عشري).'
          : 'Invalid SHA-256 checksum (must be 64 hex characters).'
      );
    }

    setSaveErrors(errors);
    setSaveWarnings(warnings);
    if (errors.length > 0) {
      setSaveNotice(null);
      return;
    }

    const statusMeta = RELEASE_STATUS_META[form.releaseStatus];
    const result = updateItem(selectedItem.id, {
      itemType: form.itemType,
      category: form.category,
      nameAr: form.nameAr.trim() || selectedItem.nameAr,
      nameEn: form.nameEn.trim() || selectedItem.nameEn,
      displayTitleAr:
        form.displayTitleAr.trim() || form.nameAr.trim() || selectedItem.displayTitleAr,
      displayTitleEn:
        form.displayTitleEn.trim() || form.nameEn.trim() || selectedItem.displayTitleEn,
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
      version: versionTrimmed,
      releaseStatus: form.releaseStatus,
      statusLabelAr: statusMeta.labelAr,
      statusLabelEn: statusMeta.labelEn,
      lastUpdated: form.lastUpdated.trim(),
      androidFormat: form.androidFormat.trim() || 'Planned',
      webLaunchUrl: form.webLaunchUrl.trim() || null,
      googlePlayUrl: playTrimmed || null,
      apkDownloadUrl: form.apkDownloadUrl.trim() || null,
      digitalDownloadUrl: form.digitalDownloadUrl.trim() || null,
      channel: form.channel || undefined,
      versionCode: versionCodeParsed.value,
      fileSizeMb: fileSizeParsed.value,
      minAndroid: form.minAndroid.trim() || undefined,
      sha256: shaTrimmed ? shaTrimmed.toLowerCase() : undefined,
      sourceNote: form.sourceNote.trim() || undefined,
    });

    if (!result.ok) {
      setSaveNotice(null);
      setSaveErrors([
        isAr
          ? 'تعذّر حفظ التعديلات. تحقق من صحة البيانات.'
          : 'Could not save changes. Please verify your inputs.',
      ]);
      return;
    }

    if (!result.persisted) {
      setSaveNotice(null);
      setSaveErrors([
        isAr
          ? 'تم التحديث مؤقتاً لكن تعذّر الحفظ في المتصفح (localStorage).'
          : 'Updated in memory, but browser localStorage write failed.',
      ]);
      return;
    }

    flashMessage(
      setSaveNotice,
      saveTimerRef,
      isAr
        ? 'تم حفظ التعديلات محلياً وتحديث المتجر فوراً.'
        : 'Changes saved locally and reflected across the site.'
    );
  };

  const handleOpenNewForm = () => {
    const defaultType: ItemType = listFilter === 'service-product' ? 'service-product' : 'app';
    setNewForm(createBlankNewProduct(defaultType));
    setNewFormError(null);
    setShowNewForm(true);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const idTrimmed = newForm.id.trim().toLowerCase();
    const nameAr = newForm.nameAr.trim();
    const nameEn = newForm.nameEn.trim();
    const version = newForm.version.trim();

    if (!idTrimmed || !PRODUCT_ID_RE.test(idTrimmed)) {
      setNewFormError(
        isAr
          ? 'المعرّف (id) مطلوب ويجب أن يحتوي أحرفاً إنجليزية صغيرة وأرقاماً وشرطات فقط (مثال: my-new-app).'
          : 'ID is required and must use lowercase letters, digits, hyphens, or underscores only (e.g. my-new-app).'
      );
      return;
    }
    if (items.some((item) => item.id === idTrimmed)) {
      setNewFormError(
        isAr
          ? `المعرّف (${idTrimmed}) مستخدم بالفعل لعنصر آخر.`
          : `ID (${idTrimmed}) is already used by another item.`
      );
      return;
    }
    if (!nameAr && !nameEn) {
      setNewFormError(
        isAr
          ? 'يجب إدخال الاسم بالعربية أو بالإنجليزية.'
          : 'Arabic or English name is required.'
      );
      return;
    }
    if (!isValidSemVer(version)) {
      setNewFormError(
        isAr
          ? 'رقم الإصدار يجب أن يكون بصيغة SemVer صحيحة (مثل 1.0.0 أو 0.1.0-alpha).'
          : 'Version must be valid SemVer (e.g. 1.0.0 or 0.1.0-alpha).'
      );
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const statusMeta = RELEASE_STATUS_META[newForm.releaseStatus];
    const resolvedAr = nameAr || nameEn;
    const resolvedEn = nameEn || nameAr;
    const created: StoreProduct = {
      id: idTrimmed,
      slug: idTrimmed,
      index: String(items.length + 1).padStart(2, '0'),
      itemType: newForm.itemType,
      category: newForm.category,
      nameAr: resolvedAr,
      nameEn: resolvedEn,
      displayTitleAr: resolvedAr,
      displayTitleEn: resolvedEn,
      shortDescAr: '',
      shortDescEn: '',
      fullDescAr: '',
      fullDescEn: '',
      fullDescriptionAr: '',
      fullDescriptionEn: '',
      featuresAr: [],
      featuresEn: [],
      iconUrl: null,
      accentHex: '#E8B84A',
      surfaceHex: '#101826',
      textHex: '#F5F7FA',
      iconText: newForm.itemType === 'app' ? 'WA' : 'DP',
      version,
      platforms: newForm.itemType === 'app' ? ['Android', 'Web'] : ['Excel / Sheets'],
      androidFormat: newForm.itemType === 'app' ? 'APK / AAB Planned' : 'Digital Product',
      releaseStatus: newForm.releaseStatus,
      googlePlayStatus: newForm.releaseStatus,
      statusLabelAr: statusMeta.labelAr,
      statusLabelEn: statusMeta.labelEn,
      lastUpdated: today,
      changelog: [],
      webLaunchUrl: null,
      googlePlayUrl: null,
      apkDownloadUrl: null,
      endorsement: 'A WADDAH AI Product',
      audienceAr: '',
      audienceEn: '',
      previewImagePath: './brand-assets/marketing/waddah-ai-product-showcase-template.svg',
    };

    const result = addItem(created);
    if (!result.ok) {
      setNewFormError(
        result.error === 'duplicate'
          ? isAr
            ? 'تعذرت الإضافة: معرّف العنصر مكرر.'
            : 'Could not add: duplicate ID.'
          : isAr
          ? 'تعذرت إضافة العنصر الجديد.'
          : 'Could not add new item.'
      );
      return;
    }

    setShowNewForm(false);
    setNewFormError(null);
    setListFilter('all');
    setSearchQuery('');
    setSelectedId(idTrimmed);
    setForm(toEditorForm(created));
    setReleaseForm(createBlankRelease(version));
    setChangelogForm(createBlankChangelog(version));
    flashMessage(
      setSaveNotice,
      saveTimerRef,
      result.persisted
        ? isAr
          ? `تمت إضافة «${resolvedAr}» بنجاح — يمكنك استكمال تفاصيله أدناه.`
          : `Added "${resolvedEn}" — complete its details below.`
        : isAr
        ? 'أُضيف العنصر مؤقتاً، لكن تعذّر الحفظ في localStorage.'
        : 'Item added in memory, but localStorage write failed.'
    );
  };

  const handleAddRelease = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    const errors: string[] = [];
    const versionTrimmed = releaseForm.version.trim();
    if (!isValidSemVer(versionTrimmed)) {
      errors.push(
        isAr
          ? 'رقم إصدار الأرشيف يجب أن يكون بصيغة SemVer (مثل 1.0.0 أو 1.2.0-beta.1).'
          : 'Release version must be valid SemVer (e.g. 1.0.0 or 1.2.0-beta.1).'
      );
    }
    if (!isValidIsoDate(releaseForm.date)) {
      errors.push(
        isAr
          ? 'تاريخ الإصدار غير صالح (استخدم YYYY-MM-DD).'
          : 'Invalid release date (use YYYY-MM-DD).'
      );
    }
    if (!isValidDownloadUrlInput(releaseForm.downloadUrl)) {
      errors.push(
        isAr
          ? 'رابط التنزيل غير آمن أو غير صالح. استخدم ./ أو https://.'
          : 'Download URL is invalid or unsafe. Use ./ or https://.'
      );
    }
    const sizeParsed = parseOptionalPositiveNumber(releaseForm.fileSizeMb);
    if (!sizeParsed.ok) {
      errors.push(
        isAr
          ? 'حجم الملف (MB) يجب أن يكون رقماً موجباً.'
          : 'File size (MB) must be a positive number.'
      );
    }
    const codeParsed = parseOptionalPositiveInt(releaseForm.versionCode);
    if (!codeParsed.ok) {
      errors.push(
        isAr
          ? 'رقم البناء (versionCode) يجب أن يكون عدداً صحيحاً موجباً.'
          : 'versionCode must be a positive integer.'
      );
    }
    const shaTrimmed = releaseForm.sha256.trim();
    if (shaTrimmed && !isValidSha256(shaTrimmed)) {
      errors.push(
        isAr
          ? 'بصمة SHA-256 غير صالحة (يجب أن تكون 64 محرفاً سداسي عشري).'
          : 'Invalid SHA-256 checksum (must be 64 hex chars).'
      );
    }

    setReleaseErrors(errors);
    if (errors.length > 0) {
      setReleaseNotice(null);
      return;
    }

    const notesAr = linesToArray(releaseForm.notesArText);
    const notesEn = linesToArray(releaseForm.notesEnText);
    const release: ProductRelease = {
      version: versionTrimmed,
      date: releaseForm.date.trim(),
      ...(releaseForm.channel ? { channel: releaseForm.channel } : {}),
      ...(releaseForm.fileFormat ? { fileFormat: releaseForm.fileFormat } : {}),
      ...(releaseForm.downloadUrl.trim() ? { downloadUrl: releaseForm.downloadUrl.trim() } : {}),
      ...(sizeParsed.value !== undefined ? { fileSizeMb: sizeParsed.value } : {}),
      ...(shaTrimmed ? { sha256: shaTrimmed.toLowerCase() } : {}),
      ...(releaseForm.minAndroid.trim() ? { minAndroid: releaseForm.minAndroid.trim() } : {}),
      ...(codeParsed.value !== undefined ? { versionCode: codeParsed.value } : {}),
      ...(notesAr.length > 0 ? { notesAr } : {}),
      ...(notesEn.length > 0 ? { notesEn } : {}),
    };

    const result = addReleaseEntry(selectedItem.id, release);
    if (!result.ok) {
      setReleaseErrors([
        isAr ? 'تعذّرت إضافة الإصدار إلى الأرشيف.' : 'Failed to append release entry.',
      ]);
      return;
    }

    setReleaseForm(createBlankRelease(selectedItem.version));
    flashMessage(
      setReleaseNotice,
      releaseTimerRef,
      result.persisted
        ? isAr
          ? 'تمت إضافة الإصدار إلى أرشيف releases[].'
          : 'Release added to releases[] archive.'
        : isAr
        ? 'أُضيف الإصدار مؤقتاً لكن تعذّر الحفظ في localStorage.'
        : 'Release added in memory, but localStorage write failed.'
    );
  };

  const handleConfirmDeleteRelease = (idx: number) => {
    if (!selectedItem) return;
    const result = deleteReleaseEntry(selectedItem.id, idx);
    setConfirmDeleteReleaseIdx(null);
    if (result.ok) {
      flashMessage(
        setReleaseNotice,
        releaseTimerRef,
        isAr ? 'تم حذف الإصدار من الأرشيف.' : 'Release removed from archive.'
      );
    }
  };

  const handleAddChangelog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    const errors: string[] = [];
    const versionTrimmed = changelogForm.version.trim();
    if (!isValidSemVer(versionTrimmed)) {
      errors.push(
        isAr
          ? 'رقم إصدار التحديث يجب أن يكون بصيغة SemVer (مثل 1.1.0).'
          : 'Changelog version must be valid SemVer (e.g. 1.1.0).'
      );
    }
    if (!isValidIsoDate(changelogForm.date)) {
      errors.push(
        isAr
          ? 'تاريخ التحديث غير صالح (استخدم YYYY-MM-DD).'
          : 'Invalid changelog date (use YYYY-MM-DD).'
      );
    }
    if (!changelogForm.titleAr.trim() && !changelogForm.titleEn.trim()) {
      errors.push(
        isAr
          ? 'يرجى إدخال عنوان التحديث بالعربية أو الإنجليزية.'
          : 'Please enter an update title in Arabic or English.'
      );
    }

    setChangelogErrors(errors);
    if (errors.length > 0) {
      setChangelogNotice(null);
      return;
    }

    const entry: ChangelogEntry = {
      version: versionTrimmed,
      date: changelogForm.date.trim(),
      titleAr: changelogForm.titleAr.trim() || changelogForm.titleEn.trim(),
      titleEn: changelogForm.titleEn.trim() || changelogForm.titleAr.trim(),
      notesAr: linesToArray(changelogForm.notesArText),
      notesEn: linesToArray(changelogForm.notesEnText),
    };

    const resolved = resolveNextReleaseMeta(
      selectedItem.version,
      selectedItem.lastUpdated,
      entry.version,
      entry.date
    );

    const result = addChangelogEntry(selectedItem.id, entry);
    if (!result.ok) {
      setChangelogErrors([
        isAr ? 'تعذّرت إضافة التحديث.' : 'Failed to append changelog entry.',
      ]);
      return;
    }

    setForm((prev) => ({
      ...prev,
      version: resolved.version,
      lastUpdated: resolved.lastUpdated,
    }));
    setChangelogForm(createBlankChangelog(resolved.version));
    flashMessage(
      setChangelogNotice,
      changelogTimerRef,
      result.persisted
        ? resolved.advancedVersion || resolved.advancedDate
          ? isAr
            ? 'تمت إضافة التحديث وترقية بيانات الإصدار الحالي.'
            : 'Changelog added and current release metadata updated.'
          : isAr
          ? 'تمت إضافة التحديث التاريخي مع الحفاظ على الإصدار الأحدث.'
          : 'Historical changelog added; newer current version preserved.'
        : isAr
        ? 'أُضيف التحديث مؤقتاً لكن تعذّر الحفظ في localStorage.'
        : 'Entry added in memory, but localStorage write failed.'
    );
  };

  const handleConfirmDeleteChangelog = (idx: number) => {
    if (!selectedItem) return;
    const result = deleteChangelogEntry(selectedItem.id, idx);
    setConfirmDeleteChangelogIdx(null);
    if (result.ok) {
      flashMessage(
        setChangelogNotice,
        changelogTimerRef,
        isAr ? 'تم حذف سجل التحديث.' : 'Changelog entry removed.'
      );
    }
  };

  const handleConfirmReset = () => {
    const result = resetToDefaults();
    setConfirmReset(false);
    const firstDefault = STORE_PRODUCTS[0];
    setSelectedId(firstDefault.id);
    setForm(toEditorForm(firstDefault));
    setReleaseForm(createBlankRelease(firstDefault.version));
    setChangelogForm(createBlankChangelog(firstDefault.version));
    setSaveErrors([]);
    setSaveWarnings([]);
    if (result.persisted) {
      flashMessage(
        setSaveNotice,
        saveTimerRef,
        isAr ? 'تمت استعادة البيانات الافتراضية الرسمية.' : 'Restored default official catalog data.'
      );
    } else {
      setSaveNotice(null);
      setSaveErrors([
        isAr
          ? 'استُعيدت البيانات مؤقتاً، لكن تعذّر مسح localStorage.'
          : 'Defaults restored in memory, but localStorage could not be cleared.',
      ]);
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
      setSaveErrors([]);
      flashMessage(
        setSaveNotice,
        saveTimerRef,
        isAr ? 'تم حذف العنصر من السجل المحلي.' : 'Item removed from local registry.'
      );
    } else {
      setSaveNotice(null);
      setSaveErrors([
        isAr
          ? 'حُذف العنصر مؤقتاً، لكن تعذّر الحفظ في localStorage.'
          : 'Item removed in memory, but localStorage write failed.',
      ]);
    }
  };

  const inputCls =
    'w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-xs sm:text-sm text-[#F5F7FA] placeholder:text-[#A9B7C6]/45 focus:outline-none focus:border-[#E8B84A]';
  const monoInputCls =
    'w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3 py-2 text-xs font-mono text-[#F5F7FA] placeholder:text-[#A9B7C6]/40 focus:outline-none focus:border-[#E8B84A]';

  return (
    <main>
      {/* Hidden JSON File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportFileSelected}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Header */}
      <section className="py-10 sm:py-14 border-b border-[#F5F7FA]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p
                className={`text-xs font-medium text-[#E8B84A] ${
                  isAr ? '' : 'tracking-[0.2em] uppercase'
                }`}
              >
                {isAr ? 'لوحة إدارة التطبيقات والكتالوج' : 'App & Catalog Management Console'}
              </p>
              <h1 className="mt-2.5 text-2xl sm:text-3xl lg:text-4xl font-bold text-[#F5F7FA] leading-tight">
                {isAr ? 'إدارة المنتجات والإصدارات والنسخ الاحتياطي' : 'Manage Products, Releases & JSON Backups'}
              </h1>
              <p className="mt-3 text-xs sm:text-sm text-[#A9B7C6] leading-relaxed">
                {isAr
                  ? 'تنبيه مهم: تُحفظ التعديلات محلياً داخل هذا المتصفح فقط (localStorage). لا توجد قاعدة بيانات أو خادم خلفي؛ للاحتفاظ بنسخة خارجية أو نقل البيانات بين الأجهزة استخدم تصدير/نسخ احتياطي JSON، وللنشر العام حدّث src/data/products.ts يدوياً.'
                  : 'Notice: All edits are stored locally inside this browser/device only (localStorage). There is no backend database; use Export / Backup JSON to keep an external copy or transfer data between devices, and update src/data/products.ts manually to publish globally.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenNewForm}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'إضافة منتج جديد' : 'Add Product'}</span>
              </button>

              <button
                type="button"
                onClick={exportJson}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/40 hover:border-[#E8B84A] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0 text-[#E8B84A]" aria-hidden="true" />
                <span>{isAr ? 'تصدير JSON' : 'Export JSON'}</span>
              </button>

              <button
                type="button"
                onClick={exportBackupJson}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold bg-[#0E1522] text-[#F5F7FA] border border-[#E8B84A]/35 hover:border-[#E8B84A] transition-colors cursor-pointer"
              >
                <HardDriveDownload className="w-3.5 h-3.5 shrink-0 text-[#E8B84A]" aria-hidden="true" />
                <span>{isAr ? 'نسخة احتياطية' : 'Backup JSON'}</span>
              </button>

              <button
                type="button"
                onClick={handleTriggerImport}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold bg-[#0E1522] text-[#F5F7FA] border border-[#F5F7FA]/25 hover:border-[#E8B84A] transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 shrink-0 text-[#E8B84A]" aria-hidden="true" />
                <span>{isAr ? 'استيراد / استعادة JSON' : 'Import / Restore'}</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmReset((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium border border-[#F5F7FA]/20 text-[#A9B7C6] hover:text-[#F5F7FA] hover:border-[#E8B84A] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'إعادة الضبط' : 'Reset'}</span>
              </button>
            </div>
          </div>

          {/* Local status bar */}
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
                    ? 'توجد تعديلات محلية نشطة (متصفحك الحالي فقط)'
                    : 'Local edits active (this browser only)'
                  : isAr
                  ? 'يعرض البيانات الافتراضية الرسمية'
                  : 'Using official default data'}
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

          {/* Collapsible Add New Product Panel */}
          {showNewForm && (
            <form
              onSubmit={handleCreateProduct}
              noValidate
              className="border border-[#E8B84A]/50 bg-[#0E1522] p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm sm:text-base font-semibold text-[#F5F7FA]">
                  {isAr ? 'إضافة منتج أو تطبيق جديد' : 'Create New Product or App'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowNewForm(false)}
                  aria-label={isAr ? 'إغلاق' : 'Close'}
                  className="text-[#A9B7C6] hover:text-[#F5F7FA] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {newFormError && (
                <p role="alert" className="text-xs text-red-200 bg-[#1B1216] border border-red-400/40 px-3 py-2">
                  {newFormError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs text-[#A9B7C6] mb-1">
                    {isAr ? 'المعرّف الفريد (id)*' : 'Unique ID*'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={newForm.id}
                    onChange={(e) => setNewForm((prev) => ({ ...prev, id: e.target.value }))}
                    placeholder="my-app-ai"
                    className={monoInputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A9B7C6] mb-1">
                    {isAr ? 'الاسم بالعربية*' : 'Arabic Name*'}
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={newForm.nameAr}
                    onChange={(e) => setNewForm((prev) => ({ ...prev, nameAr: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A9B7C6] mb-1">
                    {isAr ? 'الاسم بالإنجليزية*' : 'English Name*'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={newForm.nameEn}
                    onChange={(e) => setNewForm((prev) => ({ ...prev, nameEn: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A9B7C6] mb-1">
                    {isAr ? 'النوع' : 'Item Type'}
                  </label>
                  <select
                    value={newForm.itemType}
                    onChange={(e) => {
                      const t = e.target.value as ItemType;
                      setNewForm((prev) => ({
                        ...prev,
                        itemType: t,
                        category: t === 'app' ? 'smart-education' : 'excel-sheets',
                      }));
                    }}
                    className={inputCls}
                  >
                    <option value="app">{isAr ? 'تطبيق رسمي (app)' : 'Application (app)'}</option>
                    <option value="service-product">
                      {isAr ? 'منتج رقمي / خدمة (service-product)' : 'Digital Product / Service'}
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#A9B7C6] mb-1">
                    {isAr ? 'التصنيف' : 'Category'}
                  </label>
                  <select
                    value={newForm.category}
                    onChange={(e) =>
                      setNewForm((prev) => ({
                        ...prev,
                        category: e.target.value as Exclude<ProductCategoryId, 'all'>,
                      }))
                    }
                    className={inputCls}
                  >
                    {EDITABLE_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {isAr ? cat.labelAr : cat.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-[#A9B7C6] mb-1">
                      {isAr ? 'الإصدار*' : 'Version*'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={newForm.version}
                      onChange={(e) => setNewForm((prev) => ({ ...prev, version: e.target.value }))}
                      placeholder="1.0.0"
                      className={monoInputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A9B7C6] mb-1">
                      {isAr ? 'الحالة' : 'Status'}
                    </label>
                    <select
                      value={newForm.releaseStatus}
                      onChange={(e) =>
                        setNewForm((prev) => ({
                          ...prev,
                          releaseStatus: e.target.value as ReleaseStatus,
                        }))
                      }
                      className={inputCls}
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
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] cursor-pointer"
                >
                  {isAr ? 'إنشاء وإضافة للكتالوج' : 'Create & Add'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewForm(false)}
                  className="px-4 py-2 text-xs border border-[#F5F7FA]/20 text-[#A9B7C6] hover:text-[#F5F7FA] cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </form>
          )}

          {/* JSON Import Preview & Confirmation Panel */}
          {importPreview && (
            <div className="border border-[#E8B84A]/55 bg-[#0E1522] p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F5F7FA]/10 pb-4">
                <div className="flex items-start gap-3 min-w-0">
                  <FileJson className="w-5 h-5 text-[#E8B84A] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-semibold text-[#F5F7FA]">
                      {isAr ? 'معاينة استيراد / استعادة JSON' : 'JSON Import / Restore Preview'}
                    </h2>
                    <p dir="ltr" className="text-xs font-mono text-[#A9B7C6] break-all mt-0.5">
                      {importPreview.fileName}
                      {importPreview.result.schemaVersion !== null
                        ? ` · schemaVersion: ${importPreview.result.schemaVersion}`
                        : ''}
                      {importPreview.result.exportedAt
                        ? ` · ${importPreview.result.exportedAt}`
                        : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setImportPreview(null)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#A9B7C6] hover:text-[#F5F7FA] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>{isAr ? 'إلغاء' : 'Cancel'}</span>
                </button>
              </div>

              {/* Summary Counts */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="border border-[#F5F7FA]/10 bg-[#080D16] p-3">
                  <p className="text-[#A9B7C6]">{isAr ? 'إجمالي بالملف' : 'Total in File'}</p>
                  <p dir="ltr" className="mt-1 font-mono text-lg font-bold text-[#F5F7FA] tabular-nums">
                    {importPreview.result.totalInFile}
                  </p>
                </div>
                <div className="border border-[#E8B84A]/30 bg-[#080D16] p-3">
                  <p className="text-[#A9B7C6]">{isAr ? 'عناصر جديدة' : 'New'}</p>
                  <p dir="ltr" className="mt-1 font-mono text-lg font-bold text-[#E8B84A] tabular-nums">
                    {importPreview.result.newCount}
                  </p>
                </div>
                <div className="border border-[#123D63] bg-[#080D16] p-3">
                  <p className="text-[#A9B7C6]">{isAr ? 'سيتم تحديثها' : 'Updated'}</p>
                  <p dir="ltr" className="mt-1 font-mono text-lg font-bold text-[#F5F7FA] tabular-nums">
                    {importPreview.result.updatedCount}
                  </p>
                </div>
                <div className="border border-red-400/35 bg-[#080D16] p-3">
                  <p className="text-[#A9B7C6]">{isAr ? 'مرفوضة' : 'Rejected'}</p>
                  <p
                    dir="ltr"
                    className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                      importPreview.result.rejectedCount > 0 ? 'text-red-300' : 'text-[#A9B7C6]'
                    }`}
                  >
                    {importPreview.result.rejectedCount}
                  </p>
                </div>
              </div>

              {/* Blocking Errors */}
              {importPreview.result.errors.length > 0 && (
                <div role="alert" className="border border-red-400/50 bg-[#1B1216] p-4 space-y-2">
                  <p className="text-xs font-semibold text-red-200">
                    {isAr
                      ? `تم حظر الاستيراد بسبب ${importPreview.result.errors.length} خطأ (لم تتغير بياناتك الحالية):`
                      : `Import blocked by ${importPreview.result.errors.length} error(s) (your current data is untouched):`}
                  </p>
                  <ul className="list-disc list-inside text-xs text-red-200/90 space-y-1 max-h-48 overflow-y-auto">
                    {importPreview.result.errors.map((err, i) => (
                      <li key={i}>{isAr ? err.messageAr : err.messageEn}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Non-blocking Warnings */}
              {importPreview.result.warnings.length > 0 && (
                <div className="border border-[#E8B84A]/40 bg-[#080D16] p-4 space-y-2">
                  <p className="text-xs font-semibold text-[#E8B84A] flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {isAr
                        ? `تنبيهات غير معطّلة (${importPreview.result.warnings.length}):`
                        : `Non-blocking warnings (${importPreview.result.warnings.length}):`}
                    </span>
                  </p>
                  <ul className="list-disc list-inside text-xs text-[#A9B7C6] space-y-1 max-h-36 overflow-y-auto">
                    {importPreview.result.warnings.map((w, i) => (
                      <li key={i}>{isAr ? w.messageAr : w.messageEn}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Apply Actions */}
              {importPreview.result.canApply && (
                <div className="space-y-4 pt-2 border-t border-[#F5F7FA]/10">
                  {importPreview.confirmingReplace ? (
                    <div className="border border-red-400/50 bg-[#1B1216] p-4 space-y-3">
                      <p className="text-xs sm:text-sm font-semibold text-red-200">
                        {isAr
                          ? 'تحذير نهائي قبل الاستبدال الكامل: سيؤدي ذلك إلى مسح جميع التعديلات والمنتجات المحلية غير الموجودة في هذا الملف واستبدالها بمحتوى الملف فقط. هل تريد المتابعة؟'
                          : 'Final warning before full replace: This will overwrite ALL local products and edits with the contents of this file only. Continue?'}
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleApplyImport('replace')}
                          className="px-4 py-2 text-xs font-semibold bg-red-500 text-white hover:bg-red-600 cursor-pointer"
                        >
                          {isAr ? 'نعم، استبدل الكل الآن' : 'Yes, Replace Everything'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setImportPreview((prev) =>
                              prev ? { ...prev, confirmingReplace: false } : null
                            )
                          }
                          className="px-4 py-2 text-xs border border-[#F5F7FA]/25 text-[#F5F7FA] cursor-pointer"
                        >
                          {isAr ? 'تراجع' : 'Go Back'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleApplyImport('merge')}
                        className="px-4 py-2.5 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] cursor-pointer"
                      >
                        {isAr
                          ? `دمج البيانات (${importPreview.result.newCount} جديد + ${importPreview.result.updatedCount} محدّث)`
                          : `Merge (${importPreview.result.newCount} New + ${importPreview.result.updatedCount} Updated)`}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyImport('replace')}
                        className="px-4 py-2.5 text-xs font-semibold border border-red-400/50 text-red-200 hover:bg-red-500/15 cursor-pointer"
                      >
                        {isAr ? 'استبدال كل البيانات المحلية' : 'Replace All Local Data'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setImportPreview(null)}
                        className="px-4 py-2.5 text-xs border border-[#F5F7FA]/20 text-[#A9B7C6] hover:text-[#F5F7FA] cursor-pointer"
                      >
                        {isAr ? 'إلغاء' : 'Cancel'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Reset Confirmation */}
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

          {/* Alerts / Warnings / Success */}
          {(saveErrors.length > 0 || storageError) && (
            <div
              role="alert"
              className="border border-red-400/50 bg-[#1B1216] px-4 py-3 text-xs sm:text-sm text-red-200 space-y-1"
            >
              {saveErrors.length > 0 ? (
                <ul className="list-disc list-inside space-y-1">
                  {saveErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              ) : (
                <p>
                  {isAr
                    ? 'تنبيه تخزين: تعذّر الوصول الكامل إلى localStorage في هذا المتصفح.'
                    : 'Storage warning: browser localStorage access is currently unavailable.'}
                </p>
              )}
            </div>
          )}

          {saveWarnings.length > 0 && (
            <div className="border border-[#E8B84A]/40 bg-[#0E1522] px-4 py-3 text-xs text-[#E8B84A] space-y-1">
              {saveWarnings.map((w, i) => (
                <p key={i} className="flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{w}</span>
                </p>
              ))}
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
          <aside className="lg:col-span-4 space-y-3">
            {/* Search Box */}
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#A9B7C6] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isAr ? 'ابحث بالاسم أو المعرّف (ID) أو الإصدار...' : 'Search by name, ID, or version...'
                }
                aria-label={isAr ? 'بحث في المنتجات' : 'Search products'}
                className="w-full bg-[#0E1522] border border-[#F5F7FA]/15 ps-9 pe-8 py-2.5 text-xs text-[#F5F7FA] placeholder:text-[#A9B7C6]/60 focus:outline-none focus:border-[#E8B84A]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                  className="absolute top-1/2 -translate-y-1/2 end-2.5 text-[#A9B7C6] hover:text-[#F5F7FA] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Tabs */}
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

            {/* List */}
            <div className="border border-[#F5F7FA]/10 bg-[#0E1522] divide-y divide-[#F5F7FA]/10 max-h-[55vh] lg:max-h-[75vh] overflow-y-auto">
              {visibleItems.length === 0 ? (
                <div className="p-5 text-center space-y-2">
                  <p className="text-xs text-[#A9B7C6]">
                    {isAr ? 'لا توجد نتائج مطابقة.' : 'No matching items.'}
                  </p>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-[#E8B84A] hover:underline cursor-pointer"
                    >
                      {isAr ? 'مسح البحث' : 'Clear search'}
                    </button>
                  )}
                </div>
              ) : (
                visibleItems.map((item) => {
                  const active = selectedItem?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id);
                        setSaveErrors([]);
                        setSaveWarnings([]);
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
                        <p className="text-[11px] text-[#A9B7C6] truncate">
                          <span dir="ltr" className="font-mono">{item.id}</span> ·{' '}
                          <span dir="ltr" className="font-mono">v{item.version}</span>
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Active Item Forms */}
          {selectedItem && (
            <div className="lg:col-span-8 space-y-8 min-w-0">
              {/* 1. Product Editor Form */}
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
                      className={inputCls}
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
                      className={inputCls}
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
                      className={inputCls}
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
                        onChange={(e) => setForm((prev) => ({ ...prev, version: e.target.value }))}
                        className={monoInputCls}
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
                        className={monoInputCls}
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
                      className={inputCls}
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
                      className={inputCls}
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
                      className={inputCls}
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
                      className={inputCls}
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
                        className={inputCls}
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
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'وصف تفصيلي (عربي)' : 'Full Description (AR)'}
                      </label>
                      <textarea
                        rows={3}
                        dir="rtl"
                        value={form.fullDescriptionAr}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, fullDescriptionAr: e.target.value }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'وصف تفصيلي (إنجليزي)' : 'Full Description (EN)'}
                      </label>
                      <textarea
                        rows={3}
                        dir="ltr"
                        value={form.fullDescriptionEn}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, fullDescriptionEn: e.target.value }))
                        }
                        className={inputCls}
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
                      rows={3}
                      dir="rtl"
                      value={form.featuresArText}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, featuresArText: e.target.value }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                      {isAr ? 'المزايا بالإنجليزية (ميزة لكل سطر)' : 'Features EN (one per line)'}
                    </label>
                    <textarea
                      rows={3}
                      dir="ltr"
                      value={form.featuresEnText}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, featuresEnText: e.target.value }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* Icon & Official URLs */}
                <div className="space-y-4 pt-4 border-t border-[#F5F7FA]/10">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'رابط الأيقونة (iconUrl)' : 'Official Icon URL (iconUrl)'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={form.iconUrl}
                        onChange={(e) => setForm((prev) => ({ ...prev, iconUrl: e.target.value }))}
                        placeholder="./app-icons/..."
                        className={monoInputCls}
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
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'رابط الويب (فارغ = غير متاح)' : 'Web URL (empty = unavailable)'}
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={form.webLaunchUrl}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, webLaunchUrl: e.target.value }))
                        }
                        placeholder="https://..."
                        className={monoInputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'رابط Google Play الرسمي' : 'Official Google Play URL'}
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={form.googlePlayUrl}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, googlePlayUrl: e.target.value }))
                        }
                        placeholder="https://play.google.com/store/apps/..."
                        className={monoInputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'رابط APK المباشر (./ أو https://)' : 'Direct APK URL (./ or https://)'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={form.apkDownloadUrl}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, apkDownloadUrl: e.target.value }))
                        }
                        placeholder="https://..."
                        className={monoInputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr
                          ? 'رابط تحميل المنتج الرقمي (digitalDownloadUrl)'
                          : 'Digital Download URL'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={form.digitalDownloadUrl}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, digitalDownloadUrl: e.target.value }))
                        }
                        placeholder="https://..."
                        className={monoInputCls}
                      />
                    </div>
                  </div>
                </div>

                {/* Optional Phase 8.2 Release Metadata */}
                <div className="space-y-4 pt-4 border-t border-[#F5F7FA]/10">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#E8B84A] shrink-0" aria-hidden="true" />
                    <h3 className="text-xs sm:text-sm font-semibold text-[#F5F7FA]">
                      {isAr
                        ? 'بيانات الإصدار الاختيارية (تُترك فارغة إن لم تتوفر فعلياً)'
                        : 'Optional Release Metadata (leave empty if not actually verified)'}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1.5">
                        {isAr ? 'القناة (channel)' : 'Channel'}
                      </label>
                      <select
                        value={form.channel}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            channel: e.target.value as '' | ReleaseChannel,
                          }))
                        }
                        className={inputCls}
                      >
                        <option value="">{isAr ? 'غير محدد' : 'Unspecified'}</option>
                        {CHANNEL_OPTIONS.map((ch) => (
                          <option key={ch} value={ch}>
                            {isAr
                              ? RELEASE_CHANNEL_META[ch].labelAr
                              : RELEASE_CHANNEL_META[ch].labelEn}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1.5">
                        {isAr ? 'رقم البناء (versionCode)' : 'versionCode'}
                      </label>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        dir="ltr"
                        value={form.versionCode}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, versionCode: e.target.value }))
                        }
                        placeholder={isAr ? 'فارغ' : 'Empty'}
                        className={monoInputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1.5">
                        {isAr ? 'الحجم بالميجابايت (fileSizeMb)' : 'fileSizeMb'}
                      </label>
                      <input
                        type="number"
                        min={0.01}
                        step="any"
                        dir="ltr"
                        value={form.fileSizeMb}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, fileSizeMb: e.target.value }))
                        }
                        placeholder={isAr ? 'فارغ' : 'Empty'}
                        className={monoInputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1.5">
                        {isAr ? 'الحد الأدنى لأندرويد' : 'minAndroid'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={form.minAndroid}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, minAndroid: e.target.value }))
                        }
                        placeholder="Android 8.0+"
                        className={monoInputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1.5">
                        {isAr ? 'بصمة التحقق (SHA-256 — 64 محرف hex)' : 'SHA-256 (64 hex chars)'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={form.sha256}
                        onChange={(e) => setForm((prev) => ({ ...prev, sha256: e.target.value }))}
                        placeholder={isAr ? 'اتركه فارغاً إن لم يتوفر' : 'Leave blank if unavailable'}
                        className={monoInputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1.5">
                        {isAr ? 'ملاحظة المصدر (sourceNote)' : 'Source Note'}
                      </label>
                      <input
                        type="text"
                        value={form.sourceNote}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, sourceNote: e.target.value }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              </form>

              {/* 2. Release Archive Management (releases[]) */}
              <div className="border border-[#F5F7FA]/10 bg-[#0E1522] p-5 sm:p-7 space-y-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Archive className="w-4 h-4 text-[#E8B84A] shrink-0" aria-hidden="true" />
                    <h3 className="text-base font-semibold text-[#F5F7FA]">
                      {isAr ? 'إدارة أرشيف الإصدارات (releases[])' : 'Release Archive Management (releases[])'}
                    </h3>
                  </div>
                  <p className="text-xs text-[#A9B7C6]">
                    {isAr
                      ? 'صيغة AAB مخصصة للرفع إلى Google Play Console فقط وليست للتثبيت المباشر على الهاتف؛ صيغة APK مخصصة للتثبيت المباشر.'
                      : 'AAB files are for Google Play Console upload only (not direct install); APK files are for direct installation.'}
                  </p>
                </div>

                {releaseErrors.length > 0 && (
                  <div role="alert" className="border border-red-400/50 bg-[#1B1216] px-3.5 py-2.5 text-xs text-red-200 space-y-1">
                    {releaseErrors.map((err, i) => (
                      <p key={i}>{err}</p>
                    ))}
                  </div>
                )}

                {releaseNotice && (
                  <p role="status" className="text-xs text-[#E8B84A] flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{releaseNotice}</span>
                  </p>
                )}

                <form onSubmit={handleAddRelease} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1">
                        {isAr ? 'الإصدار (SemVer)*' : 'Version (SemVer)*'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={releaseForm.version}
                        onChange={(e) =>
                          setReleaseForm((prev) => ({ ...prev, version: e.target.value }))
                        }
                        placeholder="1.1.0"
                        className={monoInputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1">
                        {isAr ? 'التاريخ*' : 'Date*'}
                      </label>
                      <input
                        type="date"
                        dir="ltr"
                        value={releaseForm.date}
                        onChange={(e) =>
                          setReleaseForm((prev) => ({ ...prev, date: e.target.value }))
                        }
                        className={monoInputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1">
                        {isAr ? 'القناة' : 'Channel'}
                      </label>
                      <select
                        value={releaseForm.channel}
                        onChange={(e) =>
                          setReleaseForm((prev) => ({
                            ...prev,
                            channel: e.target.value as '' | ReleaseChannel,
                          }))
                        }
                        className={inputCls}
                      >
                        <option value="">{isAr ? 'غير محدد' : 'Unspecified'}</option>
                        {CHANNEL_OPTIONS.map((ch) => (
                          <option key={ch} value={ch}>
                            {isAr
                              ? RELEASE_CHANNEL_META[ch].labelAr
                              : RELEASE_CHANNEL_META[ch].labelEn}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1">
                        {isAr ? 'الصيغة (fileFormat)' : 'Format'}
                      </label>
                      <select
                        value={releaseForm.fileFormat}
                        onChange={(e) =>
                          setReleaseForm((prev) => ({
                            ...prev,
                            fileFormat: e.target.value as '' | ReleaseFileFormat,
                          }))
                        }
                        className={inputCls}
                      >
                        <option value="">{isAr ? 'غير محدد' : 'Unspecified'}</option>
                        {FILE_FORMAT_OPTIONS.map((fmt) => (
                          <option key={fmt} value={fmt}>
                            {fmt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1">
                        {isAr ? 'رابط التنزيل (اختياري)' : 'Download URL (optional)'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={releaseForm.downloadUrl}
                        onChange={(e) =>
                          setReleaseForm((prev) => ({ ...prev, downloadUrl: e.target.value }))
                        }
                        placeholder="https://..."
                        className={monoInputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1">
                        {isAr ? 'بصمة SHA-256 (اختياري)' : 'SHA-256 (optional)'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={releaseForm.sha256}
                        onChange={(e) =>
                          setReleaseForm((prev) => ({ ...prev, sha256: e.target.value }))
                        }
                        placeholder={isAr ? '64 محرف hex' : '64 hex chars'}
                        className={monoInputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1">
                        {isAr ? 'الحجم (MB)' : 'Size (MB)'}
                      </label>
                      <input
                        type="number"
                        min={0.01}
                        step="any"
                        dir="ltr"
                        value={releaseForm.fileSizeMb}
                        onChange={(e) =>
                          setReleaseForm((prev) => ({ ...prev, fileSizeMb: e.target.value }))
                        }
                        className={monoInputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1">
                        {isAr ? 'الحد الأدنى لأندرويد' : 'minAndroid'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={releaseForm.minAndroid}
                        onChange={(e) =>
                          setReleaseForm((prev) => ({ ...prev, minAndroid: e.target.value }))
                        }
                        placeholder="Android 8.0+"
                        className={monoInputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1">
                        {isAr ? 'رقم البناء (versionCode)' : 'versionCode'}
                      </label>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        dir="ltr"
                        value={releaseForm.versionCode}
                        onChange={(e) =>
                          setReleaseForm((prev) => ({ ...prev, versionCode: e.target.value }))
                        }
                        className={monoInputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1">
                        {isAr ? 'ملاحظات عربية (سطر لكل بند)' : 'Arabic Notes (one per line)'}
                      </label>
                      <textarea
                        rows={2}
                        dir="rtl"
                        value={releaseForm.notesArText}
                        onChange={(e) =>
                          setReleaseForm((prev) => ({ ...prev, notesArText: e.target.value }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A9B7C6] mb-1">
                        {isAr ? 'ملاحظات إنجليزية (سطر لكل بند)' : 'English Notes (one per line)'}
                      </label>
                      <textarea
                        rows={2}
                        dir="ltr"
                        value={releaseForm.notesEnText}
                        onChange={(e) =>
                          setReleaseForm((prev) => ({ ...prev, notesEnText: e.target.value }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/40 hover:border-[#E8B84A] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0 text-[#E8B84A]" aria-hidden="true" />
                    <span>{isAr ? 'إضافة إصدار للأرشيف' : 'Add Release to Archive'}</span>
                  </button>
                </form>

                {/* Existing Releases List */}
                {(selectedItem.releases?.length ?? 0) > 0 && (
                  <ul className="divide-y divide-[#F5F7FA]/10 border-t border-[#F5F7FA]/10 pt-4 space-y-3 text-xs">
                    {selectedItem.releases!.map((rel, idx) => {
                      const chLabel = formatReleaseChannel(rel.channel, lang);
                      const sizeLabel = formatFileSize(rel.fileSizeMb, lang);
                      return (
                        <li key={`${rel.version}-${rel.date}-${idx}`} className="pt-3 first:pt-0 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span dir="ltr" className="font-mono font-semibold text-[#E8B84A]">
                                v{rel.version}
                              </span>
                              {rel.fileFormat && (
                                <span dir="ltr" className="font-mono px-1.5 py-0.5 bg-[#080D16] border border-[#F5F7FA]/15 text-[#F5F7FA] text-[10px]">
                                  {rel.fileFormat}
                                </span>
                              )}
                              {chLabel && <span className="text-[#A9B7C6]">{chLabel}</span>}
                              {sizeLabel && (
                                <span dir="ltr" className="font-mono text-[#A9B7C6]">
                                  {sizeLabel}
                                </span>
                              )}
                              {rel.versionCode !== undefined && (
                                <span dir="ltr" className="font-mono text-[#A9B7C6]">
                                  #{rel.versionCode}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <span dir="ltr" className="font-mono tabular-nums text-[#A9B7C6]">
                                {rel.date}
                              </span>
                              {confirmDeleteReleaseIdx === idx ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleConfirmDeleteRelease(idx)}
                                    className="px-2 py-0.5 bg-[#E8B84A] text-[#080D16] font-semibold cursor-pointer"
                                  >
                                    {isAr ? 'حذف' : 'Delete'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteReleaseIdx(null)}
                                    className="px-2 py-0.5 border border-[#F5F7FA]/20 text-[#A9B7C6] cursor-pointer"
                                  >
                                    {isAr ? 'إلغاء' : 'Cancel'}
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteReleaseIdx(idx)}
                                  aria-label={isAr ? 'حذف الإصدار' : 'Delete release'}
                                  className="text-[#A9B7C6] hover:text-red-300 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                          {rel.sha256 && (
                            <p dir="ltr" className="font-mono text-[10px] text-[#A9B7C6] break-all">
                              SHA-256: {rel.sha256}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* 3. Add Changelog Entry Form + Existing Entries */}
              <div className="border border-[#F5F7FA]/10 bg-[#0E1522] p-5 sm:p-7 space-y-6">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-[#E8B84A] shrink-0" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-[#F5F7FA]">
                    {isAr ? 'إضافة تحديث جديد إلى السجل' : 'Add Changelog Release Entry'}
                  </h3>
                </div>

                {changelogErrors.length > 0 && (
                  <div role="alert" className="border border-red-400/50 bg-[#1B1216] px-3.5 py-2.5 text-xs text-red-200 space-y-1">
                    {changelogErrors.map((err, i) => (
                      <p key={i}>{err}</p>
                    ))}
                  </div>
                )}

                {changelogNotice && (
                  <p role="status" className="text-xs text-[#E8B84A] flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{changelogNotice}</span>
                  </p>
                )}

                <form onSubmit={handleAddChangelog} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#A9B7C6] mb-1.5">
                        {isAr ? 'إصدار التحديث (SemVer)' : 'Release Version (SemVer)'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={changelogForm.version}
                        onChange={(e) =>
                          setChangelogForm((prev) => ({ ...prev, version: e.target.value }))
                        }
                        placeholder="1.1.0"
                        className={monoInputCls}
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
                        className={monoInputCls}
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
                        className={inputCls}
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
                        className={inputCls}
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
                        className={inputCls}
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
                        className={inputCls}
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
                          <div className="flex items-center gap-2">
                            <span dir="ltr" className="font-mono tabular-nums text-[#A9B7C6]">
                              {entry.date}
                            </span>
                            {confirmDeleteChangelogIdx === idx ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleConfirmDeleteChangelog(idx)}
                                  className="px-2 py-0.5 bg-[#E8B84A] text-[#080D16] font-semibold cursor-pointer"
                                >
                                  {isAr ? 'حذف' : 'Delete'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteChangelogIdx(null)}
                                  className="px-2 py-0.5 border border-[#F5F7FA]/20 text-[#A9B7C6] cursor-pointer"
                                >
                                  {isAr ? 'إلغاء' : 'Cancel'}
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteChangelogIdx(idx)}
                                aria-label={isAr ? 'حذف التحديث' : 'Delete changelog entry'}
                                className="text-[#A9B7C6] hover:text-red-300 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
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
