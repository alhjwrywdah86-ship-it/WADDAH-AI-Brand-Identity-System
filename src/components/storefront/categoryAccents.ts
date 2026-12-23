import { ItemType, ProductCategoryId, ReleaseStatus } from '../../data/products';

export interface CategoryAccentStyle {
  cardBorder: string;
  cardHover: string;
  badge: string;
  pillIdle: string;
  pillActive: string;
  dot: string;
}

const DEFAULT_APP_ACCENT: CategoryAccentStyle = {
  cardBorder: 'border-[#E8B84A]/20',
  cardHover: 'hover:border-[#E8B84A]/55',
  badge: 'border-[#E8B84A]/30 bg-[#E8B84A]/[0.08] text-[#E8B84A]',
  pillIdle: 'border-[#F5F7FA]/15 bg-[#0E1522] text-[#A9B7C6] hover:border-[#E8B84A]/45 hover:text-[#F5F7FA]',
  pillActive: 'border-[#E8B84A]/70 bg-[#E8B84A]/[0.14] text-[#F5D27D]',
  dot: 'bg-[#E8B84A]',
};

const SHEET_BLUE_ACCENT: CategoryAccentStyle = {
  cardBorder: 'border-[#1B5484]/45',
  cardHover: 'hover:border-[#5CA2D6]/60',
  badge: 'border-[#5CA2D6]/30 bg-[#123D63]/40 text-[#8EC2EA]',
  pillIdle: 'border-[#F5F7FA]/15 bg-[#0E1522] text-[#A9B7C6] hover:border-[#5CA2D6]/45 hover:text-[#F5F7FA]',
  pillActive: 'border-[#5CA2D6]/70 bg-[#123D63]/55 text-[#B4DAF5]',
  dot: 'bg-[#5CA2D6]',
};

const CATEGORY_ACCENTS: Record<ProductCategoryId, CategoryAccentStyle> = {
  all: {
    cardBorder: 'border-[#F5F7FA]/12',
    cardHover: 'hover:border-[#E8B84A]/45',
    badge: 'border-[#F5F7FA]/20 bg-[#F5F7FA]/[0.05] text-[#D7E0EA]',
    pillIdle: 'border-[#F5F7FA]/15 bg-[#0E1522] text-[#A9B7C6] hover:border-[#F5F7FA]/35 hover:text-[#F5F7FA]',
    pillActive: 'border-[#E8B84A]/65 bg-[#E8B84A] text-[#080D16]',
    dot: 'bg-[#E8B84A]',
  },
  'smart-education': DEFAULT_APP_ACCENT,
  'school-education': {
    cardBorder: 'border-[#2D6BA3]/35',
    cardHover: 'hover:border-[#5CA2D6]/60',
    badge: 'border-[#4D8DC4]/30 bg-[#123D63]/35 text-[#8EC2EA]',
    pillIdle: 'border-[#F5F7FA]/15 bg-[#0E1522] text-[#A9B7C6] hover:border-[#4D8DC4]/45 hover:text-[#F5F7FA]',
    pillActive: 'border-[#5CA2D6]/70 bg-[#123D63]/55 text-[#B4DAF5]',
    dot: 'bg-[#5CA2D6]',
  },
  'kids-education': {
    cardBorder: 'border-[#D97B3F]/28',
    cardHover: 'hover:border-[#D97B3F]/55',
    badge: 'border-[#D97B3F]/30 bg-[#D97B3F]/[0.10] text-[#EBB08A]',
    pillIdle: 'border-[#F5F7FA]/15 bg-[#0E1522] text-[#A9B7C6] hover:border-[#D97B3F]/45 hover:text-[#F5F7FA]',
    pillActive: 'border-[#D97B3F]/65 bg-[#D97B3F]/[0.18] text-[#F5C7A8]',
    dot: 'bg-[#D97B3F]',
  },
  'productivity-health': {
    cardBorder: 'border-[#8E6FA8]/32',
    cardHover: 'hover:border-[#B598CC]/55',
    badge: 'border-[#8E6FA8]/35 bg-[#8E6FA8]/[0.12] text-[#C8B2DA]',
    pillIdle: 'border-[#F5F7FA]/15 bg-[#0E1522] text-[#A9B7C6] hover:border-[#A68AC0]/45 hover:text-[#F5F7FA]',
    pillActive: 'border-[#B598CC]/65 bg-[#8E6FA8]/[0.20] text-[#DFD0EB]',
    dot: 'bg-[#B598CC]',
  },
  'charity-adhkar': {
    cardBorder: 'border-[#3B7F6E]/40',
    cardHover: 'hover:border-[#66B59F]/65',
    badge: 'border-[#4E9D88]/35 bg-[#3B7F6E]/[0.16] text-[#83C8B5]',
    pillIdle: 'border-[#F5F7FA]/15 bg-[#0E1522] text-[#A9B7C6] hover:border-[#4E9D88]/50 hover:text-[#F5F7FA]',
    pillActive: 'border-[#66B59F]/70 bg-[#3B7F6E]/[0.24] text-[#ACE0D1]',
    dot: 'bg-[#5CB39B]',
  },
  'excel-sheets': SHEET_BLUE_ACCENT,
  'digital-services': {
    cardBorder: 'border-[#4F6C8A]/38',
    cardHover: 'hover:border-[#8AB0D4]/55',
    badge: 'border-[#6A8EB0]/30 bg-[#123D63]/28 text-[#A6C6E0]',
    pillIdle: 'border-[#F5F7FA]/15 bg-[#0E1522] text-[#A9B7C6] hover:border-[#6A8EB0]/45 hover:text-[#F5F7FA]',
    pillActive: 'border-[#8AB0D4]/65 bg-[#123D63]/45 text-[#CBE1F2]',
    dot: 'bg-[#8AB0D4]',
  },
};

export function getCategoryAccent(category: ProductCategoryId): CategoryAccentStyle {
  return CATEGORY_ACCENTS[category] ?? DEFAULT_APP_ACCENT;
}

export function getItemTypeBadgeClass(itemType: ItemType, category: ProductCategoryId): string {
  if (category === 'charity-adhkar') {
    return CATEGORY_ACCENTS['charity-adhkar'].badge;
  }
  return itemType === 'app'
    ? 'border-[#E8B84A]/30 bg-[#E8B84A]/[0.08] text-[#E8B84A]'
    : 'border-[#5CA2D6]/30 bg-[#123D63]/38 text-[#8EC2EA]';
}

export function getReleaseStatusBadgeClass(status: ReleaseStatus): string {
  switch (status) {
    case 'published':
    case 'web-live':
      return 'border-[#4E9D88]/35 bg-[#3B7F6E]/[0.16] text-[#8AD0BD]';
    case 'play-store-ready':
      return 'border-[#E8B84A]/35 bg-[#E8B84A]/[0.10] text-[#F2CD72]';
    case 'beta':
      return 'border-[#5CA2D6]/35 bg-[#123D63]/40 text-[#96C7EC]';
    default:
      return 'border-[#F5F7FA]/15 bg-[#F5F7FA]/[0.04] text-[#C2CEDB]';
  }
}
