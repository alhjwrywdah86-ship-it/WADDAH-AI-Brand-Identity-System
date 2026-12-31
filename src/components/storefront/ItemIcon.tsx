import { useEffect, useState } from 'react';
import { Language } from '../../data/brandData';
import { StoreProduct } from '../../data/products';

interface ItemIconProps {
  product: Pick<
    StoreProduct,
    'iconUrl' | 'iconText' | 'surfaceHex' | 'textHex' | 'accentHex' | 'nameAr'
  > & { nameEn?: string };
  lang?: Language;
  sizeClass?: string;
  textSizeClass?: string;
}

/**
 * Renders the item's official icon/logo when `iconUrl` is provided and loads cleanly.
 * Falls back gracefully to the styled monogram badge ONLY when `iconUrl` is null or fails to load.
 */
export function ItemIcon({
  product,
  lang = 'ar',
  sizeClass = 'w-14 h-14',
  textSizeClass = 'text-lg',
}: ItemIconProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [product.iconUrl]);

  const showImage = Boolean(product.iconUrl) && !imgFailed;
  const altText =
    lang === 'en' && product.nameEn ? product.nameEn : product.nameAr;

  if (showImage && product.iconUrl) {
    return (
      <div
        className={`${sizeClass} shrink-0 overflow-hidden border bg-[#080D16] flex items-center justify-center`}
        style={{ borderColor: `${product.accentHex}75` }}
      >
        <img
          src={product.iconUrl}
          alt={altText}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} flex items-center justify-center border shrink-0 font-bold ${textSizeClass}`}
      style={{
        backgroundColor: product.surfaceHex,
        color: product.textHex,
        borderColor: `${product.accentHex}75`,
      }}
      aria-hidden="true"
    >
      {product.iconText}
    </div>
  );
}
