import type { VietnamRegion } from '@/constants/vietnamProvinces'

export type RecommendationSignalType = 'VIEW' | 'CART'

export interface ProductBehaviorSignal {
  productId: string
  coopId?: string
  provinceCode?: string
  region?: VietnamRegion | null
  isPerishable?: boolean
  price?: number
  keywords: string[]
  signalType: RecommendationSignalType
  timestamp: number
}

export interface RecordProductSignalInput {
  productId: string
  name?: string
  coopId?: string
  provinceCode?: string
  isPerishable?: boolean
  price?: number
  signalType: RecommendationSignalType
}

