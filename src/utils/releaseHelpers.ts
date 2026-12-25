import type { ReleaseChannel, ReleaseFileFormat } from '../data/products';

export interface ParsedSemVer {
  major: number;
  minor: number;
  patch: number;
  prerelease: string[];
  build: string[];
  normalized: string;
}

export interface ResolvedReleaseMeta {
  version: string;
  lastUpdated: string;
  advancedVersion: boolean;
  advancedDate: boolean;
}

const STRICT_SEMVER_RE =
  /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

const LOOSE_VERSION_RE =
  /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)(?:\.(0|[1-9]\d*))?(?:-((?:[0-9a-zA-Z-]+)(?:\.(?:[0-9a-zA-Z-]+))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

const NUMERIC_ID_RE = /^\d+$/;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const SHA256_HEX_RE = /^[a-fA-F0-9]{64}$/;
const UNSAFE_RELATIVE_CHARS_RE = /[\s<>"'`\\?#\u0000-\u001F\u007F]/;

export const VALID_RELEASE_CHANNELS: ReadonlySet<ReleaseChannel> = new Set<ReleaseChannel>([
  'stable',
  'beta',
  'alpha',
  'dev',
]);

export const VALID_RELEASE_FILE_FORMATS: ReadonlySet<ReleaseFileFormat> = new Set<ReleaseFileFormat>([
  'APK',
  'AAB',
  'XLSX',
  'PDF',
  'ZIP',
  'WEB',
  'OTHER',
]);

export const RELEASE_CHANNEL_META: Record<
  ReleaseChannel,
  { labelAr: string; labelEn: string }
> = {
  stable: {
    labelAr: 'إصدار مستقر',
    labelEn: 'Stable',
  },
  beta: {
    labelAr: 'نسخة تجريبية (Beta)',
    labelEn: 'Beta',
  },
  alpha: {
    labelAr: 'نسخة أولية (Alpha)',
    labelEn: 'Alpha',
  },
  dev: {
    labelAr: 'قيد التطوير (Dev)',
    labelEn: 'Dev',
  },
};

function buildParsed(
  match: RegExpMatchArray,
  minorPatchFallback: boolean
): ParsedSemVer {
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = match[3] !== undefined ? Number(match[3]) : minorPatchFallback ? 0 : 0;
  const prerelease = match[4] ? match[4].split('.') : [];
  const build = match[5] ? match[5].split('.') : [];
  const core = `${major}.${minor}.${patch}`;
  const pre = prerelease.length > 0 ? `-${prerelease.join('.')}` : '';
  const meta = build.length > 0 ? `+${build.join('.')}` : '';
  return {
    major,
    minor,
    patch,
    prerelease,
    build,
    normalized: `${core}${pre}${meta}`,
  };
}

/**
 * Parses a strict SemVer 2.0.0 string (optional single leading `v`/`V`).
 * Returns null for incomplete versions like "1.0" or invalid identifiers.
 */
export function parseSemVer(value: string): ParsedSemVer | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const match = trimmed.match(STRICT_SEMVER_RE);
  if (!match) return null;
  return buildParsed(match, false);
}

/**
 * Validates strict SemVer 2.0.0 format (e.g., "1.0.0", "1.2.3-beta.1", "v2.0.0+build.5").
 */
export function isValidSemVer(value: string): boolean {
  return parseSemVer(value) !== null;
}

/**
 * Internal loose parser allowing legacy `MAJOR.MINOR` strings (e.g., "1.0")
 * solely for comparison against SemVer values without rejecting existing records.
 */
function parseVersionForComparison(value: string): ParsedSemVer | null {
  const strict = parseSemVer(value);
  if (strict) return strict;
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const match = trimmed.match(LOOSE_VERSION_RE);
  if (!match) return null;
  return buildParsed(match, true);
}

/**
 * Compares two version strings following SemVer 2.0.0 precedence rules.
 * Returns:
 *   > 0 if `a` is newer than `b`
 *   < 0 if `a` is older than `b`
 *   = 0 if equal in precedence (build metadata ignored)
 */
export function compareVersions(a: string, b: string): number {
  const pa = parseVersionForComparison(a);
  const pb = parseVersionForComparison(b);

  if (!pa || !pb) {
    return a.trim().localeCompare(b.trim(), 'en', { numeric: true });
  }

  if (pa.major !== pb.major) return pa.major - pb.major;
  if (pa.minor !== pb.minor) return pa.minor - pb.minor;
  if (pa.patch !== pb.patch) return pa.patch - pb.patch;

  const aPre = pa.prerelease;
  const bPre = pb.prerelease;

  // No prerelease > has prerelease (1.0.0 > 1.0.0-beta)
  if (aPre.length === 0 && bPre.length === 0) return 0;
  if (aPre.length === 0) return 1;
  if (bPre.length === 0) return -1;

  const len = Math.min(aPre.length, bPre.length);
  for (let i = 0; i < len; i++) {
    const idA = aPre[i];
    const idB = bPre[i];
    if (idA === idB) continue;

    const aNum = NUMERIC_ID_RE.test(idA);
    const bNum = NUMERIC_ID_RE.test(idB);

    if (aNum && bNum) return Number(idA) - Number(idB);
    // Numeric identifiers have lower precedence than non-numeric identifiers
    if (aNum) return -1;
    if (bNum) return 1;

    return idA < idB ? -1 : 1;
  }

  return aPre.length - bPre.length;
}

/**
 * Validates a real calendar date formatted as YYYY-MM-DD.
 */
export function isValidIsoDate(value: string): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  const match = trimmed.match(ISO_DATE_RE);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Determines whether adding a changelog entry should advance a product's
 * current `version` and `lastUpdated` metadata. Historical/older entries
 * never overwrite a newer version or move `lastUpdated` backward.
 */
export function resolveNextReleaseMeta(
  currentVersion: string,
  currentLastUpdated: string,
  entryVersion: string,
  entryDate: string
): ResolvedReleaseMeta {
  const curVer = currentVersion.trim();
  const nextVer = entryVersion.trim();
  const curDate = isValidIsoDate(currentLastUpdated) ? currentLastUpdated.trim() : '';
  const nextDate = isValidIsoDate(entryDate) ? entryDate.trim() : '';

  const curParsed = parseVersionForComparison(curVer);
  const nextParsed = parseVersionForComparison(nextVer);

  if (curParsed && nextParsed) {
    const cmp = compareVersions(nextVer, curVer);
    if (cmp > 0) {
      const advancedDate = Boolean(nextDate && (!curDate || nextDate >= curDate));
      return {
        version: nextVer,
        lastUpdated: advancedDate ? nextDate : currentLastUpdated,
        advancedVersion: true,
        advancedDate,
      };
    }
    if (cmp === 0) {
      const advancedDate = Boolean(nextDate && (!curDate || nextDate > curDate));
      return {
        version: currentVersion,
        lastUpdated: advancedDate ? nextDate : currentLastUpdated,
        advancedVersion: false,
        advancedDate,
      };
    }
    // Entry version is older than current version: preserve both current fields
    return {
      version: currentVersion,
      lastUpdated: currentLastUpdated,
      advancedVersion: false,
      advancedDate: false,
    };
  }

  // Fallback when either version string is non-standard: advance only if date is strictly newer
  const isNewerDate = Boolean(nextDate && (!curDate || nextDate > curDate));
  if (isNewerDate) {
    return {
      version: nextVer || currentVersion,
      lastUpdated: nextDate,
      advancedVersion: Boolean(nextVer && nextVer !== curVer),
      advancedDate: true,
    };
  }

  return {
    version: currentVersion,
    lastUpdated: currentLastUpdated,
    advancedVersion: false,
    advancedDate: false,
  };
}

/**
 * Returns true only for valid absolute HTTPS URLs.
 */
export function isHttpsUrl(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Returns true only when `value` is a valid HTTPS URL pointing to the
 * official Google Play apps domain (`play.google.com/store/apps/...`).
 */
export function isPlayStoreUrl(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.hostname.toLowerCase() !== 'play.google.com') return false;
    return parsed.pathname.toLowerCase().startsWith('/store/apps/');
  } catch {
    return false;
  }
}

/**
 * Validates a safe local relative path beginning with `./` (for files served
 * from `public/` under GitHub Pages relative base paths). Rejects traversal
 * segments (`..`), percent-encoded traversal, double slashes, backslashes,
 * whitespace, and control/HTML characters.
 */
export function isSafeRelativeAssetPath(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed.startsWith('./') || trimmed.length <= 2) return false;
  if (trimmed.startsWith('.//')) return false;
  if (UNSAFE_RELATIVE_CHARS_RE.test(trimmed)) return false;

  const checkSegments = (pathStr: string): boolean => {
    const normalized = pathStr.slice(2);
    if (!normalized) return false;
    const segments = normalized.split('/');
    for (const seg of segments) {
      if (!seg || seg === '.' || seg === '..') return false;
      if (seg.includes('\\')) return false;
    }
    return true;
  };

  if (!checkSegments(trimmed)) return false;

  try {
    const decoded = decodeURIComponent(trimmed);
    if (decoded.startsWith('.//') || UNSAFE_RELATIVE_CHARS_RE.test(decoded)) {
      return false;
    }
    if (!checkSegments(decoded)) return false;
  } catch {
    return false;
  }

  return true;
}

