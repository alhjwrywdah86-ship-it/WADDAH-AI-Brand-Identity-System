import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ChangelogEntry,
  PRODUCT_CATEGORIES,
  ProductCategoryId,
  ProductRelease,
  RELEASE_STATUS_META,
  ReleaseChannel,
  ReleaseFileFormat,
  STORE_PRODUCTS,
  StoreProduct,
} from '../data/products';
import {
  compareVersions,
  isHttpsUrl,
  isPlayStoreUrl,
  isSafeRelativeAssetPath,
  isValidIsoDate,
  isValidSemVer,
  isValidSha256,
  resolveNextReleaseMeta,
  sanitizeSha256,
  VALID_RELEASE_CHANNELS,
  VALID_RELEASE_FILE_FORMATS,
} from '../utils/releaseHelpers';

const VALID_CATEGORY_IDS = new Set<Exclude<ProductCategoryId, 'all'>>(
  PRODUCT_CATEGORIES.filter(
    (c): c is typeof c & { id: Exclude<ProductCategoryId, 'all'> } => c.id !== 'all'
  ).map((c) => c.id)
);

const STORAGE_KEY = 'waddah_ai_products_v1';

export const PRODUCTS_SCHEMA_VERSION = 1;
const LEGACY_MINOR_VERSION_RE = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export interface ProductsExportEnvelope {
  schemaVersion: number;
  exportedAt: string;
  source: 'waddah-ai-brand-identity-system';
  productCount: number;
  products: StoreProduct[];
}

export interface ImportIssue {
  index?: number;
  id?: string;
  messageAr: string;
  messageEn: string;
}

export interface ImportValidationResult {
  canApply: boolean;
  schemaVersion: number | null;
  exportedAt: string | null;
  totalInFile: number;
  validProducts: StoreProduct[];
  newCount: number;
  updatedCount: number;
  rejectedCount: number;
  errors: ImportIssue[];
  warnings: ImportIssue[];
}

export interface ImportApplyResult extends OperationResult {
  added: number;
  updated: number;
  total: number;
}

export type ProductsMutationError = 'invalid' | 'duplicate' | 'not-found' | 'storage';

export interface OperationResult {
  ok: boolean;
  persisted: boolean;
  error?: ProductsMutationError;
}

interface ProductsContextValue {
  items: StoreProduct[];
  apps: StoreProduct[];
  services: StoreProduct[];
  hasLocalEdits: boolean;
  storageError: string | null;
  updateItem: (id: string, patch: Partial<StoreProduct>) => OperationResult;
  addItem: (item: StoreProduct) => OperationResult;
  deleteItem: (id: string) => OperationResult;
  addChangelogEntry: (id: string, entry: ChangelogEntry) => OperationResult;
  deleteChangelogEntry: (id: string, entryIndex: number) => OperationResult;
  addReleaseEntry: (id: string, release: ProductRelease) => OperationResult;
  deleteReleaseEntry: (id: string, releaseIndex: number) => OperationResult;
  applyImport: (products: StoreProduct[], mode: 'merge' | 'replace') => ImportApplyResult;
  resetToDefaults: () => OperationResult;
  exportJson: () => void;
  exportBackupJson: () => void;
}

const ProductsContext = createContext<ProductsContextValue | null>(null);

export function sanitizeExternalUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

export function sanitizeAssetUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (isSafeRelativeAssetPath(trimmed)) {
    return trimmed;
  }
  return sanitizeExternalUrl(trimmed);
}

/**
 * Sanitizes downloadable artifact URLs (APK / digital files), allowing both
 * safe local relative paths (`./...`) and valid external `http(s)` URLs.
 */
export function sanitizeDownloadUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (isSafeRelativeAssetPath(trimmed)) {
    return trimmed;
  }
  return sanitizeExternalUrl(trimmed);
}

export function isValidExternalUrlInput(value: string): boolean {
  const trimmed = value.trim();
  return trimmed === '' || sanitizeExternalUrl(trimmed) !== null;
}

export function isValidAssetUrlInput(value: string): boolean {
  const trimmed = value.trim();
  return trimmed === '' || sanitizeAssetUrl(trimmed) !== null;
}

export function isValidDownloadUrlInput(value: string): boolean {
  const trimmed = value.trim();
  return trimmed === '' || sanitizeDownloadUrl(trimmed) !== null;
}

function normalizePositiveInt(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
    ? value
    : undefined;
}

function normalizePositiveNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : undefined;
}

function normalizeOptionalString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed || undefined;
}

function normalizeChannel(value: unknown): ReleaseChannel | undefined {
  return typeof value === 'string' && VALID_RELEASE_CHANNELS.has(value as ReleaseChannel)
    ? (value as ReleaseChannel)
    : undefined;
}

function normalizeFileFormat(value: unknown): ReleaseFileFormat | undefined {
  return typeof value === 'string' && VALID_RELEASE_FILE_FORMATS.has(value as ReleaseFileFormat)
    ? (value as ReleaseFileFormat)
    : undefined;
}

