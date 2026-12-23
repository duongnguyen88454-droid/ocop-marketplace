export type ProductSortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'rating'

export interface CatalogProduct {
  id: string
  title: string
  region: string
  ocopStar?: number
  price: number
  compareAtPrice?: number
  weightKg?: number
  rating: number
  reviews?: number
  metaText?: string
  image?: string
  to?: string
}

export interface ProductFiltersSidebarProps {
  title?: string
  products: CatalogProduct[]
  className?: string
}

