import { useCallback } from 'react'
import { useReport } from '../shared/useReport'
import { fetchReport } from '../../api/sellerDashboardApi'
import type { SellerReports } from '../../types/sellerDashboard.types'
export function useSellerReport<K extends keyof SellerReports>(path: K, params: object) {
  const load = useCallback(
    (query: object, signal: AbortSignal) => fetchReport(path, query, signal),
    [path],
  )
  return useReport(load, params)
}
