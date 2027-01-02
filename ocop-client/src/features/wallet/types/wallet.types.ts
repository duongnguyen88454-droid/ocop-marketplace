export interface HtxBankAccount {
  bankName: string | null
  bankAccountNumber: string | null
  bankAccountHolder: string | null
  bankBranch: string | null
}

export interface UpdateHtxBankAccountPayload {
  bankName: string
  bankAccountNumber: string
  bankAccountHolder: string
  bankBranch?: string
}

export interface ListWalletTransactionsParams {
  page?: number
  limit?: number
  bucket?: WalletTransaction['bucket']
  entryType?: WalletTransaction['entryType']
}

export interface ListPayoutBatchesParams {
  page?: number
  limit?: number
  status?: PayoutBatch['status']
}

export interface SellerWallet {
  availableBalance: number
  escrowBalance: number
  bankAccount: HtxBankAccount
}

export interface WalletTransaction {
  id: string
  subOrderId: string | null
  payoutBatchId: string | null
  bucket: 'ESCROW' | 'AVAILABLE'
  entryType:
    | 'ESCROW_CREDIT'
    | 'ESCROW_RELEASE'
    | 'ESCROW_REFUND_DEDUCT'
    | 'PAYOUT_HOLD'
    | 'PAYOUT_REVERSAL'
  amount: number
  balanceAfter: number
  status: 'HELD' | 'FROZEN' | 'RELEASED' | 'DEDUCTED'
  note: string | null
  createdAt: string
}

export interface WalletActivity {
  entry: WalletTransaction
  entries: WalletTransaction[]
}

export interface PayoutBankSnapshot {
  bankName: string
  bankAccountNumber: string
  bankAccountHolder: string
  bankBranch: string | null
  includedLedgerIds?: string[]
  includedSubOrderIds?: string[]
}

export interface PayoutBatch {
  id: string
  coopId: string
  cooperativeName: string | null
  statementCode: string
  periodStart: string
  periodEnd: string
  totalAmount: number
  bankSnapshot: PayoutBankSnapshot
  status: 'PENDING_TRANSFER' | 'PAID' | 'CANCELLED'
  bankRef: string | null
  note: string | null
  createdBy: string
  paidBy: string | null
  paidAt: string | null
  createdAt: string
  updatedAt: string
}

export interface PayoutLedgerItem {
  subOrderId: string
  orderCode: string | null
  grossAmount: number
  subtotalAmount: number
  shippingPool: number
  platformFee: number
  releasedAmount: number
  escrowStatus: WalletTransaction['status']
  releasedAt: string | null
}

export interface PayoutBatchDetail extends PayoutBatch {
  ledgerItems: PayoutLedgerItem[]
  payoutTransactions: Pick<
    WalletTransaction,
    | 'id'
    | 'bucket'
    | 'entryType'
    | 'amount'
    | 'balanceAfter'
    | 'note'
    | 'createdAt'
  >[]
}

export interface ListAdminPayoutBatchesParams extends ListPayoutBatchesParams {
  coopId?: string
}

export interface AdminPayoutBatchesFilter {
  keyword: string
  status: PayoutBatch['status'] | 'ALL'
}

export interface GeneratePayoutBatchesPayload {
  periodStart?: string
  periodEnd?: string
  coopIds?: string[]
  note?: string
}

export interface SkippedPayoutCoopItem {
  coopId: string
  cooperativeName: string
  reason: 'MISSING_BANK_ACCOUNT' | 'PENDING_BATCH_EXISTS'
}

export interface GeneratePayoutBatchesResponse {
  periodStart: string
  periodEnd: string
  createdCount: number
  totalPayoutAmount: number
  createdBatches: PayoutBatch[]
  skipped: SkippedPayoutCoopItem[]
}

export interface MarkPayoutBatchPaidPayload {
  bankRef: string
  note?: string
}

export interface CancelPayoutBatchPayload {
  note: string
}
