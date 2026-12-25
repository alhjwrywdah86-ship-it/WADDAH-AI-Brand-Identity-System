import { useEffect, useMemo, useRef, useState } from 'react';
import { Archive, Check, Download, ImageDown, SlidersHorizontal } from 'lucide-react';
import { INITIAL_PRODUCTS, Language } from '../data/brandData';
import {
  OFFICIAL_MARKETING_SVGS,
  OfficialKitAsset,
  ORIGINAL_CORE_SVGS_MANIFEST,
  READY_PNG_ASSETS,
} from '../data/officialKitData';
import {
  DownloadOutcome,
  downloadBrandKitZip,
  downloadDirectFile,
  downloadSvgAsPng,
  downloadSvgFile,
  downloadSvgString,
  downloadSvgStringAsPng,
} from '../utils/exportAssets';

type KitFilter = 'all' | 'profile' | 'cover' | 'brand-card' | 'founder-card' | 'templates' | 'png-ready';
type TemplateKind = 'showcase' | 'launch';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildCustomTemplateSvg(params: {
  kind: TemplateKind;
  lang: Language;
  name: string;
  description: string;
  cta: string;
  accentHex: string;
  initials: string;
}): string {
  const safeName = escapeXml(params.name.trim() || (params.lang === 'ar' ? 'اسم المنتج' : 'Product Name'));
  const safeDesc = escapeXml(
    params.description.trim() ||
      (params.lang === 'ar'
        ? 'حل ذكي مصمم بوضوح لخدمة المستخدمين يومياً.'
        : 'An intelligent digital product engineered for clarity.')
  );
  const safeCta = escapeXml(params.cta.trim() || (params.lang === 'ar' ? 'جرّبه الآن' : 'Try It Now'));
  const safeInitials = escapeXml(params.initials.trim().slice(0, 3) || 'AI');
  const accent = /^#[0-9A-Fa-f]{6}$/.test(params.accentHex) ? params.accentHex : '#E8B84A';

  if (params.kind === 'showcase') {
    const isAr = params.lang === 'ar';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" width="1080" height="1350" fill="none">
  <rect width="1080" height="1350" fill="#080D16"/>
  <rect x="48" y="48" width="984" height="1254" stroke="#F5F7FA" stroke-opacity="0.14" stroke-width="1.5"/>
  <rect x="${isAr ? '844' : '108'}" y="128" width="128" height="128" rx="22" fill="${accent}"/>
  <text x="${isAr ? '908' : '172'}" y="206" text-anchor="middle" fill="#FFFFFF" font-family="'IBM Plex Sans Arabic', 'Plus Jakarta Sans', Arial, sans-serif" font-size="38" font-weight="700">${safeInitials}</text>
  <text x="${isAr ? '804' : '276'}" y="170" text-anchor="${isAr ? 'end' : 'start'}" fill="#E8B84A" font-family="'IBM Plex Mono', monospace" font-size="18">PRODUCT SHOWCASE · 4:5</text>
  <text x="${isAr ? '804' : '276'}" y="222" text-anchor="${isAr ? 'start' : 'start'}" ${isAr ? 'direction="rtl" unicode-bidi="plaintext"' : ''} fill="#F5F7FA" font-family="'IBM Plex Sans Arabic', 'Plus Jakarta Sans', Arial, sans-serif" font-size="46" font-weight="700">${safeName}</text>
  <text x="${isAr ? '972' : '108'}" y="302" text-anchor="${isAr ? 'start' : 'start'}" ${isAr ? 'direction="rtl" unicode-bidi="plaintext"' : ''} fill="#A9B7C6" font-family="'IBM Plex Sans Arabic', 'Plus Jakarta Sans', Arial, sans-serif" font-size="24" font-weight="400">${safeDesc}</text>
  <rect x="108" y="356" width="864" height="724" fill="#0D1626" stroke="${accent}" stroke-opacity="0.6" stroke-width="2"/>
  <rect x="148" y="396" width="784" height="644" fill="#080D16" stroke="#F5F7FA" stroke-opacity="0.14" stroke-dasharray="10 8" stroke-width="1.5"/>
  <text x="540" y="704" text-anchor="middle" ${isAr ? 'direction="rtl" unicode-bidi="plaintext"' : ''} fill="#F5F7FA" font-family="'IBM Plex Sans Arabic', 'Plus Jakarta Sans', Arial, sans-serif" font-size="32" font-weight="600">${isAr ? 'مساحة معاينة لقطات التطبيق' : 'App Screenshot Preview Area'}</text>
  <text x="540" y="750" text-anchor="middle" fill="#A9B7C6" font-family="'IBM Plex Mono', monospace" font-size="18">784 × 644 px</text>
  <line x1="108" y1="1152" x2="972" y2="1152" stroke="#E8B84A" stroke-opacity="0.45" stroke-width="1.5"/>
  <g transform="translate(108, 1184) scale(0.95)">
    <polygon points="2.8,14 11.2,14 23.7,50 15.3,50" fill="#E8B84A"/>
    <polygon points="15.3,50 23.7,50 32,27.4 32,16 27.8,16" fill="#F5F7FA"/>
    <polygon points="48.7,50 40.3,50 32,27.4 32,16 36.2,16" fill="#C9D4E0"/>
    <polygon points="61.2,14 52.8,14 40.3,50 48.7,50" fill="#E8B84A"/>
  </g>
  <text x="184" y="1224" fill="#F5F7FA" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="28" font-weight="600" letter-spacing="0.06em">A WADDAH <tspan fill="#E8B84A">AI</tspan> Product</text>${isAr ? `\n  <text x="972" y="1224" text-anchor="start" direction="rtl" unicode-bidi="plaintext" fill="#A9B7C6" font-family="'IBM Plex Sans Arabic', Arial, sans-serif" font-size="20">أحد منتجات WADDAH AI</text>` : ''}
</svg>`;
  }

  const isAr = params.lang === 'ar';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080" fill="none">
  <rect width="1080" height="1080" fill="#080D16"/>
  <polygon points="0,780 1080,580 1080,1080 0,1080" fill="#0C1728"/>
  <polygon points="0,870 1080,690 1080,1080 0,1080" fill="#123D63" fill-opacity="0.38"/>
  <line x1="0" y1="780" x2="1080" y2="580" stroke="#E8B84A" stroke-opacity="0.55" stroke-width="2"/>
  <rect x="44" y="44" width="992" height="992" stroke="#F5F7FA" stroke-opacity="0.12" stroke-width="1"/>
  <text x="${isAr ? '976' : '104'}" y="132" text-anchor="start" ${isAr ? 'direction="rtl" unicode-bidi="plaintext"' : ''} fill="#E8B84A" font-family="'IBM Plex Sans Arabic', 'Plus Jakarta Sans', Arial, sans-serif" font-size="24" font-weight="600">${isAr ? 'إطلاق منتج جديد' : 'NEW PRODUCT LAUNCH'}</text>
  <g transform="translate(${isAr ? '104' : '914'}, 92) scale(0.85)">
    <polygon points="2.8,14 11.2,14 23.7,50 15.3,50" fill="#E8B84A"/>
    <polygon points="15.3,50 23.7,50 32,27.4 32,16 27.8,16" fill="#F5F7FA"/>
    <polygon points="48.7,50 40.3,50 32,27.4 32,16 36.2,16" fill="#C9D4E0"/>
    <polygon points="61.2,14 52.8,14 40.3,50 48.7,50" fill="#E8B84A"/>
  </g>
  <text x="${isAr ? '976' : '104'}" y="232" text-anchor="start" ${isAr ? 'direction="rtl" unicode-bidi="plaintext"' : ''} fill="#F5F7FA" font-family="'IBM Plex Sans Arabic', 'Plus Jakarta Sans', Arial, sans-serif" font-size="60" font-weight="700">${safeName}</text>
  <text x="${isAr ? '976' : '104'}" y="294" text-anchor="start" ${isAr ? 'direction="rtl" unicode-bidi="plaintext"' : ''} fill="#A9B7C6" font-family="'IBM Plex Sans Arabic', 'Plus Jakarta Sans', Arial, sans-serif" font-size="24" font-weight="400">${safeDesc}</text>
  <rect x="104" y="352" width="872" height="440" fill="#0B1322" stroke="${accent}" stroke-opacity="0.7" stroke-width="2"/>
  <rect x="140" y="388" width="800" height="368" fill="#080D16" stroke="#F5F7FA" stroke-opacity="0.14" stroke-dasharray="10 8" stroke-width="1.5"/>
  <rect x="484" y="476" width="112" height="112" rx="20" fill="${accent}"/>
  <text x="540" y="544" text-anchor="middle" fill="#FFFFFF" font-family="'IBM Plex Sans Arabic', 'Plus Jakarta Sans', Arial, sans-serif" font-size="34" font-weight="700">${safeInitials}</text>
  <text x="540" y="646" text-anchor="middle" ${isAr ? 'direction="rtl" unicode-bidi="plaintext"' : ''} fill="#A9B7C6" font-family="'IBM Plex Sans Arabic', 'Plus Jakarta Sans', Arial, sans-serif" font-size="22">${isAr ? 'أضف لقطة شاشة التطبيق هنا (800 × 368 px)' : 'Insert Application Screenshot Here (800 × 368 px)'}</text>
  <rect x="${isAr ? '656' : '104'}" y="838" width="320" height="72" fill="#E8B84A"/>
  <text x="${isAr ? '816' : '264'}" y="883" text-anchor="middle" ${isAr ? 'direction="rtl" unicode-bidi="plaintext"' : ''} fill="#080D16" font-family="'IBM Plex Sans Arabic', 'Plus Jakarta Sans', Arial, sans-serif" font-size="26" font-weight="700">${safeCta}</text>
  <text x="${isAr ? '104' : '976'}" y="882" text-anchor="${isAr ? 'start' : 'end'}" fill="#F5F7FA" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="24" font-weight="600" letter-spacing="0.05em">A WADDAH <tspan fill="#E8B84A">AI</tspan> Product</text>
  <text x="${isAr ? '104' : '976'}" y="968" text-anchor="end" ${isAr ? 'direction="rtl" unicode-bidi="plaintext"' : ''} fill="#A9B7C6" font-family="'IBM Plex Sans Arabic', 'Plus Jakarta Sans', Arial, sans-serif" font-size="20">${isAr ? 'نصنع حلولاً ذكية تصنع الفرق.' : 'Building Intelligent Solutions That Make a Difference.'}</text>
</svg>`;
}

export function OfficialBrandAssetsKit({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [filter, setFilter] = useState<KitFilter>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [doneId, setDoneId] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<
    | { kind: 'download'; filename: string }
    | { kind: 'png'; filename: string }
    | { kind: 'zip' }
    | { kind: 'custom-png' }
    | null
  >(null);
  const [zipState, setZipState] = useState<
    | { kind: 'preparing' }
    | { kind: 'progress'; loaded: number; count: number }
    | { kind: 'done'; total: number }
    | null
  >(null);
  const [zipBusy, setZipBusy] = useState(false);
  const [readyDownload, setReadyDownload] = useState<(DownloadOutcome & { kind: 'svg' | 'png' | 'zip' }) | null>(null);
  const doneTimerRef = useRef<number | null>(null);
  const zipTimerRef = useRef<number | null>(null);
  const activeUrlRef = useRef<string | null>(null);

  const replaceReadyDownload = (next: (DownloadOutcome & { kind: 'svg' | 'png' | 'zip' }) | null) => {
    if (activeUrlRef.current && activeUrlRef.current !== next?.url) {
      try {
        URL.revokeObjectURL(activeUrlRef.current);
      } catch {
        // Ignore revoke errors
      }
    }
    activeUrlRef.current = next?.url ?? null;
    setReadyDownload(next);
  };

  useEffect(() => {
    return () => {
      if (doneTimerRef.current !== null) window.clearTimeout(doneTimerRef.current);
      if (zipTimerRef.current !== null) window.clearTimeout(zipTimerRef.current);
      if (activeUrlRef.current) {
        try {
          URL.revokeObjectURL(activeUrlRef.current);
        } catch {
          // Ignore revoke errors
        }
      }
    };
  }, []);

  const flashDone = (id: string) => {
    if (doneTimerRef.current !== null) window.clearTimeout(doneTimerRef.current);
    setDoneId(id);
    doneTimerRef.current = window.setTimeout(() => {
      setDoneId(null);
      doneTimerRef.current = null;
    }, 1600);
  };

  const errorMsg = errorState
    ? errorState.kind === 'download'
      ? isAr
        ? `تعذر تحميل ${errorState.filename}.`
        : `Could not download ${errorState.filename}.`
      : errorState.kind === 'png'
      ? isAr
        ? `تعذر تحويل ${errorState.filename} إلى PNG.`
        : `Could not export ${errorState.filename} as PNG.`
      : errorState.kind === 'zip'
      ? isAr
        ? 'حدث خطأ أثناء تجميع حزمة ZIP.'
        : 'Failed to package complete ZIP kit.'
      : isAr
      ? 'تعذر تصدير القالب المخصص إلى PNG.'
      : 'Failed to export custom template as PNG.'
    : null;

  const zipStatus = zipState
    ? zipState.kind === 'preparing'
      ? isAr
        ? 'جاري تجهيز الحزمة...'
        : 'Preparing package...'
      : zipState.kind === 'progress'
      ? isAr
        ? `تم تجميع ${zipState.loaded} من ${zipState.count} ملف...`
        : `Packing ${zipState.loaded} of ${zipState.count} files...`
      : isAr
      ? `بدأ تنزيل الحزمة الكاملة (${zipState.total} ملفاً · ZIP)`
      : `Download started (${zipState.total} files · ZIP)`
    : null;

  // Reusable Template Customizer state
  const [templateKind, setTemplateKind] = useState<TemplateKind>('showcase');
  const [templateLang, setTemplateLang] = useState<Language>(lang);
  const [selectedProductId, setSelectedProductId] = useState<string>(INITIAL_PRODUCTS[0].id);
  const [customName, setCustomName] = useState<string>(
    lang === 'ar' ? INITIAL_PRODUCTS[0].nameAr : INITIAL_PRODUCTS[0].nameEn
  );
  const [customDesc, setCustomDesc] = useState<string>(
    lang === 'ar' ? INITIAL_PRODUCTS[0].personalityAr : INITIAL_PRODUCTS[0].personality
  );
  const [customCta, setCustomCta] = useState<string>(
    lang === 'ar' ? 'جرّبه الآن' : 'Try It Now'
  );
  const [customAccent, setCustomAccent] = useState<string>(INITIAL_PRODUCTS[0].accentHex);
  const [customInitials, setCustomInitials] = useState<string>(INITIAL_PRODUCTS[0].monogramLetters);

  const selectedProductIdRef = useRef(selectedProductId);
  selectedProductIdRef.current = selectedProductId;

  useEffect(() => {
    setTemplateLang(lang);
    setCustomCta(lang === 'ar' ? 'جرّبه الآن' : 'Try It Now');
    const product = INITIAL_PRODUCTS.find((p) => p.id === selectedProductIdRef.current);
    if (product) {
      setCustomName(
        product.id === 'al-muallim-ai'
          ? lang === 'ar'
            ? 'AL-MUALLIM AI – المدرس الذكي'
            : 'AL-MUALLIM AI'
          : lang === 'ar'
          ? product.nameAr
          : product.nameEn
      );
      setCustomDesc(lang === 'ar' ? product.personalityAr : product.personality);
    }
  }, [lang]);

  const allKitAssets = useMemo<OfficialKitAsset[]>(
    () => [...OFFICIAL_MARKETING_SVGS, ...READY_PNG_ASSETS],
    []
  );

  const visibleAssets = useMemo(() => {
    if (filter === 'all') return allKitAssets;
    return allKitAssets.filter((item) => item.group === filter);
  }, [allKitAssets, filter]);

  const customSvg = useMemo(
    () =>
      buildCustomTemplateSvg({
        kind: templateKind,
        lang: templateLang,
        name: customName,
        description: customDesc,
        cta: customCta,
        accentHex: customAccent,
        initials: customInitials,
      }),
    [templateKind, templateLang, customName, customDesc, customCta, customAccent, customInitials]
  );

  const customPreviewUrl = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(customSvg)}`,
    [customSvg]
  );

  const handleLoadProductPreset = (productId: string) => {
    const product = INITIAL_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    setSelectedProductId(productId);
    setCustomName(
      product.id === 'al-muallim-ai'
        ? templateLang === 'ar'
          ? 'AL-MUALLIM AI – المدرس الذكي'
          : 'AL-MUALLIM AI'
        : templateLang === 'ar'
        ? product.nameAr
        : product.nameEn
    );
    setCustomDesc(templateLang === 'ar' ? product.personalityAr : product.personality);
    setCustomAccent(product.accentHex);
    setCustomInitials(product.monogramLetters);
  };

  const handleTemplateLangSwitch = (next: Language) => {
    setTemplateLang(next);
    setCustomCta(next === 'ar' ? 'جرّبه الآن' : 'Try It Now');
    const product = INITIAL_PRODUCTS.find((p) => p.id === selectedProductId);
    if (product) {
      setCustomName(
        product.id === 'al-muallim-ai'
          ? next === 'ar'
            ? 'AL-MUALLIM AI – المدرس الذكي'
            : 'AL-MUALLIM AI'
          : next === 'ar'
          ? product.nameAr
          : product.nameEn
      );
      setCustomDesc(next === 'ar' ? product.personalityAr : product.personality);
    }
  };

  const handleAssetPrimaryDownload = async (asset: OfficialKitAsset) => {
    setErrorState(null);
    setBusyId(`${asset.id}-main`);
    try {
      const outcome =
        asset.format === 'PNG'
          ? await downloadDirectFile(asset.path, asset.filename, 'png', true)
          : await downloadSvgFile(asset.path, asset.filename, true);
      replaceReadyDownload({ ...outcome, kind: asset.format === 'PNG' ? 'png' : 'svg' });
      flashDone(`${asset.id}-main`);
    } catch {
      replaceReadyDownload(null);
      setErrorState({ kind: 'download', filename: asset.filename });
    } finally {
      setBusyId(null);
    }
  };

  const handleSvgToPngExport = async (asset: OfficialKitAsset) => {
    setErrorState(null);
    setBusyId(`${asset.id}-png`);
    try {
      const outcome = await downloadSvgAsPng(
        asset.path,
        asset.filename,
        asset.width,
        asset.height,
        asset.pngScale,
        asset.transparentBg,
        '#080D16',
        true
      );
      replaceReadyDownload({ ...outcome, kind: 'png' });
      flashDone(`${asset.id}-png`);
    } catch {
      replaceReadyDownload(null);
      setErrorState({ kind: 'png', filename: asset.filename });
    } finally {
      setBusyId(null);
    }
  };

  const handleDownloadFullZip = async () => {
    setErrorState(null);
    setZipBusy(true);
    if (zipTimerRef.current !== null) {
      window.clearTimeout(zipTimerRef.current);
      zipTimerRef.current = null;
    }
    setZipState({ kind: 'preparing' });
    try {
      const entries = [
        ...ORIGINAL_CORE_SVGS_MANIFEST,
        ...OFFICIAL_MARKETING_SVGS.map((item) => ({
          path: item.path,
          zipPath: `marketing-svg/${item.filename}`,
        })),
        ...READY_PNG_ASSETS.map((item) => ({
          path: item.path,
          zipPath: `png/${item.filename}`,
        })),
      ];

      const outcome = await downloadBrandKitZip(
        entries,
        'WADDAH-AI-Official-Brand-Kit.zip',
        (loaded, count) => {
          setZipState({ kind: 'progress', loaded, count });
        },
        true
      );
      replaceReadyDownload({ ...outcome, kind: 'zip' });
      setZipState({ kind: 'done', total: outcome.total });
      zipTimerRef.current = window.setTimeout(() => {
        setZipState(null);
        zipTimerRef.current = null;
      }, 6000);
    } catch {
      replaceReadyDownload(null);
      setZipState(null);
      setErrorState({ kind: 'zip' });
    } finally {
      setZipBusy(false);
    }
  };

  const handleDownloadCustomSvg = () => {
    setErrorState(null);
    const file = `waddah-ai-${templateKind}-${templateLang}-custom.svg`;
    const outcome = downloadSvgString(customSvg, file, true);
    replaceReadyDownload({ ...outcome, kind: 'svg' });
    flashDone('custom-svg');
  };

  const handleDownloadCustomPng = async () => {
    setErrorState(null);
    setBusyId('custom-png');
    try {
      const height = templateKind === 'showcase' ? 1350 : 1080;
      const file = `waddah-ai-${templateKind}-${templateLang}-custom.svg`;
      const outcome = await downloadSvgStringAsPng(
        customSvg,
        file,
        1080,
        height,
        1,
        false,
        '#080D16',
        true
      );
      replaceReadyDownload({ ...outcome, kind: 'png' });
      flashDone('custom-png');
    } catch {
      replaceReadyDownload(null);
      setErrorState({ kind: 'custom-png' });
    } finally {
      setBusyId(null);
    }
  };

  const tabs: Array<{ id: KitFilter; ar: string; en: string }> = [
    { id: 'all', ar: `الكل (${allKitAssets.length})`, en: `All (${allKitAssets.length})` },
    { id: 'profile', ar: 'صورة الحساب', en: 'Profile' },
    { id: 'cover', ar: 'الأغلفة الرسمية', en: 'Covers' },
    { id: 'brand-card', ar: 'بطاقة العلامة', en: 'Brand Card' },
    { id: 'founder-card', ar: 'بطاقة المؤسس', en: 'Founder Card' },
    { id: 'templates', ar: 'قوالب المنتجات', en: 'Templates' },
    { id: 'png-ready', ar: 'PNG جاهزة (10)', en: 'Ready PNG (10)' },
  ];

  return (
    <section
      id="official-assets"
      className="py-16 sm:py-20 lg:py-28 border-t border-[#F5F7FA]/10 bg-[#0A101B]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header + Complete ZIP Kit Download */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className={`text-xs font-medium text-[#E8B84A] ${isAr ? '' : 'tracking-[0.2em] uppercase'}`}>
              {isAr ? 'المرحلة 02 · حزمة الأصول التجارية الرسمية' : 'Phase 02 · Official Commercial Asset Kit'}
            </p>
            <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F5F7FA] text-balance leading-snug">
              {isAr ? 'الأصول البصرية الرسمية' : 'Official Brand Assets'}
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A9B7C6]">
              {isAr
                ? 'حزمة فعلية ومستقلة مبنية على الشعار الهندسي الأصلي لـ WADDAH AI دون أي إعادة رسم: 10 ملفات SVG تسويقية وقوالب قابلة للتعديل في /public/brand-assets/marketing/ و10 ملفات PNG عالية الدقة في /public/brand-assets/png/، بالإضافة إلى الأصول الـ 13 الأصلية.'
                : 'Production-ready standalone assets built strictly from the original WADDAH AI monogram: 10 marketing SVGs & reusable templates in /public/brand-assets/marketing/ and 10 anti-aliased RGBA PNG files in /public/brand-assets/png/, alongside the 13 original core SVGs.'}
            </p>
          </div>

          <div className="w-full sm:w-auto flex flex-col items-stretch sm:items-start lg:items-end gap-2 shrink-0">
            <button
              type="button"
              disabled={zipBusy}
              onClick={handleDownloadFullZip}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-5 py-3 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors text-center cursor-pointer disabled:opacity-60"
            >
              <Archive className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {zipBusy
                  ? isAr
                    ? 'جاري إنشاء حزمة ZIP...'
                    : 'Building ZIP Package...'
                  : isAr
                  ? 'تنزيل حزمة الهوية الكاملة (ZIP · 33 ملفاً)'
                  : 'Download Complete Brand Kit (ZIP · 33 files)'}
              </span>
            </button>
            {zipStatus && (
              <p role="status" className="text-xs text-[#E8B84A]">
                {zipStatus}
              </p>
            )}
            {readyDownload?.kind === 'zip' && (
              <a
                href={readyDownload.url}
                download={readyDownload.filename}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#F5F7FA] underline underline-offset-4 hover:text-[#E8B84A]"
              >
                <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'حفظ مباشر لملف ZIP على الهاتف' : 'Direct Save ZIP File'}</span>
              </a>
            )}
            {errorState?.kind === 'zip' && errorMsg && (
              <p role="alert" className="text-xs text-[#E57373]">
                {errorMsg}
              </p>
            )}
          </div>
        </div>

        {/* Summary Counters */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 border border-[#F5F7FA]/10 bg-[#080D16]">
          {[
            {
              count: '13',
              ar: 'أصول الشعار الأساسية (SVG)',
              en: 'Original Core Logo SVGs',
              path: '/public/brand-assets/',
            },
            {
              count: '10',
              ar: 'أصول تسويقية وقوالب (SVG)',
              en: 'Marketing Cards & Templates (SVG)',
              path: '/public/brand-assets/marketing/',
            },
            {
              count: '10',
              ar: 'صور وأيقونات جاهزة (PNG)',
              en: 'Pre-Rendered Ready PNG Files',
              path: '/public/brand-assets/png/',
            },
          ].map((stat, idx) => (
            <div
              key={stat.path}
              className={`p-5 ${
                idx > 0 ? 'border-t sm:border-t-0 sm:border-s border-[#F5F7FA]/10' : ''
              }`}
            >
              <p dir="ltr" className={`font-mono text-2xl font-semibold text-[#F5F7FA] tabular-nums ${isAr ? 'text-right' : 'text-left'}`}>
                {stat.count}
              </p>
              <p className="mt-1 text-sm font-medium text-[#F5F7FA]">
                {isAr ? stat.ar : stat.en}
              </p>
              <p dir="ltr" className={`mt-1 text-xs font-mono text-[#A9B7C6] truncate ${isAr ? 'text-right' : 'text-left'}`}>
                {stat.path}
              </p>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="mt-8 flex flex-wrap items-center gap-1 p-1 bg-[#0E1522] border border-[#F5F7FA]/10 w-fit max-w-full">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 sm:px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#E8B84A] text-[#080D16]'
                  : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
              }`}
            >
              {isAr ? tab.ar : tab.en}
            </button>
          ))}
        </div>

        {errorMsg && errorState?.kind !== 'zip' && (
          <p
            role="alert"
            className="mt-4 text-xs text-[#E57373] border border-[#E57373]/30 bg-[#E57373]/10 px-4 py-2.5"
          >
            {errorMsg}
          </p>
        )}

        {readyDownload && readyDownload.kind !== 'zip' && (
          <div
            role="status"
            className="mt-4 border border-[#E8B84A]/40 bg-[#0E1522] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
          >
            <p className="text-[#F5F7FA] leading-relaxed">
              {isAr ? (
                <>
                  بدأ تنزيل الملف <span dir="ltr" className="font-mono text-[#E8B84A]">{readyDownload.filename}</span> — إن لم يظهر تلقائياً في التنزيلات على الهاتف، اضغط رابط الحفظ المباشر.
                </>
              ) : (
                <>
                  Download started for <span dir="ltr" className="font-mono text-[#E8B84A]">{readyDownload.filename}</span> — if it did not appear automatically on mobile, tap the direct save link.
                </>
              )}
            </p>
            <a
              href={readyDownload.url}
              download={readyDownload.filename}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#E8B84A] text-[#080D16] font-semibold whitespace-nowrap hover:bg-[#F0C764] transition-colors"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isAr ? 'حفظ مباشر' : 'Direct Save'}</span>
            </a>
          </div>
        )}

        {/* Official Assets Grid */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleAssets.map((asset) => {
            const mainDone = doneId === `${asset.id}-main`;
            const pngDone = doneId === `${asset.id}-png`;
            return (
              <article
                key={asset.id}
                className="border border-[#F5F7FA]/10 bg-[#0E1522] flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`h-56 border-b border-[#F5F7FA]/10 flex items-center justify-center p-5 overflow-hidden ${
                      asset.previewBg === 'light'
                        ? 'preview-checker-light'
                        : 'preview-checker-dark'
                    }`}
                  >
                    <img
                      src={asset.path}
                      alt={isAr ? asset.titleAr : asset.titleEn}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>

                  <div className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A9B7C6]">
                      <span dir="ltr" className="font-mono tabular-nums">
                        {asset.dimensions} px · {asset.format}
                      </span>
                      {asset.languageTag && (
                        <span>
                          {asset.languageTag === 'ar'
                            ? isAr
                              ? 'عربي'
                              : 'Arabic'
                            : asset.languageTag === 'en'
                            ? isAr
                              ? 'إنجليزي'
                              : 'English'
                            : isAr
                            ? 'ثنائي اللغة'
                            : 'Bilingual'}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 text-base font-semibold text-[#F5F7FA]">
                      {isAr ? asset.titleAr : asset.titleEn}
                    </h3>
                    <p
                      dir="ltr"
                      className={`mt-1 text-[11px] font-mono text-[#E8B84A]/90 break-all ${
                        isAr ? 'text-right' : 'text-left'
                      }`}
                    >
                      {asset.filename}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#A9B7C6]">
                      {isAr ? asset.usageAr : asset.usageEn}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#F5F7FA]/10 flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => handleAssetPrimaryDownload(asset)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-[#080D16] text-[#F5F7FA] border border-[#F5F7FA]/15 hover:border-[#E8B84A] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    {mainDone ? (
                      <Check className="w-3.5 h-3.5 text-[#E8B84A] shrink-0" />
                    ) : (
                      <Download className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      {mainDone
                        ? isAr
                          ? 'بدأ التنزيل'
                          : 'Started'
                        : isAr
                        ? `تنزيل ${asset.format}`
                        : `Download ${asset.format}`}
                    </span>
                  </button>

                  {asset.format === 'SVG' && (
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() => handleSvgToPngExport(asset)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                    >
                      {pngDone ? (
                        <Check className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <ImageDown className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {pngDone
                          ? isAr
                            ? 'بدأ التنزيل'
                            : 'Started'
                          : isAr
                          ? 'تصدير PNG'
                          : 'Export PNG'}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Reusable Template Live Customizer */}
        <div className="mt-16 border border-[#F5F7FA]/10 bg-[#0E1522] p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#F5F7FA]/10">
            <div className="flex items-start gap-3">
              <SlidersHorizontal className="w-5 h-5 text-[#E8B84A] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="text-lg font-semibold text-[#F5F7FA]">
                  {isAr
                    ? 'مولّد القوالب القابل لإعادة الاستخدام'
                    : 'Reusable Template Customizer'}
                </h3>
                <p className="mt-1 text-xs text-[#A9B7C6]">
                  {isAr
                    ? 'اختر منتجاً حالياً أو أدخل بيانات تطبيق جديد لتخصيص قالب العرض أو الإعلان وتنزيله بصيغة SVG أو PNG فوراً.'
                    : 'Select an existing product or enter new app details to customize and download your showcase or launch template instantly.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#080D16] border border-[#F5F7FA]/10">
                <button
                  type="button"
                  onClick={() => setTemplateKind('showcase')}
                  className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    templateKind === 'showcase'
                      ? 'bg-[#E8B84A] text-[#080D16]'
                      : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                  }`}
                >
                  {isAr ? 'قالب عرض منتج' : 'Showcase'}
                </button>
                <button
                  type="button"
                  onClick={() => setTemplateKind('launch')}
                  className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    templateKind === 'launch'
                      ? 'bg-[#E8B84A] text-[#080D16]'
                      : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                  }`}
                >
                  {isAr ? 'قالب إطلاق جديد' : 'Launch Post'}
                </button>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#080D16] border border-[#F5F7FA]/10">
                <button
                  type="button"
                  onClick={() => handleTemplateLangSwitch('ar')}
                  className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    templateLang === 'ar'
                      ? 'bg-[#123D63] text-[#F5F7FA]'
                      : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                  }`}
                >
                  العربية
                </button>
                <button
                  type="button"
                  onClick={() => handleTemplateLangSwitch('en')}
                  className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    templateLang === 'en'
                      ? 'bg-[#123D63] text-[#F5F7FA]'
                      : 'text-[#A9B7C6] hover:text-[#F5F7FA]'
                  }`}
                >
                  English
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Controls */}
            <div className="lg:col-span-5 space-y-4">
              <div>
                <p className="text-xs text-[#A9B7C6] mb-2">
                  {isAr ? 'تعبئة سريعة من المنتجات المعتمدة:' : 'Load preset from official portfolio:'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {INITIAL_PRODUCTS.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => handleLoadProductPreset(product.id)}
                      className={`px-2.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                        selectedProductId === product.id
                          ? 'border-[#E8B84A] bg-[#080D16] text-[#F5F7FA]'
                          : 'border-[#F5F7FA]/15 bg-[#080D16]/60 text-[#A9B7C6] hover:text-[#F5F7FA]'
                      }`}
                    >
                      {product.id === 'al-muallim-ai'
                        ? isAr
                          ? 'المدرس الذكي'
                          : 'AL-MUALLIM AI'
                        : isAr
                        ? product.nameAr
                        : product.nameEn}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="tpl-name" className="block text-xs text-[#A9B7C6] mb-1.5">
                  {isAr ? 'اسم التطبيق / المنتج' : 'Product / App Name'}
                </label>
                <input
                  id="tpl-name"
                  type="text"
                  dir={templateLang === 'ar' ? 'rtl' : 'ltr'}
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3.5 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                />
              </div>

              <div>
                <label htmlFor="tpl-desc" className="block text-xs text-[#A9B7C6] mb-1.5">
                  {isAr ? 'الوصف المختصر' : 'Short Description'}
                </label>
                <textarea
                  id="tpl-desc"
                  rows={2}
                  dir={templateLang === 'ar' ? 'rtl' : 'ltr'}
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3.5 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="tpl-initials" className="block text-xs text-[#A9B7C6] mb-1.5">
                    {isAr ? 'رمز شعار المنتج (حرفان)' : 'Product Icon Letters'}
                  </label>
                  <input
                    id="tpl-initials"
                    type="text"
                    maxLength={3}
                    value={customInitials}
                    onChange={(e) => setCustomInitials(e.target.value)}
                    className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3.5 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                  />
                </div>

                <div>
                  <label htmlFor="tpl-accent" className="block text-xs text-[#A9B7C6] mb-1.5">
                    {isAr ? 'لون هوية المنتج' : 'Product Accent Color'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="tpl-accent"
                      type="color"
                      value={customAccent}
                      onChange={(e) => setCustomAccent(e.target.value)}
                      className="w-10 h-9 bg-transparent border border-[#F5F7FA]/15 cursor-pointer"
                    />
                    <span dir="ltr" className="font-mono text-xs text-[#F5F7FA]">
                      {customAccent.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {templateKind === 'launch' && (
                <div>
                  <label htmlFor="tpl-cta" className="block text-xs text-[#A9B7C6] mb-1.5">
                    {isAr ? 'عبارة الدعوة إلى التجربة (CTA)' : 'Call to Action Text'}
                  </label>
                  <input
                    id="tpl-cta"
                    type="text"
                    dir={templateLang === 'ar' ? 'rtl' : 'ltr'}
                    value={customCta}
                    onChange={(e) => setCustomCta(e.target.value)}
                    className="w-full bg-[#080D16] border border-[#F5F7FA]/15 px-3.5 py-2 text-sm text-[#F5F7FA] focus:outline-none focus:border-[#E8B84A]"
                  />
                </div>
              )}

              <div className="pt-3 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadCustomSvg}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#080D16] text-[#F5F7FA] border border-[#F5F7FA]/15 hover:border-[#E8B84A] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {doneId === 'custom-svg' ? (
                    <Check className="w-3.5 h-3.5 text-[#E8B84A]" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>{isAr ? 'تنزيل القالب SVG' : 'Download SVG'}</span>
                </button>
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={handleDownloadCustomPng}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  {doneId === 'custom-png' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <ImageDown className="w-3.5 h-3.5" />
                  )}
                  <span>{isAr ? 'تصدير القالب PNG' : 'Export PNG'}</span>
                </button>
              </div>
            </div>

            {/* Live Preview */}
            <div className="lg:col-span-7 bg-[#080D16] border border-[#F5F7FA]/10 p-4 sm:p-6 flex items-center justify-center">
              <img
                src={customPreviewUrl}
                alt={isAr ? 'معاينة القالب المخصص' : 'Customized template preview'}
                className="w-full max-w-[440px] h-auto border border-[#F5F7FA]/10"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
