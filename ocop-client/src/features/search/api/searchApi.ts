import { customizeAxios } from '@/lib/axios'

import type { SearchSuggestResponse } from '../types/search.types'

// Gọi API gợi ý tìm kiếm nhanh (tối đa 5 sản phẩm xếp theo 3 tầng ưu tiên không dấu)
export async function getSearchSuggestions(
  keyword: string,
  signal?: AbortSignal,
): Promise<SearchSuggestResponse> {
  const { data } = await customizeAxios.get<SearchSuggestResponse>(
    '/search/suggest',
    {
      params: { q: keyword, limit: 5 },
      signal,
    },
  )
  return data
}