function normalizeReleases(raw: unknown): ProductRelease[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const normalized: ProductRelease[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Partial<ProductRelease>;
    if (typeof item.version !== 'string' || !item.version.trim()) continue;
    if (typeof item.date !== 'string' || !item.date.trim()) continue;
    const release: ProductRelease = {
      version: item.version.trim(),
      date: item.date.trim(),
    };
    const channel = normalizeChannel(item.channel);
    if (channel) release.channel = channel;
    const versionCode = normalizePositiveInt(item.versionCode);
    if (versionCode !== undefined) release.versionCode = versionCode;
    const minAndroid = normalizeOptionalString(item.minAndroid);
    if (minAndroid) release.minAndroid = minAndroid;
    const fileFormat = normalizeFileFormat(item.fileFormat);
    if (fileFormat) release.fileFormat = fileFormat;
    const fileSizeMb = normalizePositiveNumber(item.fileSizeMb);
    if (fileSizeMb !== undefined) release.fileSizeMb = fileSizeMb;
    const sha256 = sanitizeSha256(item.sha256);
    if (sha256) release.sha256 = sha256;
    if ('downloadUrl' in item) release.downloadUrl = sanitizeDownloadUrl(item.downloadUrl);
    if ('googlePlayUrl' in item) release.googlePlayUrl = sanitizeExternalUrl(item.googlePlayUrl);
    if (Array.isArray(item.notesAr)) {
      release.notesAr = item.notesAr.filter((n): n is string => typeof n === 'string');
    }
    if (Array.isArray(item.notesEn)) {
      release.notesEn = item.notesEn.filter((n): n is string => typeof n === 'string');
    }
    normalized.push(release);
  }
  return normalized;
}

export function buildProductsExportPayload(items: StoreProduct[]): ProductsExportEnvelope {
  return {
    schemaVersion: PRODUCTS_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    source: 'waddah-ai-brand-identity-system',
    productCount: items.length,
    products: items,
  };
}

function isAcceptableVersionForImport(value: string): { ok: boolean; legacy: boolean } {
  if (isValidSemVer(value)) return { ok: true, legacy: false };
  if (LEGACY_MINOR_VERSION_RE.test(value.trim())) return { ok: true, legacy: true };
  return { ok: false, legacy: false };
}

/**
 * Validates a raw JSON string for safe product catalog import/restore.
 * Rejects malformed JSON, unsupported schemaVersion, duplicate IDs,
 * unsafe URLs, invalid SHA-256 hashes, and malformed versions/dates.
 * Never mutates existing state.
 */
