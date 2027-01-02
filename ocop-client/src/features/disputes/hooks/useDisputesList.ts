import { useCallback, useEffect, useState } from 'react'
import { getApiErrorMessage } from '@/utils/apiError'
import { listDisputes } from '../api/disputesApi'
import type { DisputesFilter, DisputeStatus } from '../types/dispute.types'

export const defaultFilter: DisputesFilter = { status: 'ALL', decision: 'ALL' }
const limit = 10

export function useDisputeQuery<T>(load: (signal: AbortSignal) => Promise<T>, revision: number) {
  const [result, setResult] = useState<{
    revision: number
    load: typeof load
    data?: T
    error?: string
  }>()
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    load(signal)
      .then((data) => {
        if (!signal.aborted) setResult({ revision, load, data })
      })
      .catch((err) => {
        if (!signal.aborted)
          setResult({
            revision,
            load,
            error: getApiErrorMessage(err, 'Không thể tải dữ liệu khiếu nại.'),
          })
      })
    return () => controller.abort()
  }, [load, revision])
  return result?.load === load && result.revision === revision
    ? result
    : { data: undefined, error: undefined }
}

export function useDisputesList() {
  const [filter, setFilter] = useState(defaultFilter)
  const [page, setPage] = useState(1)
  const [revision, setRevision] = useState(0)
  const load = useCallback(
    async (signal: AbortSignal) => {
      const data = await listDisputes(page, limit, filter, signal)
      const last = Math.max(1, Math.ceil(data.total / limit))
      if (!signal.aborted && page > last) setPage(last)
      return data
    },
    [page, filter],
  )
  const loadStats = useCallback(async (signal: AbortSignal) => {
    const count = async (status: DisputeStatus) =>
      (await listDisputes(1, 1, { ...defaultFilter, status }, signal)).total
    const [open, underReview, resolved] = await Promise.all([
      count('OPEN'),
      count('UNDER_REVIEW'),
      count('RESOLVED'),
    ])
    return { open, underReview, resolved, total: open + underReview + resolved }
  }, [])
  const list = useDisputeQuery(load, revision)
  const stats = useDisputeQuery(loadStats, revision)
  return {
    list,
    stats,
    filter,
    page,
    limit,
    setPage,
    changeFilter: (value: DisputesFilter) => {
      setPage(1)
      setFilter(value)
    },
    refresh: () => setRevision((n) => n + 1),
  }
}