/**
 * Validates a 64-character hexadecimal SHA-256 checksum.
 */
export function isValidSha256(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  return SHA256_HEX_RE.test(value.trim());
}

/**
 * Normalizes a valid SHA-256 checksum to lowercase, or returns undefined.
 */
export function sanitizeSha256(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return SHA256_HEX_RE.test(trimmed) ? trimmed.toLowerCase() : undefined;
}

/**
 * Formats a file size expressed in megabytes (MB) for bilingual display.
 * Returns null if the value is absent, non-finite, or <= 0 (never fabricates).
 */
export function formatFileSize(
  sizeMb: number | null | undefined,
  lang: 'ar' | 'en'
): string | null {
  if (typeof sizeMb !== 'number' || !Number.isFinite(sizeMb) || sizeMb <= 0) {
    return null;
  }

  const isAr = lang === 'ar';

  if (sizeMb < 1) {
    const kb = Math.max(1, Math.round(sizeMb * 1024));
    return isAr ? `${kb} ك.ب` : `${kb} KB`;
  }

  if (sizeMb >= 1024) {
    const gb = sizeMb / 1024;
    const formatted = Number.isInteger(gb) ? String(gb) : gb.toFixed(2).replace(/\.?0+$/, '');
    return isAr ? `${formatted} ج.ب` : `${formatted} GB`;
  }

  const formatted = Number.isInteger(sizeMb)
    ? String(sizeMb)
    : sizeMb.toFixed(1).replace(/\.0$/, '');
  return isAr ? `${formatted} م.ب` : `${formatted} MB`;
}

/**
 * Returns the localized label for a release channel, or null if unspecified.
 */
export function formatReleaseChannel(
  channel: ReleaseChannel | undefined | null,
  lang: 'ar' | 'en'
): string | null {
  if (!channel || !VALID_RELEASE_CHANNELS.has(channel)) return null;
  const meta = RELEASE_CHANNEL_META[channel];
  return lang === 'ar' ? meta.labelAr : meta.labelEn;
}
