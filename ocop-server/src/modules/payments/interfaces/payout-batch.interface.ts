import type {
  EscrowStatus,
  PayoutBatchStatus,
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import type { PayoutBankSnapshot } from '../entities/payout-batch.entity.js';

export interface PayoutBatchResponse {
  id: string;
  coopId: string;
  cooperativeName: string | null;
  statementCode: string;
  periodStart: string;
  periodEnd: string;
  totalAmount: number;
  bankSnapshot: PayoutBankSnapshot;
  status: PayoutBatchStatus;
  bankRef: string | null;
  note: string | null;
  createdBy: string;
  paidBy: string | null;
  paidAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PayoutSoaLedgerItem {
  subOrderId: string;
  orderCode: string | null;
  grossAmount: number;
  subtotalAmount: number;
  shippingPool: number;
  platformFee: number;
  releasedAmount: number;
  escrowStatus: EscrowStatus;
  releasedAt: Date | null;
}

export interface PayoutSoaWalletTxItem {
  id: string;
  bucket: WalletBucket;
  entryType: WalletTransactionType;
  amount: number;
  balanceAfter: number;
  note: string | null;
  createdAt: Date;
}

export interface PayoutBatchDetailResponse extends PayoutBatchResponse {
  ledgerItems: PayoutSoaLedgerItem[];
  payoutTransactions: PayoutSoaWalletTxItem[];
}

export interface SkippedPayoutCoopItem {
  coopId: string;
  cooperativeName: string;
  reason: 'MISSING_BANK_ACCOUNT' | 'PENDING_BATCH_EXISTS';
}

export interface GeneratePayoutBatchesResponse {
  periodStart: string;
  periodEnd: string;
  createdCount: number;
  totalPayoutAmount: number;
  createdBatches: PayoutBatchResponse[];
  skipped: SkippedPayoutCoopItem[];
}

export interface DemoSimulatePaidResponse {
  orderId: string;
  txnRef: string;
  outcomeKind: string;
  message: string;
}

export interface DemoFastForwardEscrowResponse {
  subOrderId: string;
  escrowStatus: EscrowStatus;
  escrowReleaseAt: Date;
  releasedImmediately: boolean;
}
