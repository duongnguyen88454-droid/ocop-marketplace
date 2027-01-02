import http from '@/lib/axios/customizeAxios'
import type {
  DisputeItem,
  DisputePage,
  DisputeDetail,
  DisputesFilter,
  OpenDisputePayload,
  ResolveDisputePayload,
} from '../types/dispute.types'

export async function listDisputes(
  page: number,
  limit: number,
  filter: DisputesFilter,
  signal: AbortSignal,
) {
  const { status, decision } = filter
  return (
    await http.get<DisputePage>('/disputes', {
      signal,
      params: {
        page,
        limit,
        status: status === 'ALL' ? undefined : status,
        decision: decision === 'ALL' ? undefined : decision,
      },
    })
  ).data
}
export async function getDispute(id: string, signal: AbortSignal) {
  return (await http.get<DisputeDetail>('/disputes/' + id, { signal })).data
}
export async function resolveDispute(id: string, payload: ResolveDisputePayload) {
  return (await http.post<DisputeItem>('/admin/disputes/' + id + '/resolve', payload)).data
}
export async function openDispute(subOrderId: string, payload: OpenDisputePayload) {
  return (await http.post<DisputeItem>('/sub-orders/' + subOrderId + '/disputes', payload)).data
}
export async function uploadEvidence(file: File) {
  const body = new FormData()
  body.append('file', file)
  return (await http.postForm<{ url: string }>('/disputes/images', body)).data.url
}
export async function getEvidence(path: string, signal: AbortSignal) {
  if (!/^\/api\/v1\/disputes\/images\/[a-f0-9-]{36}\/[a-f0-9]{64}\.(jpg|png|webp|gif)$/.test(path))
    throw new Error('Đường dẫn ảnh không hợp lệ')
  return (await http.get<Blob>(path.slice('/api/v1'.length), { signal, responseType: 'blob' })).data
}

export async function reviewDispute(id: string) {
  return (await http.post<DisputeItem>('/admin/disputes/' + id + '/review')).data
}
