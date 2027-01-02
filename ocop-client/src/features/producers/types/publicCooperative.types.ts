// Khớp 100% schema `PublicCooperativeProfile` của GET /api/v1/cooperatives/{coopId}
export interface PublicCooperativeProfile {
  id: string
  cooperativeName: string
  provinceCode: string
  address: string
  totalProducts: number
  avgRating: number | null
  totalSoldCount: number
  storySlug: string | null
  createdAt: string
}

