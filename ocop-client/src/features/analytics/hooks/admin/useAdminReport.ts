import { useCallback } from 'react'
import { useReport } from '../shared/useReport'
import { fetchReport } from '../../api/adminDashboardApi'
import type { Reports } from '../../types/adminDashboard.types'
export function useAdminReport<K extends keyof Reports>(path: K, params: object) {
  const load = useCallback(
    (query: object, signal: AbortSignal) => fetchReport(path, query, signal),
    [path],
  )
  return useReport(load, params)
}
