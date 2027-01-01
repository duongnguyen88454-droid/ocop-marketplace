import type {
  CollectionSeasonTag,
  CollectionSubmissionStatus,
} from './collection.interface.js';

export interface CreateCollectionInput {
  slug: string;
  title: string;
  description: string | null;
  bannerUrl: string | null;
  seasonTag: CollectionSeasonTag;
  priority: number;
  registrationStart: Date;
  registrationDeadline: Date;
  startDate: Date;
  endDate: Date;
  maxProductsPerCoop: number;
  minOcopStar: number | null;
  minAvailableStock: number | null;
  isActive: boolean;
  showOnHero: boolean;
  publishedAt: Date | null;
}

export interface UpdateCollectionInput {
  title?: string;
  description?: string | null;
  bannerUrl?: string | null;
  seasonTag?: CollectionSeasonTag;
  priority?: number;
  registrationStart?: Date;
  registrationDeadline?: Date;
  startDate?: Date;
  endDate?: Date;
  maxProductsPerCoop?: number;
  minOcopStar?: number | null;
  minAvailableStock?: number | null;
  isActive?: boolean;
  showOnHero?: boolean;
  publishedAt?: Date | null;
}

export interface EligibilityRawRow {
  product_id: string;
  product_name: string;
  coop_id: string;
  is_active: boolean;
  ocop_star: number | null;
  latest_approved_expiry: string | null;
  available_stock: string | number | null;
  moq: string | number | null;
}

export interface CountRawRow {
  collection_id: string;
  pending_count: string | number;
  approved_count: string | number;
}

export interface PublicCollectionProductRawRow {
  id: string;
  name: string;
  thumbnail_url: string | null;
  coop_id: string;
  cooperative_name: string;
  province_code: string;
  ocop_star: number | null;
  rating_avg: string | number;
  sold_count: string | number;
  is_perishable: boolean;
  weight_kg: string | number;
  min_unit_price: string | number | null;
  moq: string | number | null;
  available_stock: string | number | null;
  sort_order: number;
}

export interface SubmissionRawRow {
  collection_id: string;
  product_id: string;
  product_name: string;
  thumbnail_url: string | null;
  cooperative_name: string;
  province_code: string;
  ocop_star: number | null;
  available_stock: string | number | null;
  moq: string | number | null;
  wholesale_price: string | number | null;
  weight_kg: string | number | null;
  description: string | null;
  ocop_decision_number: string | null;
  ocop_cert_expiry: string | null;
  ocop_cert_file_url: string | null;
  status: CollectionSubmissionStatus;
  sort_order: number;
  reject_reason: string | null;
  submitted_at: Date | string;
}

export interface ActiveLockRawRow {
  collection_id: string;
  collection_title: string;
  status: 'PENDING' | 'APPROVED';
  end_date: Date | string;
}

