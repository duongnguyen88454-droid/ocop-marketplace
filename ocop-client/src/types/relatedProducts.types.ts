export interface RelatedProduct {
  id: string
  title: string
  price: number
  compareAtPrice?: number
  weightKg?: number
  rating: number
  reviews: number
  image?: string
  badge?: string
  provinceCode?: string
  moq?: number
  cooperativeName?: string
  metaText?: string
  to?: string
}

export interface RelatedProductTab {
  id: string
  label: string
  products: RelatedProduct[]
}

export interface RelatedProductsBlockProps {
  title: string
  tabs: RelatedProductTab[]
  isLoading?: boolean
  viewMoreTo?: string
  viewMoreLabel?: string
  onAddToCart?: (product: RelatedProduct) => void | Promise<void>
  className?: string
}

