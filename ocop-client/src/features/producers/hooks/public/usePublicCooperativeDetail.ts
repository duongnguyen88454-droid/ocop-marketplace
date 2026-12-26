import { useMemo } from 'react'

import {
  getMockCooperativeProfile,
  MOCK_COOPERATIVE_AVATAR_URL,
} from '@/mocks'

import type { PublicCooperativeProfile } from '../../types/publicCooperative.types'

interface UsePublicCooperativeDetailResult {
  cooperative: PublicCooperativeProfile
  avatarUrl: string | null
}

// Hook lấy hồ sơ công khai 1 Hợp tác xã (sau này nối API GET /api/v1/cooperatives/{coopId})
export function usePublicCooperativeDetail(
  coopId: string,
): UsePublicCooperativeDetailResult {
  const cooperative = useMemo(
    () => getMockCooperativeProfile(coopId),
    [coopId],
  )

  return {
    cooperative,
    avatarUrl: MOCK_COOPERATIVE_AVATAR_URL,
  }
}

