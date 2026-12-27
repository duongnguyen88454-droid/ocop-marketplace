import { useEffect, useState } from 'react'

import { trackEvent } from '@/features/analytics'
import { getApiErrorMessage } from '@/utils/apiError'

import { getPublicCooperativeProfile } from '../../api/publicCooperativesApi'
import type { PublicCooperativeProfile } from '../../types/publicCooperative.types'

interface UsePublicCooperativeDetailResult {
  cooperative: PublicCooperativeProfile | null
  avatarUrl: string | null
  isLoading: boolean
  error: string | null
}

// Hook lấy hồ sơ công khai 1 Hợp tác xã từ API GET /api/v1/cooperatives/{coopId}
export function usePublicCooperativeDetail(
  coopId: string,
): UsePublicCooperativeDetailResult {
  const [state, setState] = useState<{
    loadedId: string | null
    cooperative: PublicCooperativeProfile | null
    error: string | null
  }>({
    loadedId: null,
    cooperative: null,
    error: null,
  })

  useEffect(() => {
    let active = true
    void getPublicCooperativeProfile(coopId)
      .then((data) => {
        if (active) {
          setState({ loadedId: coopId, cooperative: data, error: null })
          trackEvent({
            eventType: 'COOP_VIEW',
            coopId: data.id,
            provinceCode: data.provinceCode,
          })
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setState({
            loadedId: coopId,
            cooperative: null,
            error: getApiErrorMessage(err, 'Không tìm thấy Hợp tác xã'),
          })
        }
      })

    return () => {
      active = false
    }
  }, [coopId])

  const isLoading = state.loadedId !== coopId
  return {
    cooperative: isLoading ? null : state.cooperative,
    avatarUrl: null,
    isLoading,
    error: isLoading ? null : state.error,
  }
}
