import type {
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';

export interface HtxBankAccountView {
  bankName: string | null;
  bankAccountNumber: string | null;
  bankAccountHolder: string | null;
  bankBranch: string | null;
}

/**
 * Tổng quan ví HTX (`GET /api/v1/htx/wallet`), khớp field `escrowBalance` & `availableBalance` trong `openapi.yaml`.
 */
export interface HtxWalletSummaryResponse {
  escrowBalance: number;
  availableBalance: number;
  bankAccount: HtxBankAccountView;
}

export type OpenApiTransactionStatus =
  | 'HELD'
  | 'FROZEN'
  | 'RELEASED'
  | 'REFUNDED';

export interface WalletTransactionItemResponse {
  id: string;
  subOrderId: string | null;
  payoutBatchId: string | null;
  bucket: WalletBucket;
  entryType: WalletTransactionType;
  amount: number;
  balanceAfter: number;
  status: OpenApiTransactionStatus;
  note: string | null;
  createdAt: Date;
}
