export type CollectionSeasonTag = string;

export type CollectionComputedStatus =
  | 'DRAFT'
  | 'UPCOMING'
  | 'OPEN'
  | 'SCHEDULED'
  | 'LIVE'
  | 'ENDED'
  | 'DISABLED';

export type CollectionSubmissionStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'WITHDRAWN';

export type CollectionReviewAction = 'APPROVE' | 'REJECT';

// Cấu trúc JSON bố cục Puck Page Builder lưu trong cột `collections.layout_config`
export type CollectionLayoutConfig = Record<string, unknown>;

export interface PublicCollectionSummary {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  bannerUrl: string | null;
  seasonTag: CollectionSeasonTag;
  priority: number;
  showOnHero: boolean;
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
}

export interface PublicCollectionDetail extends PublicCollectionSummary {
  layoutConfig: CollectionLayoutConfig | null;
  products: PublicCollectionProductItem[];
}

export interface AdminCollectionItem extends PublicCollectionSummary {
  registrationStart: string;
  registrationDeadline: string;
  maxProductsPerCoop: number;
  minOcopStar: number | null;
  minAvailableStock: number | null;
  isActive: boolean;
  publishedAt: string | null;
  layoutConfig: CollectionLayoutConfig | null;
  computedStatus: CollectionComputedStatus;
  pendingCount: number;
  approvedCount: number;
}

export interface DeletedCollectionResult {
  id: string;
  deleted: true;
}

export interface CollectionSubmissionItem {
  collectionId: string;
  productId: string;
  productName: string;
  thumbnailUrl: string | null;
  cooperativeName: string;
  provinceCode: string;
  ocopStar: number;
  availableStock: number;
  moq: number;
  wholesalePrice: number;
  weightKg: number;
  description: string;
  ocopDecisionNumber: string | null;
  ocopCertExpiry: string | null;
  ocopCertFileUrl: string | null;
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
