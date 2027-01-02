import { customizeAxios } from '@/lib/axios'
import type { PaginatedResult } from '@/utils'
import type {
  HtxBankAccount,
  ListPayoutBatchesParams,
  ListWalletTransactionsParams,
  PayoutBatch,
  PayoutBatchDetail,
  SellerWallet,
  UpdateHtxBankAccountPayload,
  WalletTransaction,
} from '../types/wallet.types'

// BE xác định HTX từ phiên đăng nhập, không nhận coopId từ giao diện Seller.
export async function getHtxWallet(
  signal?: AbortSignal,
): Promise<SellerWallet> {
  const { data } = await customizeAxios.get<SellerWallet>('/htx/wallet', {
    signal,
  })
  return data
}

export async function getHtxWalletTransactions(
  params: ListWalletTransactionsParams = {},
  signal?: AbortSignal,
): Promise<PaginatedResult<WalletTransaction>> {
  const { data } = await customizeAxios.get<PaginatedResult<WalletTransaction>>(
    '/htx/wallet/transactions',
    { params, signal },
  )
  return data
}

export async function updateHtxBankAccount(
  payload: UpdateHtxBankAccountPayload,
): Promise<HtxBankAccount> {
  const { data } = await customizeAxios.patch<HtxBankAccount>(
    '/htx/bank-account',
    payload,
  )
  return data
}

export async function getHtxPayoutBatches(
  params: ListPayoutBatchesParams = {},
  signal?: AbortSignal,
): Promise<PaginatedResult<PayoutBatch>> {
  const { data } = await customizeAxios.get<PaginatedResult<PayoutBatch>>(
    '/htx/payout-batches',
    { params, signal },
  )
  return data
}

export async function getHtxPayoutBatchDetail(
  batchId: string,
  signal?: AbortSignal,
): Promise<PayoutBatchDetail> {
  const { data } = await customizeAxios.get<PayoutBatchDetail>(
    `/htx/payout-batches/${encodeURIComponent(batchId)}`,
    { signal },
  )
  return data
}
