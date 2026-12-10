export type CollectionSlug = 'denim-jeans' | 'premium-denim' | 'plus-size-denim';
export type VerificationStatus = 'verified' | 'pending' | 'unavailable';
export type ProductApprovalStatus = 'approved' | 'pending';
export type StockStatus = 'in-stock' | 'out-of-stock' | 'unknown';
export type FitAttribute = 'baggy' | 'barrel' | 'bootcut' | 'cargo' | 'carpenter' | 'loose' | 'relaxed' | 'regular' | 'straight' | 'utility' | 'wide-leg';

export interface ProductImage {
  src: string;
  alt: string;
  permission: 'approved' | 'pending' | 'denied';
  sourceUrl?: string | null;
  sourceSha256?: string | null;
  sourceMimeType?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface ProductVariant {
  size: number;
  sku: string | null;
  stock: StockStatus;
  verification: VerificationStatus;
  sourceAvailabilityAtExtraction?: StockStatus;
  sourceObservedAt?: string | null;
}

export interface SizeGuide {
  unit: 'cm' | 'in';
  columns: string[];
  rows: Array<{ size: number; measurements: number[] }>;
  verification: VerificationStatus;
}

export interface ProductPresentationMetadata {
  isDemoData: boolean;
  sourceType: 'nameless-official' | 'owner-presentation';
  sourceUrl: string | null;
  lastVerifiedAt: string | null;
  imageSource: 'official-nameless-product' | 'owner-editorial';
  imageApprovalStatus: 'owner-authorized-for-project' | 'owner-supplied-presentation';
  presentationMode: 'source-snapshot' | 'illustrative';
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  approval: ProductApprovalStatus;
  collection: CollectionSlug;
  collections?: CollectionSlug[];
  sourceImported?: boolean;
  sourceObservedAt?: string | null;
  sourceUrl?: string | null;
  relatedSlugs?: string[];
  collectionVerification: VerificationStatus;
  fits: FitAttribute[];
  fitVerification: VerificationStatus;
  currentPriceInr: number | null;
  currentPriceVerification: VerificationStatus;
  originalPriceInr: number | null;
  originalPriceVerification: VerificationStatus;
  description: string | null;
  descriptionVerification: VerificationStatus;
  colour: string | null;
  wash: string | null;
  colourVerification: VerificationStatus;
  washVerification: VerificationStatus;
  images: ProductImage[];
  variants: ProductVariant[];
  fabric: string | null;
  composition: string | null;
  fabricVerification: VerificationStatus;
  compositionVerification: VerificationStatus;
  careInstructions: string | null;
  careVerification: VerificationStatus;
  sizeGuide: SizeGuide | null;
  newArrivalDate: string | null;
  newArrivalDateVerification: VerificationStatus;
  presentation?: ProductPresentationMetadata;
}

export interface NavItem {
  label: string;
  to: string;
}

export interface ProductFilters {
  size: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  fits: FitAttribute[];
  colours: string[];
  availability: 'all' | 'in-stock' | 'out-of-stock';
}

export type ProductSort = 'featured' | 'price-ascending' | 'price-descending' | 'name-ascending' | 'newest';
