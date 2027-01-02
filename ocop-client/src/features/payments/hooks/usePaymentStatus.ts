import { useEffect, useState } from 'react'

import { getApiErrorMessage } from '@/utils/apiError'
import { getOrderPaymentStatus } from '../api/paymentsApi'
import type { OrderPaymentStatusResponse } from '../types/payment.types'

export function usePaymentStatus(orderId: string) {
  const [status, setStatus] = useState<OrderPaymentStatusResponse | null>(null)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    let timer: number | undefined
    async function check() {
      try {
        const result = await getOrderPaymentStatus(orderId, signal)
        if (signal.aborted) return
        setStatus(result)
        setError('')
        if (
          result.paymentStatus === 'PENDING' ||
          result.paymentStatus === 'UNPAID'
        ) {
          timer = window.setTimeout(check, 4000)
        }
      } catch (err) {
        if (!signal.aborted)
          setError(getApiErrorMessage(err, 'Chưa thể kiểm tra thanh toán'))
      }
    }
    void check()
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [orderId, revision])

  function refresh() {
    setError('')
    setStatus(null)
    setRevision((value) => value + 1)
  }

  return { status, error, refresh }
}