export function validateProductsImport(
  rawJson: string,
  existingItems: StoreProduct[]
): ImportValidationResult {
  const errors: ImportIssue[] = [];
  const warnings: ImportIssue[] = [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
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
          messageAr: 'ملف JSON غير صالح نحوياً ولا يمكن قراءته.',
          messageEn: 'Invalid JSON syntax; the file could not be parsed.',
        },
      ],
      warnings: [],
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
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
          messageAr:
            'بنية الملف غير صالحة. يجب أن يكون الملف كائناً يحتوي على schemaVersion ومصفوفة products.',
          messageEn:
            'Invalid file structure. Expected an object with schemaVersion and a products array.',
        },
      ],
      warnings: [],
    };
  }

  const envelope = parsed as Record<string, unknown>;
  const schemaVersion =
    typeof envelope.schemaVersion === 'number' && Number.isInteger(envelope.schemaVersion)
      ? envelope.schemaVersion
      : null;
  const exportedAt =
    typeof envelope.exportedAt === 'string' && envelope.exportedAt.trim()
      ? envelope.exportedAt.trim()
      : null;

  if (schemaVersion !== PRODUCTS_SCHEMA_VERSION) {
    return {
      canApply: false,
      schemaVersion,
      exportedAt,
      totalInFile: 0,
      validProducts: [],
      newCount: 0,
      updatedCount: 0,
      rejectedCount: 0,
      errors: [
        {
          messageAr: `إصدار تنسيق البيانات غير مدعوم (${schemaVersion ?? 'مفقود'}). الإصدار المطلوب: ${PRODUCTS_SCHEMA_VERSION}.`,
          messageEn: `Unsupported schemaVersion (${schemaVersion ?? 'missing'}). Expected: ${PRODUCTS_SCHEMA_VERSION}.`,
        },
      ],
      warnings: [],
    };
  }

  if (!Array.isArray(envelope.products) || envelope.products.length === 0) {
    return {
      canApply: false,
      schemaVersion,
      exportedAt,
      totalInFile: 0,
      validProducts: [],
      newCount: 0,
      updatedCount: 0,
      rejectedCount: 0,
      errors: [
        {
          messageAr: 'مصفوفة products مفقودة أو فارغة.',
          messageEn: 'The products array is missing or empty.',
        },
      ],
      warnings: [],
    };
  }

  const existingIds = new Set(existingItems.map((i) => i.id));
  const seenFileIds = new Set<string>();
  const validProducts: StoreProduct[] = [];
  let newCount = 0;
  let updatedCount = 0;
  let rejectedCount = 0;

  for (let idx = 0; idx < envelope.products.length; idx++) {
    const rawEntry = envelope.products[idx];
    const rowNum = idx + 1;
    const itemErrors: ImportIssue[] = [];

    if (!rawEntry || typeof rawEntry !== 'object' || Array.isArray(rawEntry)) {
      errors.push({
        index: rowNum,
        messageAr: `العنصر #${rowNum}: ليس كائن منتج صالحاً.`,
        messageEn: `Item #${rowNum}: not a valid product object.`,
      });
      rejectedCount++;
      continue;
    }

    const raw = rawEntry as Partial<StoreProduct> & Record<string, unknown>;
    const rawId = typeof raw.id === 'string' ? raw.id.trim() : '';

    if (!rawId) {
      itemErrors.push({
        index: rowNum,
        messageAr: `العنصر #${rowNum}: معرّف المنتج (id) مفقود.`,
        messageEn: `Item #${rowNum}: missing product id.`,
      });
    } else if (seenFileIds.has(rawId)) {
      itemErrors.push({
        index: rowNum,
        id: rawId,
        messageAr: `العنصر #${rowNum} (${rawId}): معرّف مكرر داخل الملف.`,
        messageEn: `Item #${rowNum} (${rawId}): duplicate id inside import file.`,
      });
    } else {
      seenFileIds.add(rawId);
    }

    const hasName =
      (typeof raw.nameAr === 'string' && raw.nameAr.trim()) ||
      (typeof raw.nameEn === 'string' && raw.nameEn.trim()) ||
      (typeof raw.displayTitleAr === 'string' && raw.displayTitleAr.trim()) ||
      (typeof raw.displayTitleEn === 'string' && raw.displayTitleEn.trim());

    if (!hasName) {
      itemErrors.push({
        index: rowNum,
        id: rawId || undefined,
        messageAr: `العنصر #${rowNum} (${rawId || '؟'}): يجب توفير اسم عربي أو إنجليزي.`,
        messageEn: `Item #${rowNum} (${rawId || '?'}): Arabic or English name is required.`,
      });
    }

    if (
      raw.itemType !== undefined &&
      raw.itemType !== 'app' &&
      raw.itemType !== 'service-product'
    ) {
      itemErrors.push({
        index: rowNum,
        id: rawId || undefined,
        messageAr: `العنصر #${rowNum} (${rawId}): نوع العنصر غير صالح (${String(raw.itemType)}).`,
        messageEn: `Item #${rowNum} (${rawId}): invalid itemType (${String(raw.itemType)}).`,
      });
    }

    if (
      raw.category !== undefined &&
      (typeof raw.category !== 'string' ||
        !VALID_CATEGORY_IDS.has(raw.category as Exclude<ProductCategoryId, 'all'>))
    ) {
      itemErrors.push({
        index: rowNum,
        id: rawId || undefined,
        messageAr: `العنصر #${rowNum} (${rawId}): التصنيف غير صالح (${String(raw.category)}).`,
        messageEn: `Item #${rowNum} (${rawId}): invalid category (${String(raw.category)}).`,
      });
    }

    if (
      raw.releaseStatus !== undefined &&
      (typeof raw.releaseStatus !== 'string' || !(raw.releaseStatus in RELEASE_STATUS_META))
    ) {
      itemErrors.push({
        index: rowNum,
        id: rawId || undefined,
        messageAr: `العنصر #${rowNum} (${rawId}): حالة الإصدار غير صالحة.`,
        messageEn: `Item #${rowNum} (${rawId}): invalid releaseStatus.`,
      });
    }

    if (typeof raw.version === 'string' && raw.version.trim()) {
      const vCheck = isAcceptableVersionForImport(raw.version);
      if (!vCheck.ok) {
        itemErrors.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): صيغة الإصدار غير صالحة (${raw.version}).`,
          messageEn: `Item #${rowNum} (${rawId}): invalid version format (${raw.version}).`,
        });
      } else if (vCheck.legacy) {
        warnings.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): يستخدم إصداراً بصيغة قديمة (${raw.version})؛ يُفضّل SemVer مثل 1.0.0.`,
          messageEn: `Item #${rowNum} (${rawId}): uses legacy version format (${raw.version}); SemVer like 1.0.0 is preferred.`,
        });
      }
    } else if (raw.version !== undefined) {
      itemErrors.push({
        index: rowNum,
        id: rawId || undefined,
        messageAr: `العنصر #${rowNum} (${rawId}): قيمة version غير صالحة.`,
        messageEn: `Item #${rowNum} (${rawId}): invalid version value.`,
      });
    }

    if (raw.lastUpdated !== undefined) {
      if (typeof raw.lastUpdated !== 'string' || !isValidIsoDate(raw.lastUpdated)) {
        itemErrors.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): تاريخ lastUpdated غير صالح (${String(raw.lastUpdated)}).`,
          messageEn: `Item #${rowNum} (${rawId}): invalid lastUpdated date (${String(raw.lastUpdated)}).`,
        });
      }
    }

    // URL & asset checks
    if (raw.webLaunchUrl !== undefined && raw.webLaunchUrl !== null && raw.webLaunchUrl !== '') {
      const clean = sanitizeExternalUrl(raw.webLaunchUrl);
      if (!clean) {
        itemErrors.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): رابط الويب غير آمن أو غير صالح.`,
          messageEn: `Item #${rowNum} (${rawId}): invalid or unsafe webLaunchUrl.`,
        });
      } else if (!isHttpsUrl(clean)) {
        warnings.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): رابط الويب يستخدم HTTP غير مشفر.`,
          messageEn: `Item #${rowNum} (${rawId}): webLaunchUrl uses unencrypted HTTP.`,
        });
      }
    }

    if (raw.googlePlayUrl !== undefined && raw.googlePlayUrl !== null && raw.googlePlayUrl !== '') {
      const clean = sanitizeExternalUrl(raw.googlePlayUrl);
      if (!clean || !isPlayStoreUrl(clean)) {
        itemErrors.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): رابط Google Play يجب أن يتبع https://play.google.com/store/apps/.`,
          messageEn: `Item #${rowNum} (${rawId}): googlePlayUrl must use https://play.google.com/store/apps/.`,
        });
      }
    }

    for (const field of ['apkDownloadUrl', 'digitalDownloadUrl'] as const) {
      const val = raw[field];
      if (val !== undefined && val !== null && val !== '') {
        const clean = sanitizeDownloadUrl(val);
        if (!clean) {
          itemErrors.push({
            index: rowNum,
            id: rawId || undefined,
            messageAr: `العنصر #${rowNum} (${rawId}): رابط ${field} غير آمن أو غير صالح.`,
            messageEn: `Item #${rowNum} (${rawId}): invalid or unsafe ${field}.`,
          });
        } else if (!isSafeRelativeAssetPath(clean) && !isHttpsUrl(clean)) {
          warnings.push({
            index: rowNum,
            id: rawId || undefined,
            messageAr: `العنصر #${rowNum} (${rawId}): رابط ${field} يستخدم HTTP غير مشفر.`,
            messageEn: `Item #${rowNum} (${rawId}): ${field} uses unencrypted HTTP.`,
          });
        }
      }
    }

    if (raw.iconUrl !== undefined && raw.iconUrl !== null && raw.iconUrl !== '') {
      if (!sanitizeAssetUrl(raw.iconUrl)) {
        itemErrors.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): رابط الأيقونة غير آمن أو غير صالح.`,
          messageEn: `Item #${rowNum} (${rawId}): invalid or unsafe iconUrl.`,
        });
      }
    }

    if (raw.previewImagePath !== undefined && raw.previewImagePath !== null && raw.previewImagePath !== '') {
      if (!sanitizeAssetUrl(raw.previewImagePath)) {
        itemErrors.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): مسار صورة المعاينة غير آمن أو غير صالح.`,
          messageEn: `Item #${rowNum} (${rawId}): invalid or unsafe previewImagePath.`,
        });
      }
    }

    // Optional release metadata checks
    if (raw.sha256 !== undefined && raw.sha256 !== null && raw.sha256 !== '') {
      if (!isValidSha256(raw.sha256)) {
        itemErrors.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): بصمة SHA-256 غير صالحة (يجب أن تكون 64 محرفاً سداسي عشري).`,
          messageEn: `Item #${rowNum} (${rawId}): invalid SHA-256 (must be 64 hex chars).`,
        });
      }
    }

    if (raw.versionCode !== undefined && raw.versionCode !== null) {
      if (typeof raw.versionCode !== 'number' || !Number.isInteger(raw.versionCode) || raw.versionCode <= 0) {
        itemErrors.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): رقم البناء versionCode يجب أن يكون عدداً صحيحاً موجباً.`,
          messageEn: `Item #${rowNum} (${rawId}): versionCode must be a positive integer.`,
        });
      }
    }

    if (raw.fileSizeMb !== undefined && raw.fileSizeMb !== null) {
      if (typeof raw.fileSizeMb !== 'number' || !Number.isFinite(raw.fileSizeMb) || raw.fileSizeMb <= 0) {
        itemErrors.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): حجم الملف fileSizeMb يجب أن يكون رقماً موجباً.`,
          messageEn: `Item #${rowNum} (${rawId}): fileSizeMb must be a positive number.`,
        });
      }
    }

    const rawChannel: unknown = raw.channel;
    if (rawChannel !== undefined && rawChannel !== null && rawChannel !== '') {
      if (typeof rawChannel !== 'string' || !VALID_RELEASE_CHANNELS.has(rawChannel as ReleaseChannel)) {
        itemErrors.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): قناة الإصدار channel غير صالحة.`,
          messageEn: `Item #${rowNum} (${rawId}): invalid release channel.`,
        });
      }
    }

    // releases[] checks
    if (raw.releases !== undefined) {
      if (!Array.isArray(raw.releases)) {
        itemErrors.push({
          index: rowNum,
          id: rawId || undefined,
          messageAr: `العنصر #${rowNum} (${rawId}): حقل releases يجب أن يكون مصفوفة.`,
          messageEn: `Item #${rowNum} (${rawId}): releases must be an array.`,
        });
      } else {
        raw.releases.forEach((rel, relIdx) => {
          if (!rel || typeof rel !== 'object') {
            itemErrors.push({
              index: rowNum,
              id: rawId || undefined,
              messageAr: `العنصر #${rowNum} (${rawId}): الإصدار #${relIdx + 1} غير صالح.`,
              messageEn: `Item #${rowNum} (${rawId}): release #${relIdx + 1} is invalid.`,
            });
            return;
          }
          const r = rel as unknown as Record<string, unknown>;
          if (typeof r.version !== 'string' || !isAcceptableVersionForImport(r.version).ok) {
            itemErrors.push({
              index: rowNum,
              id: rawId || undefined,
              messageAr: `العنصر #${rowNum} (${rawId}): رقم إصدار غير صالح داخل releases #${relIdx + 1}.`,
              messageEn: `Item #${rowNum} (${rawId}): invalid version in releases #${relIdx + 1}.`,
            });
          }
          if (typeof r.date !== 'string' || !isValidIsoDate(r.date)) {
            itemErrors.push({
              index: rowNum,
              id: rawId || undefined,
              messageAr: `العنصر #${rowNum} (${rawId}): تاريخ غير صالح داخل releases #${relIdx + 1}.`,
              messageEn: `Item #${rowNum} (${rawId}): invalid date in releases #${relIdx + 1}.`,
            });
          }
          if (r.sha256 !== undefined && r.sha256 !== null && r.sha256 !== '' && !isValidSha256(r.sha256)) {
            itemErrors.push({
              index: rowNum,
              id: rawId || undefined,
              messageAr: `العنصر #${rowNum} (${rawId}): بصمة SHA-256 غير صالحة في releases #${relIdx + 1}.`,
              messageEn: `Item #${rowNum} (${rawId}): invalid SHA-256 in releases #${relIdx + 1}.`,
            });
          }
          if (r.downloadUrl !== undefined && r.downloadUrl !== null && r.downloadUrl !== '' && !sanitizeDownloadUrl(r.downloadUrl)) {
            itemErrors.push({
              index: rowNum,
              id: rawId || undefined,
              messageAr: `العنصر #${rowNum} (${rawId}): رابط تنزيل غير آمن في releases #${relIdx + 1}.`,
              messageEn: `Item #${rowNum} (${rawId}): unsafe downloadUrl in releases #${relIdx + 1}.`,
            });
          }
          if (r.googlePlayUrl !== undefined && r.googlePlayUrl !== null && r.googlePlayUrl !== '') {
            const pUrl = sanitizeExternalUrl(r.googlePlayUrl);
            if (!pUrl || !isPlayStoreUrl(pUrl)) {
              itemErrors.push({
                index: rowNum,
                id: rawId || undefined,
                messageAr: `العنصر #${rowNum} (${rawId}): رابط Google Play غير رسمي في releases #${relIdx + 1}.`,
                messageEn: `Item #${rowNum} (${rawId}): unofficial googlePlayUrl in releases #${relIdx + 1}.`,
              });
            }
          }
          if (r.channel !== undefined && r.channel !== null && r.channel !== '' && !VALID_RELEASE_CHANNELS.has(r.channel as ReleaseChannel)) {
            itemErrors.push({
              index: rowNum,
              id: rawId || undefined,
              messageAr: `العنصر #${rowNum} (${rawId}): قناة غير صالحة في releases #${relIdx + 1}.`,
              messageEn: `Item #${rowNum} (${rawId}): invalid channel in releases #${relIdx + 1}.`,
            });
          }
          if (r.fileFormat !== undefined && r.fileFormat !== null && r.fileFormat !== '' && !VALID_RELEASE_FILE_FORMATS.has(r.fileFormat as ReleaseFileFormat)) {
            itemErrors.push({
              index: rowNum,
              id: rawId || undefined,
              messageAr: `العنصر #${rowNum} (${rawId}): صيغة ملف غير صالحة في releases #${relIdx + 1}.`,
              messageEn: `Item #${rowNum} (${rawId}): invalid fileFormat in releases #${relIdx + 1}.`,
            });
          }
          if (r.fileSizeMb !== undefined && r.fileSizeMb !== null && (typeof r.fileSizeMb !== 'number' || !Number.isFinite(r.fileSizeMb) || r.fileSizeMb <= 0)) {
            itemErrors.push({
              index: rowNum,
              id: rawId || undefined,
              messageAr: `العنصر #${rowNum} (${rawId}): حجم ملف غير صالح في releases #${relIdx + 1}.`,
              messageEn: `Item #${rowNum} (${rawId}): invalid fileSizeMb in releases #${relIdx + 1}.`,
            });
          }
          if (r.versionCode !== undefined && r.versionCode !== null && (typeof r.versionCode !== 'number' || !Number.isInteger(r.versionCode) || r.versionCode <= 0)) {
            itemErrors.push({
              index: rowNum,
              id: rawId || undefined,
              messageAr: `العنصر #${rowNum} (${rawId}): رقم بناء غير صالح في releases #${relIdx + 1}.`,
              messageEn: `Item #${rowNum} (${rawId}): invalid versionCode in releases #${relIdx + 1}.`,
            });
          }
        });
      }
    }

    if (itemErrors.length > 0) {
      errors.push(...itemErrors);
      rejectedCount++;
      continue;
    }

    const normalized = normalizeProduct(raw, validProducts.length);
    if (!normalized) {
      errors.push({
        index: rowNum,
        id: rawId || undefined,
        messageAr: `العنصر #${rowNum}: تعذّر تطبيع بيانات المنتج.`,
        messageEn: `Item #${rowNum}: failed to normalize product.`,
      });
      rejectedCount++;
      continue;
    }

    validProducts.push(normalized);
    if (existingIds.has(normalized.id)) {
      updatedCount++;
    } else {
      newCount++;
    }
  }

  return {
    canApply: validProducts.length > 0 && errors.length === 0,
    schemaVersion,
    exportedAt,
    totalInFile: envelope.products.length,
    validProducts,
    newCount,
    updatedCount,
    rejectedCount,
    errors,
    warnings,
  };
}

