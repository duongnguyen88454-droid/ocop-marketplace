import type {
  OcopStarRating,
  ProductImageItem,
  WholesaleTierItem,
} from './product.types'

export type { OcopStarRating, ProductImageItem, WholesaleTierItem }

// Khớp 100% query `sortBy` của GET /api/v1/products trong openapi.yaml
export type ProductSortOption =
  | 'newest'
  | 'best_selling'
  | 'rating'
  | 'price_asc'
  | 'price_desc'

// Khớp 100% schema `PublicProductCard` của GET /api/v1/products
export interface PublicProductCard {
  id: string
  name: string
  thumbnailUrl: string | null
  coopId: string
  cooperativeName: string
  provinceCode: string
  ocopStar: 3 | 4 | 5
  ratingAvg: number
  soldCount: number
  isPerishable: boolean
  minUnitPrice: number
  moq: number
  availableStock: number
  weightKg?: number
}

export interface PublicProductCooperative {
  id: string
  cooperativeName: string
  provinceCode: string
  address: string
}

export interface PublicProductCertificate {
  starRating: OcopStarRating
  decisionNumber: string
  issueDate: string
  expiryDate: string
}

// Khớp 100% schema `PublicProductDetail` của GET /api/v1/products/{productId}
export interface PublicProductDetail {
  id: string
  name: string
  description: string
  images: ProductImageItem[]
  weightKg: number
  isPerishable: boolean
  ocopStar: 3 | 4 | 5
  ratingAvg: number
  soldCount: number
  tiers: WholesaleTierItem[]
  availableStock: number
  cooperative: PublicProductCooperative
  certificate: PublicProductCertificate
}

export interface ProductFiltersSidebarProps {
  title?: string
  products: PublicProductCard[]
  className?: string
}

export interface ActiveFilterChip {
  key: string
  label: string
  onRemove: () => void
}

export interface ProductDetailSpec {
  label: string
  value: string
}

export interface ProductDetailProps {
  product: PublicProductDetail
  onAddToCart?: (productId: string, quantity: number) => void | Promise<void>
  className?: string
}

export interface ProductMacroRegionOption {
  value: 'NORTH' | 'CENTRAL' | 'SOUTH'
  label: string
  count: number
}

export interface ProductRegionOption {
  value: string
  label: string
  count: number
}

export interface ProductStarOption {
  star: number
  count: number
}
