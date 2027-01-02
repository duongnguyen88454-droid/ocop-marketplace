// Khớp 100% với response của GET /api/v1/search/suggest từ ocop-server
export interface SearchSuggestProductItem {
  id: string
  name: string
  thumbnailUrl: string | null
  coopId: string
  cooperativeName: string
  provinceCode: string
  ocopStar: number
  minUnitPrice: number
}

export interface SearchSuggestResponse {
  keyword: string
  products: SearchSuggestProductItem[]
}

