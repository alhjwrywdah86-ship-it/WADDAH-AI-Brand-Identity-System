import {
  AlertTriangle,
  Clock,
  Download,
  ExternalLink,
  Flag,
  Smartphone,
} from 'lucide-react';
import { Language } from '../../data/brandData';
import {
  ProductRelease,
  ReleaseFileFormat,
  StoreProduct,
} from '../../data/products';
import {
  sanitizeDownloadUrl,
  sanitizeExternalUrl,
} from '../../context/ProductsContext';
import {
  compareVersions,
  isHttpsUrl,
  isPlayStoreUrl,
  isSafeRelativeAssetPath,
} from '../../utils/releaseHelpers';

export interface ReleaseActionsProps {
  product: StoreProduct;
  lang: Language;
  /** 'stack' for ProductDetailModal sidebar, 'row' for StoreDownloadsPage cards */
  layout?: 'stack' | 'row';
  /** Whether to render a disabled Web Launch card when webLaunchUrl is unavailable */
  showUnavailableWeb?: boolean;
  /** Optional extra action (e.g., Details & Log button in StoreDownloadsPage) */
  extraAction?: React.ReactNode;
  /** Optional callback fired when the user clicks the #/support report link (e.g., to close a modal) */
  onSupportClick?: () => void;
}

export interface ResolvedReleaseActions {
  validWebUrl: string | null;
  webIsInsecureHttp: boolean;
  validPlayUrl: string | null;
  hasInvalidPlayUrl: boolean;
  validApkUrl: string | null;
  apkIsInsecureHttp: boolean;
  apkIsLocalFile: boolean;
  apkSourceVersion: string | null;
  hasAabOnly: boolean;
  validDigitalUrl: string | null;
  digitalIsInsecureHttp: boolean;
  digitalIsLocalFile: boolean;
  digitalSourceVersion: string | null;
  insecureLabels: string[];
  playUnavailableReason: string;
  apkUnavailableReason: string;
  webUnavailableReason: string;
  digitalUnavailableReason: string;
}

