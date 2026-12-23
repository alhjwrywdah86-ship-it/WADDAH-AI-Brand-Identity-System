import { useState } from 'react';
import { Check, Download, ImageDown } from 'lucide-react';
import { LOGO_ASSETS, Language, LogoAssetItem } from '../data/brandData';
import { downloadSvgAsPng, downloadSvgFile } from '../utils/exportAssets';

type FilterCategory = 'all' | LogoAssetItem['category'];

export function BrandAssetsVault({ lang }: { lang: Language }) {
  const [filter, setFilter] = useState<FilterCategory>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [doneId, setDoneId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const isAr = lang === 'ar';

  const visibleAssets =
    filter === 'all' ? LOGO_ASSETS : LOGO_ASSETS.filter((item) => item.category === filter);

  const handleSvgDownload = async (asset: LogoAssetItem) => {
    setErrorMsg(null);
    setBusyId(`${asset.id}-svg`);
    try {
      await downloadSvgFile(asset.path, asset.filename);
      setDoneId(`${asset.id}-svg`);
      setTimeout(() => setDoneId(null), 1600);
    } catch {
      setErrorMsg(
        isAr
          ? `تعذر تحميل الملف ${asset.filename}.`
          : `Could not download ${asset.filename}.`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handlePngDownload = async (asset: LogoAssetItem) => {
    setErrorMsg(null);
    setBusyId(`${asset.id}-png`);
    try {
      await downloadSvgAsPng(
        asset.path,
        asset.filename,
        asset.width,
        asset.height,
        asset.pngScale,
        asset.transparentBg
      );
      setDoneId(`${asset.id}-png`);
      setTimeout(() => setDoneId(null), 1600);
    } catch {
      setErrorMsg(
        isAr
          ? `تعذر تحويل ${asset.filename} إلى PNG.`
          : `Could not rasterize ${asset.filename} to PNG.`
      );
    } finally {
      setBusyId(null);
    }
  };

  const filterTabs: Array<{ id: FilterCategory; en: string; ar: string }> = [
    { id: 'all', en: 'All (13)', ar: 'الكل (13)' },
    { id: 'primary', en: 'Primary', ar: 'الأساسي' },
    { id: 'secondary', en: 'Stacked', ar: 'العمودي' },
    { id: 'monogram', en: 'Monogram', ar: 'الرمز' },
    { id: 'monochrome', en: 'Monochrome', ar: 'أحادي اللون' },
    { id: 'identity', en: 'Covers & Icons', ar: 'الأغلفة والأيقونات' },
  ];

  return (
    <section id="assets" className="py-16 sm:py-20 lg:py-28 border-t border-[#F5F7FA]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <p
            className={`text-xs font-medium text-[#E8B84A] ${
              isAr ? '' : 'tracking-[0.2em] uppercase'
            }`}
          >
            {isAr ? '05 · مكتبة الأصول القابلة للتصدير' : '05 · Exportable Brand Assets'}
          </p>
          <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F5F7FA] text-balance leading-snug">
            {isAr
              ? 'ملفات SVG المتجهة الفعلية وتصدير PNG شفاف فوري'
              : 'Verified Vector SVGs & On-Demand Transparent PNGs'}
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A9B7C6]">
            {isAr
              ? 'جميع ملفات المصدر المتجهة الـ 13 أدناه محفوظة فعلياً داخل المشروع. يمكنك تحميل أي ملف SVG أصلي أو تصديره مباشرة كصورة PNG عالية الدقة.'
              : 'All 13 vector master files below exist directly in /public/brand-assets/. Download any original SVG or rasterize a crisp high-resolution PNG directly in your browser.'}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-1 p-1 bg-[#0E1522] border border-[#F5F7FA]/10 w-fit max-w-full">
          {filterTabs.map((tab) => (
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

        {errorMsg && (
          <p className="mt-4 text-xs text-[#E57373] border border-[#E57373]/30 bg-[#E57373]/10 px-4 py-2.5">
            {errorMsg}
          </p>
        )}

        {/* Asset Cards Grid */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleAssets.map((asset) => {
            const svgDone = doneId === `${asset.id}-svg`;
            const pngDone = doneId === `${asset.id}-png`;
            const isCover = asset.id === 'social-cover' || asset.id === 'presentation-cover';
            return (
              <div
                key={asset.id}
                className="border border-[#F5F7FA]/10 bg-[#0E1522] flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`h-44 border-b border-[#F5F7FA]/10 flex items-center justify-center p-6 overflow-hidden ${
                      asset.surface === 'light'
                        ? 'preview-checker-light'
                        : 'preview-checker-dark'
                    }`}
                  >
                    <img
                      src={asset.path}
                      alt={isAr ? asset.titleAr : asset.title}
                      className={
                        isCover
                          ? 'w-full h-full object-contain'
                          : asset.category === 'monogram' ||
                            asset.id === 'avatar-square' ||
                            asset.id === 'favicon' ||
                            asset.id === 'social-profile'
                          ? 'max-h-28 max-w-28 object-contain'
                          : 'max-w-full max-h-28 object-contain'
                      }
                    />
                  </div>

                  <div className="p-5">
                    <div className="flex items-baseline justify-between gap-2 text-xs text-[#A9B7C6] tabular-nums">
                      <span dir="ltr" className="font-mono">
                        {asset.dimensions} px
                      </span>
                      <span>
                        {asset.transparentBg
                          ? isAr
                            ? 'خلفية شفافة'
                            : 'Transparent'
                          : isAr
                          ? 'بخلفية'
                          : 'Opaque'}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold text-[#F5F7FA]">
                      {isAr ? asset.titleAr : asset.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A9B7C6]">
                      {isAr ? asset.usageAr : asset.usage}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#F5F7FA]/10 flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => handleSvgDownload(asset)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-[#080D16] text-[#F5F7FA] border border-[#F5F7FA]/15 hover:border-[#E8B84A] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    {svgDone ? <Check className="w-3.5 h-3.5 text-[#E8B84A] shrink-0" /> : <Download className="w-3.5 h-3.5 shrink-0" />}
                    <span>{svgDone ? (isAr ? 'تم الحفظ' : 'Saved') : 'SVG'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => handlePngDownload(asset)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-[#E8B84A] text-[#080D16] hover:bg-[#F0C764] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    {pngDone ? <Check className="w-3.5 h-3.5 shrink-0" /> : <ImageDown className="w-3.5 h-3.5 shrink-0" />}
                    <span dir="ltr">
                      {pngDone
                        ? isAr
                          ? 'تم التصدير'
                          : 'Exported'
                        : `PNG · ${asset.width * asset.pngScale}px`}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
