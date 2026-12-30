export type CollectionSeasonTag = 'TET' | 'TRUNG_THU' | 'HE' | 'MUA_VU';

export type CollectionComputedStatus =
  | 'OPEN'
  | 'UPCOMING'
  | 'LIVE'
  | 'ENDED'
  | 'DISABLED';

export type CollectionSubmissionStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'WITHDRAWN';

export type CollectionStockStatus = 'AVAILABLE' | 'BELOW_MOQ' | 'OUT_OF_STOCK';

export type CollectionReviewAction = 'APPROVE' | 'REJECT';

export interface PublicCollectionSummary {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  bannerUrl: string | null;
  seasonTag: CollectionSeasonTag;
  priority: number;
  startDate: string;
  endDate: string;
  productCount: number;
}

export interface PublicCollectionProductItem {
  productId: string;
  id: string;
  name: string;
  thumbnailUrl: string | null;
  coopId: string;
  cooperativeName: string;
  provinceCode: string;
  ocopStar: number;
  ratingAvg: number;
  soldCount: number;
  isPerishable: boolean;
  weightKg: number;
  minUnitPrice: number;
  moq: number;
  availableStock: number;
  sortOrder: number;
  stockStatus: CollectionStockStatus;
}

export interface PublicCollectionDetail extends PublicCollectionSummary {
  products: PublicCollectionProductItem[];
}

export interface AdminCollectionItem extends PublicCollectionSummary {
  registrationStart: string;
  registrationDeadline: string;
  maxProductsPerCoop: number;
  minOcopStar: number | null;
  minAvailableStock: number | null;
  isActive: boolean;
  computedStatus: CollectionComputedStatus;
  pendingCount: number;
  approvedCount: number;
}

export interface CollectionSubmissionItem {
  collectionId: string;
  productId: string;
  productName: string;
  thumbnailUrl: string | null;
  cooperativeName: string;
  ocopStar: number;
  availableStock: number;
  moq: number;
  status: CollectionSubmissionStatus;
  sortOrder: number;
  rejectReason: string | null;
  submittedAt: string;
}

export interface HtxCollectionItem extends AdminCollectionItem {
  mySubmissions: CollectionSubmissionItem[];
}

export interface ProductCampaignLockInfo {
  collectionId: string;
  collectionTitle: string;
  status: 'PENDING' | 'APPROVED';
  unlockAt: string;
}

