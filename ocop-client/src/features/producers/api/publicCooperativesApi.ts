import { customizeAxios } from '@/lib/axios'
import { fetchWithCache } from '@/lib/queryCache'

import type { PublicCooperativeProfile } from '../types/publicCooperative.types'

// API #9: Lấy hồ sơ gian hàng công khai của 1 Hợp tác xã (có cache 60s + gộp request trùng)
export async function getPublicCooperativeProfile(
  coopId: string,
): Promise<PublicCooperativeProfile> {
  const cacheKey = `public-cooperative:${coopId}`
  return fetchWithCache(cacheKey, async () => {
    const { data } = await customizeAxios.get<PublicCooperativeProfile>(
      `/cooperatives/${coopId}`,
    )
    return data
  })
}
