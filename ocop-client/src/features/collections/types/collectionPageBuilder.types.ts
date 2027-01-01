import type { Data } from '@puckeditor/core'

import type {
  AdminSubmissionProductItem,
  PublicCollectionSummary,
} from './collection.types'

export interface SelectedProductRef {
  productId: string
}

export interface HeroBannerBlockProps {
  title: string
  subtitle: string
  seasonBadge: string
  bannerUrl: string
  align: 'left' | 'center'
  showCountdown: 'yes' | 'no'
}

export interface SpotlightProductsBlockProps {
  heading: string
  subheading: string
  items: SelectedProductRef[]
}

export interface ProductGridBlockProps {
  heading: string
  subheading: string
  columns: '3' | '4'
  sourceMode: 'auto_remaining' | 'auto_all' | 'manual'
  items: SelectedProductRef[]
}

export interface PromoBannerBlockProps {
  badge: string
  title: string
  description: string
  imageUrl: string
  tone: 'emerald' | 'warm'
}

export interface StoryCalloutBlockProps {
  eyebrow: string
  title: string
  body: string
  cooperativeName: string
  imageUrl: string
  imagePosition: 'left' | 'right'
}

export type CollectionPageBuilderProps = {
  HeroBanner: HeroBannerBlockProps
  SpotlightProducts: SpotlightProductsBlockProps
  ProductGrid: ProductGridBlockProps
  PromoBanner: PromoBannerBlockProps
  StoryCallout: StoryCalloutBlockProps
}

export type CollectionPageBuilderData = Data<CollectionPageBuilderProps>

export interface CollectionPageBuilderMetadata {
  collection: PublicCollectionSummary
  approvedProducts: AdminSubmissionProductItem[]
  productMap: Record<string, AdminSubmissionProductItem>
  spotlightProductIds: string[]
}

