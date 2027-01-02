import type { PayoutBatch } from '../entities/payout-batch.entity.js';
import type { SplitLedger } from '../entities/split-ledger.entity.js';
import type { WalletTransaction } from '../entities/wallet-transaction.entity.js';
import type {
  PayoutBatchDetailResponse,
  PayoutBatchResponse,
  PayoutSoaLedgerItem,
  PayoutSoaWalletTxItem,
} from '../interfaces/payout-batch.interface.js';

/**
 * Ánh xạ Entity `PayoutBatch` sang `PayoutBatchResponse`.
 */
export function mapPayoutBatchToResponse(
  batch: PayoutBatch,
): PayoutBatchResponse {
  return {
    id: batch.id,
    coopId: batch.coopId,
    cooperativeName: batch.cooperative?.cooperativeName ?? null,
    statementCode: batch.statementCode,
    periodStart: batch.periodStart,
    periodEnd: batch.periodEnd,
    totalAmount: Math.round(Number(batch.totalAmount)),
    bankSnapshot: batch.bankSnapshot,
    status: batch.status,
    bankRef: batch.bankRef ?? null,
    note: batch.note ?? null,
    createdBy: batch.createdBy,
    paidBy: batch.paidBy ?? null,
    paidAt: batch.paidAt ?? null,
    createdAt: batch.createdAt,
    updatedAt: batch.updatedAt,
  };
}

/**
 * Ánh xạ chi tiết Bảng kê đối soát tuần (SOA) kèm các dòng `SplitLedger` đã giải ngân và bút toán `WalletTransaction`.
 */
export function mapPayoutBatchDetailToResponse(
  batch: PayoutBatch,
  ledgers: SplitLedger[],
  walletTxs: WalletTransaction[],
): PayoutBatchDetailResponse {
  const ledgerItems: PayoutSoaLedgerItem[] = ledgers.map((led) => ({
    subOrderId: led.subOrderId,
    orderCode: led.subOrder?.order?.orderCode ?? null,
    grossAmount: Math.round(Number(led.grossAmount)),
    subtotalAmount: Math.round(Number(led.subtotalAmount)),
    shippingPool: Math.round(Number(led.shippingPool)),
    platformFee: Math.round(Number(led.platformFee)),
    releasedAmount: Math.round(Number(led.releasedAmount)),
    escrowStatus: led.escrowStatus,
    releasedAt: led.releasedAt ?? null,
  }));

  const payoutTransactions: PayoutSoaWalletTxItem[] = walletTxs.map((tx) => ({
    id: tx.id,
    bucket: tx.bucket,
    entryType: tx.entryType,
    amount: Math.round(Number(tx.amount)),
    balanceAfter: Math.round(Number(tx.balanceAfter)),
    note: tx.note ?? null,
    createdAt: tx.createdAt,
  }));

  return {
    ...mapPayoutBatchToResponse(batch),
    ledgerItems,
    payoutTransactions,
  };
}
