import { customizeAxios } from '@/lib/axios'
import type { SellerReports } from '../types/sellerDashboard.types'
export async function fetchReport<K extends keyof SellerReports>(
  path: K,
  params: object,
  signal: AbortSignal,
) {
  const { data } = await customizeAxios.get<SellerReports[K]>('/htx/analytics/' + path, {
    params,
    signal,
  })
  return data
}
