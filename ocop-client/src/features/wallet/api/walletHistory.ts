import type { PaginatedResult } from '@/utils'
import { getHtxPayoutBatches, getHtxWalletTransactions } from './walletApi'

// API phân trang theo bút toán. Cần ghép các cặp giải ngân trước khi chia trang hiển thị.
async function readPages<T extends { id: string }>(
  request: (
    params: { page: number; limit: number },
    signal: AbortSignal,
  ) => Promise<PaginatedResult<T>>,
  signal: AbortSignal,
) {
  const limit = 100
  const rows = new Map<string, T>()
  for (let page = 1; ; page++) {
    signal.throwIfAborted()
    const { items, total } = await request({ page, limit }, signal)
    const previousSize = rows.size
    for (const item of items) rows.set(item.id, item)
    if (rows.size >= total) return Array.from(rows.values())
    // Không dùng một phần lịch sử để tính số dư nếu các trang không còn nhất quán.
    if (rows.size === previousSize) throw new Error('Không tải đủ lịch sử ví')
  }
}

export function loadTransactions(signal: AbortSignal) {
  return readPages(getHtxWalletTransactions, signal)
}

export function loadPayoutHistory(signal: AbortSignal) {
  return readPages(getHtxPayoutBatches, signal)
}

export async function loadRecentPayouts(signal: AbortSignal) {
  const { items } = await getHtxPayoutBatches({ page: 1, limit: 4 }, signal)
  return items
}
