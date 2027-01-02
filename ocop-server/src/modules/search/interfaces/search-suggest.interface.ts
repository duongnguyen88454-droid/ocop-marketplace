export interface SearchSuggestProductItem {
  id: string;
  name: string;
  thumbnailUrl: string | null;
  coopId: string;
  cooperativeName: string;
  provinceCode: string;
  ocopStar: number;
  minUnitPrice: number;
}

export interface SearchSuggestResult {
  keyword: string;
  products: SearchSuggestProductItem[];
}