function isAabArtifact(url: string | null, format?: ReleaseFileFormat): boolean {
  if (format === 'AAB') return true;
  if (!url) return false;
  const clean = url.split(/[?#]/)[0].toLowerCase();
  return clean.endsWith('.aab');
}

function isInsecureHttpUrl(url: string | null): boolean {
  if (!url) return false;
  if (isSafeRelativeAssetPath(url)) return false;
  return !isHttpsUrl(url);
}

function sortReleasesNewestFirst(releases: ProductRelease[] | undefined): ProductRelease[] {
  if (!Array.isArray(releases) || releases.length === 0) return [];
  return [...releases].sort((a, b) => {
    const dateCmp = b.date.localeCompare(a.date);
    if (dateCmp !== 0) return dateCmp;
    return compareVersions(b.version, a.version);
  });
}

/**
 * Pure resolver computing the verified launch/download state for a product
 * using existing validators from ProductsContext and releaseHelpers.
 * Never fabricates links or treats AAB bundles as direct user APK installers.
 */
export function resolveProductReleaseActions(
  product: StoreProduct,
  lang: Language
): ResolvedReleaseActions {
  const isAr = lang === 'ar';
  const isApp = product.itemType === 'app';
  const sortedReleases = sortReleasesNewestFirst(product.releases);

  // 1. Web Launch URL
  const validWebUrl = sanitizeExternalUrl(product.webLaunchUrl);
  const webIsInsecureHttp = isInsecureHttpUrl(validWebUrl);

  // 2. Google Play URL (official https://play.google.com/store/apps/... only)
  const rawPlayCandidate =
    (typeof product.googlePlayUrl === 'string' && product.googlePlayUrl.trim()
      ? product.googlePlayUrl
      : sortedReleases.find(
          (r) => typeof r.googlePlayUrl === 'string' && r.googlePlayUrl.trim()
        )?.googlePlayUrl) ?? null;

  const sanitizedPlayCandidate = sanitizeExternalUrl(rawPlayCandidate);
  const hasInvalidPlayUrl = Boolean(
    rawPlayCandidate && (!sanitizedPlayCandidate || !isPlayStoreUrl(sanitizedPlayCandidate))
  );
  const validPlayUrl =
    sanitizedPlayCandidate && isPlayStoreUrl(sanitizedPlayCandidate)
      ? sanitizedPlayCandidate
      : null;

  // 3. Direct APK download (apps only; AAB is excluded from direct install links)
  let validApkUrl: string | null = null;
  let apkSourceVersion: string | null = null;
  let hasAabOnly = false;

  if (isApp) {
    const topApk = sanitizeDownloadUrl(product.apkDownloadUrl);
    if (topApk) {
      if (isAabArtifact(topApk)) {
        hasAabOnly = true;
      } else {
        validApkUrl = topApk;
        apkSourceVersion = product.version;
      }
    }

    if (!validApkUrl) {
      for (const rel of sortedReleases) {
        const relUrl = sanitizeDownloadUrl(rel.downloadUrl);
        if (!relUrl) continue;
        if (isAabArtifact(relUrl, rel.fileFormat)) {
          hasAabOnly = true;
          continue;
        }
        validApkUrl = relUrl;
        apkSourceVersion = rel.version;
        break;
      }
    }
  }

  const apkIsInsecureHttp = isInsecureHttpUrl(validApkUrl);
  const apkIsLocalFile = Boolean(validApkUrl && isSafeRelativeAssetPath(validApkUrl));

  // 4. Digital product download URL (service-product primary, or distinct app companion file)
  let validDigitalUrl: string | null = null;
  let digitalSourceVersion: string | null = null;

  const topDigital = sanitizeDownloadUrl(product.digitalDownloadUrl);
  if (topDigital && topDigital !== validApkUrl && !isAabArtifact(topDigital)) {
    validDigitalUrl = topDigital;
    digitalSourceVersion = product.version;
  }

  if (!validDigitalUrl && !isApp) {
    // Legacy compatibility: earlier records may have placed digital file URL in apkDownloadUrl
    const legacyDigital = sanitizeDownloadUrl(product.apkDownloadUrl);
    if (legacyDigital && !isAabArtifact(legacyDigital)) {
      validDigitalUrl = legacyDigital;
      digitalSourceVersion = product.version;
    }
  }

  if (!validDigitalUrl && !isApp) {
    for (const rel of sortedReleases) {
      const relUrl = sanitizeDownloadUrl(rel.downloadUrl);
      if (!relUrl || isAabArtifact(relUrl, rel.fileFormat)) continue;
      validDigitalUrl = relUrl;
      digitalSourceVersion = rel.version;
      break;
    }
  }

  const digitalIsInsecureHttp = isInsecureHttpUrl(validDigitalUrl);
  const digitalIsLocalFile = Boolean(
    validDigitalUrl && isSafeRelativeAssetPath(validDigitalUrl)
  );

  // 5. Collect calm HTTP security warnings (never warn for HTTPS or relative ./ paths)
  const insecureLabels: string[] = [];
  if (webIsInsecureHttp) {
    insecureLabels.push(isAr ? 'رابط الويب' : 'Web link');
  }
  if (apkIsInsecureHttp) {
    insecureLabels.push(isAr ? 'رابط APK' : 'APK link');
  }
  if (digitalIsInsecureHttp) {
    insecureLabels.push(isAr ? 'رابط الملف الرقمي' : 'Digital file link');
  }

  // 6. Bilingual unavailability reasons
  const webUnavailableReason = isApp
    ? product.releaseStatus === 'beta'
      ? isAr
        ? 'في مرحلة الاختبار التجريبي ولم يُنشر رابط ويب عام بعد.'
        : 'Currently in beta testing; no public web URL is live yet.'
      : isAr
      ? 'لم يُعتمد رابط ويب رسمي لهذا التطبيق بعد.'
      : 'No verified official web URL is available for this app yet.'
    : isAr
    ? 'المنتج قيد التجهيز للنشر الرقمي ولا يتوفر رابط مباشر بعد.'
    : 'Being prepared for digital release; no direct link is available yet.';

  const playUnavailableReason = hasInvalidPlayUrl
    ? isAr
      ? 'الرابط المسجّل لا يتبع النطاق الرسمي https://play.google.com/store/apps/.'
      : 'Listed URL does not match the official https://play.google.com/store/apps/ domain.'
    : product.releaseStatus === 'play-store-ready' || product.releaseStatus === 'published'
    ? isAr
      ? 'يجري التحقق النهائي من رابط Google Play الرسمي قبل التفعيل.'
      : 'Final official Google Play listing URL verification is pending.'
    : product.releaseStatus === 'beta'
    ? isAr
      ? 'التطبيق في مرحلة التجربة ولم يُدرج على Google Play بعد.'
      : 'Currently in beta testing and not yet listed on Google Play.'
    : isAr
    ? 'التطبيق قيد التطوير ولم يُنشر على متجر Google Play بعد.'
    : 'In development and not yet published on Google Play.';

  const apkUnavailableReason = hasAabOnly
    ? isAr
      ? 'تتوفر حزمة AAB للنشر عبر Google Play فقط وليست ملف APK للتثبيت المباشر.'
      : 'Only an AAB bundle is listed (for Google Play Console); not a direct APK installer.'
    : isAr
    ? 'لم يُرفع ملف تثبيت APK موقّع للتنزيل المباشر بعد. (حزمة AAB مخصّصة لـ Google Play فقط).'
    : 'No signed APK installer uploaded for direct download yet. (AAB is for Google Play only.)';

  const digitalUnavailableReason = isAr
    ? 'لم يُرفق ملف تنزيل رسمي لهذا المنتج الرقمي بعد.'
    : 'No official downloadable file has been published for this item yet.';

  return {
    validWebUrl,
    webIsInsecureHttp,
    validPlayUrl,
    hasInvalidPlayUrl,
    validApkUrl,
    apkIsInsecureHttp,
    apkIsLocalFile,
    apkSourceVersion,
    hasAabOnly,
    validDigitalUrl,
    digitalIsInsecureHttp,
    digitalIsLocalFile,
    digitalSourceVersion,
    insecureLabels,
    playUnavailableReason,
    apkUnavailableReason,
    webUnavailableReason,
    digitalUnavailableReason,
  };
}

export function ReleaseActions({
  product,
  lang,
  layout = 'stack',
  showUnavailableWeb = layout === 'stack',
  extraAction,
  onSupportClick,
}: ReleaseActionsProps) {
  const isAr = lang === 'ar';
  const isApp = product.itemType === 'app';
  const resolved = resolveProductReleaseActions(product, lang);

  const reportLink = (
    <a
      href="#/support"
      onClick={onSupportClick}
      className="inline-flex items-center gap-1.5 text-[11px] text-[#A9B7C6] hover:text-[#E8B84A] transition-colors whitespace-nowrap"
    >
      <Flag className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>
        {isAr ? 'الإبلاغ عن مشكلة في التحميل' : 'Report a download issue'}
      </span>
    </a>
  );

  const insecureWarning =
    resolved.insecureLabels.length > 0 ? (
      <div
        role="note"
        className="flex items-start gap-2 border border-[#E8B84A]/35 bg-[#E8B84A]/[0.07] px-3 py-2 text-[11px] text-[#F2CD72] leading-relaxed"
      >
        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#E8B84A]" aria-hidden="true" />
        <span>
          {isAr
            ? `تنبيه أمان: ${resolved.insecureLabels.join(' و')} يستخدم رابط HTTP غير مشفر. يُفضّل استخدام HTTPS عند الإطلاق الرسمي.`
            : `Security note: ${resolved.insecureLabels.join(' & ')} uses an unencrypted HTTP URL. HTTPS is recommended for official releases.`}
        </span>
      </div>
    ) : null;

  if (layout === 'row') {
    const unavailableHints: string[] = [];
    if (isApp && !resolved.validPlayUrl) unavailableHints.push(resolved.playUnavailableReason);
    if (isApp && !resolved.validApkUrl) unavailableHints.push(resolved.apkUnavailableReason);
    if (!isApp && !resolved.validDigitalUrl) unavailableHints.push(resolved.digitalUnavailableReason);

    return (
      <div className="flex flex-col lg:items-end gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-2.5">
          {isApp &&
            (resolved.validPlayUrl ? (
              <a
                href={resolved.validPlayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/40 hover:border-[#E8B84A] transition-colors whitespace-nowrap"
              >
                <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Google Play</span>
              </a>
            ) : (
              <div
                aria-disabled="true"
                title={resolved.playUnavailableReason}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs border border-dashed border-[#123D63] bg-[#123D63]/15 text-[#A9B7C6] cursor-default select-none whitespace-nowrap"
              >
                <Smartphone className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                <span>
                  {resolved.hasInvalidPlayUrl
                    ? isAr
                      ? 'Google Play — رابط غير رسمي'
                      : 'Google Play — Unverified URL'
                    : isAr
                    ? 'Google Play — قيد التجهيز'
                    : 'Google Play — Preparing'}
                </span>
              </div>
            ))}

          {isApp &&
            (resolved.validApkUrl ? (
              <a
                href={resolved.validApkUrl}
                {...(resolved.apkIsLocalFile
                  ? { download: true }
                  : { target: '_blank', rel: 'noopener noreferrer' })}
                aria-label={
                  resolved.apkSourceVersion
                    ? isAr
                      ? `تنزيل ملف APK الإصدار ${resolved.apkSourceVersion}`
                      : `Download APK version ${resolved.apkSourceVersion}`
                    : isAr
                    ? 'تنزيل ملف APK'
                    : 'Download APK'
                }
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isAr ? 'تنزيل APK' : 'Download APK'}
                  {resolved.apkSourceVersion && resolved.apkSourceVersion !== product.version
                    ? ` (v${resolved.apkSourceVersion})`
                    : ''}
                </span>
              </a>
            ) : (
              <div
                aria-disabled="true"
                title={resolved.apkUnavailableReason}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs border border-dashed border-[#F5F7FA]/15 bg-[#080D16]/60 text-[#A9B7C6] cursor-default select-none whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                <span>
                  {resolved.hasAabOnly
                    ? isAr
                      ? 'AAB (للمتجر فقط) — APK غير متاح'
                      : 'AAB (Play Only) — No APK'
                    : isAr
                    ? 'APK — غير متاح بعد'
                    : 'APK — Not Available'}
                </span>
              </div>
            ))}

          {resolved.validDigitalUrl && (
            <a
              href={resolved.validDigitalUrl}
              {...(resolved.digitalIsLocalFile
                ? { download: true }
                : { target: '_blank', rel: 'noopener noreferrer' })}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isAr ? 'تحميل المنتج الرقمي' : 'Download Digital File'}
                {resolved.digitalSourceVersion &&
                resolved.digitalSourceVersion !== product.version
                  ? ` (v${resolved.digitalSourceVersion})`
                  : ''}
              </span>
            </a>
          )}

          {!isApp && !resolved.validDigitalUrl && (
            <div
              aria-disabled="true"
              title={resolved.digitalUnavailableReason}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs border border-dashed border-[#F5F7FA]/15 bg-[#080D16]/60 text-[#A9B7C6] cursor-default select-none whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
              <span>
                {isAr ? 'ملف التحميل — غير متاح بعد' : 'Download File — Not Available'}
              </span>
            </div>
          )}

          {resolved.validWebUrl ? (
            <a
              href={resolved.validWebUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isAr ? 'نسخة الويب' : 'Web'}</span>
            </a>
          ) : (
            showUnavailableWeb && (
              <div
                aria-disabled="true"
                title={resolved.webUnavailableReason}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs border border-dashed border-[#F5F7FA]/15 bg-[#080D16]/60 text-[#A9B7C6] cursor-default select-none whitespace-nowrap"
              >
                <Clock className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                <span>{isAr ? 'الويب — قريباً' : 'Web — Coming Soon'}</span>
              </div>
            )
          )}

          {extraAction}
        </div>

        {insecureWarning}

        <div className="flex flex-wrap items-center lg:justify-end gap-x-4 gap-y-1.5">
          {unavailableHints.length > 0 && (
            <p className="text-[11px] text-[#A9B7C6]/80 leading-relaxed max-w-md lg:text-end">
              {unavailableHints.join(' ')}
            </p>
          )}
          {reportLink}
        </div>
      </div>
    );
  }

  // 'stack' layout (ProductDetailModal)
  return (
    <div
      className="space-y-2.5"
      aria-label={isAr ? 'خيارات التشغيل والتنزيل' : 'Launch and download options'}
    >
      {/* Web Launch */}
      {resolved.validWebUrl ? (
        <a
          href={resolved.validWebUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            {isApp
              ? isAr
                ? 'تشغيل نسخة الويب'
                : 'Launch Web App'
              : isAr
              ? 'فتح صفحة المنتج / الخدمة'
              : 'Open Product / Service'}
          </span>
        </a>
      ) : (
        showUnavailableWeb && (
          <div
            aria-disabled="true"
            title={resolved.webUnavailableReason}
            className="w-full border border-dashed border-[#F5F7FA]/15 bg-[#080D16]/60 px-4 py-2.5 cursor-default select-none"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#A9B7C6]">
              <span className="inline-flex items-center gap-2 min-w-0">
                <Clock className="w-3.5 h-3.5 shrink-0 text-[#E8B84A]/70" aria-hidden="true" />
                <span>
                  {isApp
                    ? isAr
                      ? 'تشغيل عبر الويب — قريباً'
                      : 'Web Launch — Coming Soon'
                    : isAr
                    ? 'الرابط المباشر — قريباً'
                    : 'Direct Link — Coming Soon'}
                </span>
              </span>
              <span className="px-1.5 py-0.5 text-[10px] border border-[#F5F7FA]/10 bg-[#0E1522] text-[#A9B7C6] rounded-sm shrink-0">
                {isAr ? 'غير متاح' : 'Unavailable'}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#A9B7C6]/80 leading-relaxed">
              {resolved.webUnavailableReason}
            </p>
          </div>
        )
      )}

      {/* Google Play (apps only) */}
      {isApp &&
        (resolved.validPlayUrl ? (
          <a
            href={resolved.validPlayUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#123D63] text-[#F5F7FA] border border-[#E8B84A]/35 hover:border-[#E8B84A] transition-colors"
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isAr ? 'عرض على Google Play' : 'View on Google Play'}
            </span>
          </a>
        ) : (
          <div
            aria-disabled="true"
            title={resolved.playUnavailableReason}
            className="w-full border border-dashed border-[#123D63] bg-[#123D63]/15 px-4 py-2.5 cursor-default select-none"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#A9B7C6]">
              <span className="inline-flex items-center gap-2 min-w-0">
                <Smartphone className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
                <span>
                  {resolved.hasInvalidPlayUrl
                    ? isAr
                      ? 'Google Play — رابط غير رسمي'
                      : 'Google Play — Unverified URL'
                    : isAr
                    ? 'Google Play — قيد التجهيز'
                    : 'Google Play — Preparing'}
                </span>
              </span>
              <span className="px-1.5 py-0.5 text-[10px] border border-[#123D63] bg-[#080D16]/70 text-[#8EC2EA] rounded-sm shrink-0">
                {resolved.hasInvalidPlayUrl
                  ? isAr
                    ? 'مرفوض'
                    : 'Rejected'
                  : isAr
                  ? 'قيد التجهيز'
                  : 'Preparing'}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#A9B7C6]/80 leading-relaxed">
              {resolved.playUnavailableReason}
            </p>
          </div>
        ))}

      {/* Direct APK Download (apps only) */}
      {isApp &&
        (resolved.validApkUrl ? (
          <a
            href={resolved.validApkUrl}
            {...(resolved.apkIsLocalFile
              ? { download: true }
              : { target: '_blank', rel: 'noopener noreferrer' })}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors"
          >
            <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isAr ? 'تحميل ملف APK' : 'Download APK'}
              {resolved.apkSourceVersion && resolved.apkSourceVersion !== product.version
                ? ` (v${resolved.apkSourceVersion})`
                : ''}
            </span>
          </a>
        ) : (
          <div
            aria-disabled="true"
            title={resolved.apkUnavailableReason}
            className="w-full border border-dashed border-[#F5F7FA]/15 bg-[#080D16]/50 px-4 py-2.5 cursor-default select-none"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#A9B7C6]">
              <span className="inline-flex items-center gap-2 min-w-0">
                <Download className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                <span>
                  {resolved.hasAabOnly
                    ? isAr
                      ? 'حزمة AAB — للمتجر فقط'
                      : 'AAB Bundle — Play Store Only'
                    : isAr
                    ? 'ملف APK — غير متاح بعد'
                    : 'APK File — Not Yet Released'}
                </span>
              </span>
              <span className="px-1.5 py-0.5 text-[10px] border border-[#F5F7FA]/10 bg-[#0E1522] text-[#A9B7C6] rounded-sm shrink-0">
                {isAr ? 'غير متاح' : 'Unavailable'}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#A9B7C6]/80 leading-relaxed">
              {resolved.apkUnavailableReason}
            </p>
          </div>
        ))}

      {/* Digital Product Download (primary for service-product, or distinct companion file for app) */}
      {resolved.validDigitalUrl ? (
        <a
          href={resolved.validDigitalUrl}
          {...(resolved.digitalIsLocalFile
            ? { download: true }
            : { target: '_blank', rel: 'noopener noreferrer' })}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#F5F7FA]/20 text-[#F5F7FA] hover:border-[#E8B84A] transition-colors"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            {isAr ? 'تحميل المنتج الرقمي' : 'Download Digital Product'}
            {resolved.digitalSourceVersion &&
            resolved.digitalSourceVersion !== product.version
              ? ` (v${resolved.digitalSourceVersion})`
              : ''}
          </span>
        </a>
      ) : (
        !isApp && (
          <div
            aria-disabled="true"
            title={resolved.digitalUnavailableReason}
            className="w-full border border-dashed border-[#F5F7FA]/15 bg-[#080D16]/50 px-4 py-2.5 cursor-default select-none"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#A9B7C6]">
              <span className="inline-flex items-center gap-2 min-w-0">
                <Download className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                <span>
                  {isAr
                    ? 'ملف التحميل — غير مرفوع بعد'
                    : 'Download File — Not Yet Published'}
                </span>
              </span>
              <span className="px-1.5 py-0.5 text-[10px] border border-[#F5F7FA]/10 bg-[#0E1522] text-[#A9B7C6] rounded-sm shrink-0">
                {isAr ? 'غير متاح' : 'Unavailable'}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#A9B7C6]/80 leading-relaxed">
              {resolved.digitalUnavailableReason}
            </p>
          </div>
        )
      )}

      {insecureWarning}

      <div className="pt-1 flex justify-end">{reportLink}</div>
    </div>
  );
}