function normalizeProduct(raw: Partial<StoreProduct>, fallbackIndex: number): StoreProduct | null {
  if (!raw || typeof raw.id !== 'string' || !raw.id.trim()) return null;
  const fullAr =
    typeof raw.fullDescriptionAr === 'string' && raw.fullDescriptionAr.trim()
      ? raw.fullDescriptionAr
      : typeof raw.fullDescAr === 'string'
      ? raw.fullDescAr
      : '';
  const fullEn =
    typeof raw.fullDescriptionEn === 'string' && raw.fullDescriptionEn.trim()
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
    category:
      raw.category && VALID_CATEGORY_IDS.has(raw.category)
        ? raw.category
        : raw.itemType === 'service-product'
        ? 'excel-sheets'
        : 'smart-education',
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
      ? raw.changelog
          .filter(
            (entry): entry is ChangelogEntry =>
              Boolean(entry) &&
              typeof entry.version === 'string' &&
              typeof entry.date === 'string'
          )
          .map((entry) => ({
            version: entry.version,
            date: entry.date,
            titleAr: typeof entry.titleAr === 'string' ? entry.titleAr : '',
            titleEn: typeof entry.titleEn === 'string' ? entry.titleEn : '',
            notesAr: Array.isArray(entry.notesAr)
              ? entry.notesAr.filter((n): n is string => typeof n === 'string')
              : [],
            notesEn: Array.isArray(entry.notesEn)
              ? entry.notesEn.filter((n): n is string => typeof n === 'string')
              : [],
          }))
      : [],
    webLaunchUrl: sanitizeExternalUrl(raw.webLaunchUrl),
    googlePlayUrl: sanitizeExternalUrl(raw.googlePlayUrl),
    apkDownloadUrl: sanitizeDownloadUrl(raw.apkDownloadUrl),
    ...(raw.releases !== undefined ? { releases: normalizeReleases(raw.releases) } : {}),
    ...(normalizePositiveInt(raw.versionCode) !== undefined
      ? { versionCode: normalizePositiveInt(raw.versionCode) }
      : {}),
    ...(normalizePositiveNumber(raw.fileSizeMb) !== undefined
      ? { fileSizeMb: normalizePositiveNumber(raw.fileSizeMb) }
      : {}),
    ...(sanitizeSha256(raw.sha256) ? { sha256: sanitizeSha256(raw.sha256) } : {}),
    ...(normalizeOptionalString(raw.minAndroid)
      ? { minAndroid: normalizeOptionalString(raw.minAndroid) }
      : {}),
    ...(normalizeChannel(raw.channel) ? { channel: normalizeChannel(raw.channel) } : {}),
    ...('digitalDownloadUrl' in raw
      ? { digitalDownloadUrl: sanitizeDownloadUrl(raw.digitalDownloadUrl) }
      : {}),
    ...(normalizeOptionalString(raw.sourceNote)
      ? { sourceNote: normalizeOptionalString(raw.sourceNote) }
      : {}),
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
    const seenIds = new Set<string>();
    const savedById = new Map<string, StoreProduct>();
    const extraItems: StoreProduct[] = [];
    for (let idx = 0; idx < parsed.length; idx++) {
      const raw = parsed[idx] as Record<string, unknown> | null;
      const item = normalizeProduct(parsed[idx], idx);
      if (!item || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      savedById.set(item.id, item);
      if (!STORE_PRODUCTS.some((product) => product.id === item.id)) {
        extraItems.push(item);
      }
      // Keep the raw record available for optional fields normalized by older builds.
      if (raw && typeof raw === 'object') {
        const defaults = STORE_PRODUCTS.find((product) => product.id === item.id);
        if (defaults) {
          const merged: StoreProduct = {
            ...defaults,
            ...item,
            // The canonical catalog owns each product's classification. Older local
            // browser data may omit itemType and normalize as "app"; do not let that
            // hide official service cards from the storefront filters.
            itemType: defaults.itemType,
            category: defaults.category,
            webLaunchUrl: item.webLaunchUrl || defaults.webLaunchUrl,
            apkDownloadUrl: item.apkDownloadUrl || defaults.apkDownloadUrl,
            previewUrl1: typeof raw.previewUrl1 === 'string' ? raw.previewUrl1 : defaults.previewUrl1,
            previewUrl2: typeof raw.previewUrl2 === 'string' ? raw.previewUrl2 : defaults.previewUrl2,
            previewImagePath: typeof raw.previewImagePath === 'string' ? item.previewImagePath : defaults.previewImagePath,
            previewImagePath2: typeof raw.previewImagePath2 === 'string' ? raw.previewImagePath2 : defaults.previewImagePath2,
          };
          savedById.set(item.id, merged);
        }
      }
    }
    const normalized = STORE_PRODUCTS.map((product) => savedById.get(product.id) ?? product);
    for (const item of extraItems) normalized.push(item);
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
  const [storageError, setStorageError] = useState<string | null>(null);

  const persist = useCallback((nextItems: StoreProduct[]): OperationResult => {
    setState({ items: nextItems, hasLocalEdits: true });
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
      setStorageError(null);
      return { ok: true, persisted: true };
    } catch {
      setStorageError('storage_write_failed');
      return { ok: true, persisted: false, error: 'storage' };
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
    (id: string, patch: Partial<StoreProduct>): OperationResult => {
      const targetIndex = state.items.findIndex((item) => item.id === id);
      if (targetIndex === -1) {
        return { ok: false, persisted: false, error: 'not-found' };
      }
      const today = new Date().toISOString().slice(0, 10);
      const next = state.items.map((item) => {
        if (item.id !== id) return item;
        const nextReleaseStatus =
          patch.releaseStatus && patch.releaseStatus in RELEASE_STATUS_META
            ? patch.releaseStatus
            : item.releaseStatus;
        const fullAr =
          patch.fullDescriptionAr ?? patch.fullDescAr ?? item.fullDescriptionAr;
        const fullEn =
          patch.fullDescriptionEn ?? patch.fullDescEn ?? item.fullDescriptionEn;
        const statusMeta = RELEASE_STATUS_META[nextReleaseStatus];
        return {
          ...item,
          ...patch,
          id: item.id,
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
              ? sanitizeDownloadUrl(patch.apkDownloadUrl)
              : item.apkDownloadUrl,
          digitalDownloadUrl:
            'digitalDownloadUrl' in patch
              ? sanitizeDownloadUrl(patch.digitalDownloadUrl)
              : item.digitalDownloadUrl,
          releases:
            'releases' in patch
              ? normalizeReleases(patch.releases)
              : item.releases,
          versionCode:
            'versionCode' in patch
              ? normalizePositiveInt(patch.versionCode)
              : item.versionCode,
          fileSizeMb:
            'fileSizeMb' in patch
              ? normalizePositiveNumber(patch.fileSizeMb)
              : item.fileSizeMb,
          sha256:
            'sha256' in patch ? sanitizeSha256(patch.sha256) : item.sha256,
          minAndroid:
            'minAndroid' in patch
              ? normalizeOptionalString(patch.minAndroid)
              : item.minAndroid,
          channel:
            'channel' in patch ? normalizeChannel(patch.channel) : item.channel,
          sourceNote:
            'sourceNote' in patch
              ? normalizeOptionalString(patch.sourceNote)
              : item.sourceNote,
          endorsement: 'A WADDAH AI Product' as const,
        };
      });
      return persist(next);
    },
    [state.items, persist]
  );

  const addItem = useCallback(
    (newItem: StoreProduct): OperationResult => {
      const nextIndex = String(state.items.length + 1).padStart(2, '0');
      const normalized = normalizeProduct(
        { ...newItem, index: newItem.index || nextIndex },
        state.items.length
      );
      if (!normalized) {
        return { ok: false, persisted: false, error: 'invalid' };
      }
      if (state.items.some((item) => item.id === normalized.id)) {
        return { ok: false, persisted: false, error: 'duplicate' };
      }
      return persist([...state.items, normalized]);
    },
    [state.items, persist]
  );

  const deleteItem = useCallback(
    (id: string): OperationResult => {
      const exists = state.items.some((item) => item.id === id);
      if (!exists) {
        return { ok: false, persisted: false, error: 'not-found' };
      }
      const next = state.items
        .filter((item) => item.id !== id)
        .map((item, idx) => ({ ...item, index: String(idx + 1).padStart(2, '0') }));
      return persist(next);
    },
    [state.items, persist]
  );

  const addChangelogEntry = useCallback(
    (id: string, entry: ChangelogEntry): OperationResult => {
      if (!state.items.some((item) => item.id === id)) {
        return { ok: false, persisted: false, error: 'not-found' };
      }
      if (!entry.version.trim() || (!entry.titleAr.trim() && !entry.titleEn.trim())) {
        return { ok: false, persisted: false, error: 'invalid' };
      }
      const next = state.items.map((item) => {
        if (item.id !== id) return item;
        const cleanEntry: ChangelogEntry = {
          ...entry,
          version: entry.version.trim(),
          date: entry.date.trim() || new Date().toISOString().slice(0, 10),
        };
        const resolved = resolveNextReleaseMeta(
          item.version,
          item.lastUpdated,
          cleanEntry.version,
          cleanEntry.date
        );
        const nextChangelog = [cleanEntry, ...item.changelog].sort((a, b) => {
          const dateCmp = b.date.localeCompare(a.date);
          if (dateCmp !== 0) return dateCmp;
          return compareVersions(b.version, a.version);
        });
        return {
          ...item,
          version: resolved.version,
          lastUpdated: resolved.lastUpdated,
          changelog: nextChangelog,
        };
      });
      return persist(next);
    },
    [state.items, persist]
  );

  const deleteChangelogEntry = useCallback(
    (id: string, entryIndex: number): OperationResult => {
      if (!state.items.some((item) => item.id === id)) {
        return { ok: false, persisted: false, error: 'not-found' };
      }
      const next = state.items.map((item) => {
        if (item.id !== id) return item;
        if (entryIndex < 0 || entryIndex >= item.changelog.length) return item;
        return {
          ...item,
          changelog: item.changelog.filter((_, idx) => idx !== entryIndex),
        };
      });
      return persist(next);
    },
    [state.items, persist]
  );

  const addReleaseEntry = useCallback(
    (id: string, release: ProductRelease): OperationResult => {
      if (!state.items.some((item) => item.id === id)) {
        return { ok: false, persisted: false, error: 'not-found' };
      }
      const normalizedArr = normalizeReleases([release]);
      if (!normalizedArr || normalizedArr.length === 0) {
        return { ok: false, persisted: false, error: 'invalid' };
      }
      const cleanRelease = normalizedArr[0];
      const next = state.items.map((item) => {
        if (item.id !== id) return item;
        const nextReleases = [cleanRelease, ...(item.releases ?? [])].sort((a, b) => {
          const dateCmp = b.date.localeCompare(a.date);
          if (dateCmp !== 0) return dateCmp;
          return compareVersions(b.version, a.version);
        });
        return { ...item, releases: nextReleases };
      });
      return persist(next);
    },
    [state.items, persist]
  );

  const deleteReleaseEntry = useCallback(
    (id: string, releaseIndex: number): OperationResult => {
      if (!state.items.some((item) => item.id === id)) {
        return { ok: false, persisted: false, error: 'not-found' };
      }
      const next = state.items.map((item) => {
        if (item.id !== id) return item;
        const current = item.releases ?? [];
        if (releaseIndex < 0 || releaseIndex >= current.length) return item;
        const filtered = current.filter((_, idx) => idx !== releaseIndex);
        return filtered.length > 0
          ? { ...item, releases: filtered }
          : { ...item, releases: undefined };
      });
      return persist(next);
    },
    [state.items, persist]
  );

  const applyImport = useCallback(
    (incoming: StoreProduct[], mode: 'merge' | 'replace'): ImportApplyResult => {
      if (!Array.isArray(incoming) || incoming.length === 0) {
        return { ok: false, persisted: false, error: 'invalid', added: 0, updated: 0, total: state.items.length };
      }
      const seen = new Set<string>();
      const cleanIncoming: StoreProduct[] = [];
      for (let i = 0; i < incoming.length; i++) {
        const norm = normalizeProduct(incoming[i], i);
        if (!norm || seen.has(norm.id)) {
          return { ok: false, persisted: false, error: 'invalid', added: 0, updated: 0, total: state.items.length };
        }
        seen.add(norm.id);
        cleanIncoming.push(norm);
      }

      if (mode === 'replace') {
        const replaced = cleanIncoming.map((item, idx) => ({
          ...item,
          index: String(idx + 1).padStart(2, '0'),
        }));
        const res = persist(replaced);
        return { ...res, added: replaced.length, updated: 0, total: replaced.length };
      }

      // Merge mode: preserve items not in file, update matching IDs, append new items
      const incomingMap = new Map(cleanIncoming.map((item) => [item.id, item]));
      const merged: StoreProduct[] = [];
      let updated = 0;
      for (const existing of state.items) {
        const match = incomingMap.get(existing.id);
        if (match) {
          merged.push(match);
          incomingMap.delete(existing.id);
          updated++;
        } else {
          merged.push(existing);
        }
      }
      let added = 0;
      for (const remaining of incomingMap.values()) {
        merged.push(remaining);
        added++;
      }
      const reindexed = merged.map((item, idx) => ({
        ...item,
        index: String(idx + 1).padStart(2, '0'),
      }));
      const res = persist(reindexed);
      return { ...res, added, updated, total: reindexed.length };
    },
    [state.items, persist]
  );

  const resetToDefaults = useCallback((): OperationResult => {
    setState({ items: STORE_PRODUCTS, hasLocalEdits: false });
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      setStorageError(null);
      return { ok: true, persisted: true };
    } catch {
      setStorageError('storage_clear_failed');
      return { ok: true, persisted: false, error: 'storage' };
    }
  }, []);

  const triggerJsonDownload = useCallback((filename: string) => {
    const payload = JSON.stringify(buildProductsExportPayload(state.items), null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    window.setTimeout(() => {
      if (anchor.parentNode) anchor.parentNode.removeChild(anchor);
    }, 300);
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 10000);
  }, [state.items]);

  const exportJson = useCallback(() => {
    triggerJsonDownload('waddah-ai-products.json');
  }, [triggerJsonDownload]);

  const exportBackupJson = useCallback(() => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerJsonDownload(`waddah-ai-backup-${dateStamp}.json`);
  }, [triggerJsonDownload]);

  const value = useMemo<ProductsContextValue>(() => {
    const apps = state.items.filter((item) => item.itemType === 'app');
    const services = state.items.filter((item) => item.itemType === 'service-product');
    return {
      items: state.items,
      apps,
      services,
      hasLocalEdits: state.hasLocalEdits,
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
    };
  }, [
    state.items,
    state.hasLocalEdits,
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
