import type { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import type { ProductImage } from '../entities/product-image.entity.js';
import type { Product } from '../entities/product.entity.js';
import type { WholesaleTier } from '../entities/wholesale-tier.entity.js';
import type {
  ProductCertificateStatus,
  WholesaleTierItem,
} from './htx-product.interface.js';

export interface FindHtxProductsParams {
  coopId: string;
  keyword?: string;
  isActive?: boolean;
  certificateStatus?: ProductCertificateStatus;
  page: number;
  limit: number;
}

export interface HtxProductsQueryResult {
  products: Product[];
  total: number;
  tiersByProductId: Map<string, WholesaleTier[]>;
  latestCertByProductId: Map<string, OcopCertificate>;
  thumbnailByProductId: Map<string, string>;
}

export interface ProductDetailBundle {
  product: Product;
  images: ProductImage[];
  tiers: WholesaleTier[];
  latestCertificate: OcopCertificate | null;
}

export interface CreateProductWithRelationsInput {
  coopId: string;
  name: string;
  description: string;
  images: string[];
  isPerishable: boolean;
  weightKg: number;
  tiers: WholesaleTierItem[];
  certificate: {
    starRating: number;
    decisionNumber: string;
    issueDate: string;
    expiryDate: string;
    certFileUrl: string;
  };
}

export type ResubmitProductWithRelationsInput = Omit<
  CreateProductWithRelationsInput,
  'coopId'
>;

export interface CreatedProductBundle {
  product: Product;
  images: ProductImage[];
  tiers: WholesaleTier[];
  certificate: OcopCertificate;
}

export interface UpdateProductWithImagesInput {
  name?: string;
  description?: string;
  images?: string[];
  isPerishable?: boolean;
  weightKg?: number;
  isActive?: boolean;
  tiers?: WholesaleTierItem[];
}

export interface UpdatedProductBundle {
  product: Product;
  images: ProductImage[];
  tiers: WholesaleTier[];
}

