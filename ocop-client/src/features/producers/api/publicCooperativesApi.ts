import { customizeAxios } from '@/lib/axios'
import { CACHE_TTL, cacheKeys, fetchWithCache } from '@/lib/cache'

import type { PublicCooperativeProfile } from '../types/publicCooperative.types'

// API #9: Lấy hồ sơ gian hàng công khai của 1 Hợp tác xã (có cache 60s + gộp request trùng)
export async function getPublicCooperativeProfile(
  coopId: string,
): Promise<PublicCooperativeProfile> {
  return fetchWithCache(
    cacheKeys.publicCooperatives.profile(coopId),
    async () => {
      const { data } = await customizeAxios.get<PublicCooperativeProfile>(
        `/cooperatives/${coopId}`,
      )
      return data
    },
    CACHE_TTL.PUBLIC_DEFAULT,
  )
}
