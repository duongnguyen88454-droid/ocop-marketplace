import { customizeAxios } from '@/lib/axios'
import type { Reports } from '../types/adminDashboard.types'
export async function fetchReport<K extends keyof Reports>(
  path: K,
  params: object,
  signal: AbortSignal,
) {
  const { data } = await customizeAxios.get<Reports[K]>('/admin/analytics/' + path, {
    params,
    signal,
  })
  return data
}
