import { useEffect, useState } from 'react'

import { trackEvent } from '@/features/analytics'
import { getApiErrorMessage } from '@/utils/apiError'

import { getPublicBatchTrace } from '../../api/batchesApi'
import type { BatchTraceDetail } from '../../types/batch.types'

// Hook tải thông tin truy xuất nguồn gốc công khai theo mã lô hàng (GET /trace/:batchCode)
export function useBatchTrace(batchCode: string | undefined) {
  const [trace, setTrace] = useState<BatchTraceDetail | null>(null)
  const [isLoading, setIsLoading] = useState(Boolean(batchCode))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!batchCode) return

    let active = true

    const fetchTrace = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const data = await getPublicBatchTrace(batchCode)
        if (!active) return
        setTrace(data)
        trackEvent({
          eventType: 'QR_SCAN',
          productId: data.productId,
          provinceCode: data.provinceCode,
          metadata: {
            batchCode: data.batchCode,
            isExpired: data.isExpired,
          },
        })
      } catch (err) {
        if (!active) return
        setTrace(null)
        setError(
          getApiErrorMessage(err, 'Không tìm thấy thông tin cho mã lô hàng này'),
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void fetchTrace()
    return () => {
      active = false
    }
  }, [batchCode])

  return { trace, isLoading, error }
}

