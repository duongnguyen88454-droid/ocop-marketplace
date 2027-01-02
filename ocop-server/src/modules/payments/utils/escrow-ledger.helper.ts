import { ConflictException } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import {
  EscrowStatus,
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { SplitLedger } from '../entities/split-ledger.entity.js';
import { WalletTransaction } from '../entities/wallet-transaction.entity.js';

export interface ReleaseEscrowInput {
  ledger: SplitLedger;
  cooperative: Cooperative;
  note: string;
  now?: Date;
}

/**
 * Helper dùng chung để giải ngân nội bộ 1 `SplitLedger` từ `escrow_balance` sang `wallet_balance` (`AVAILABLE`).
 * Dùng cho:
 * 1. Buyer bấm xác nhận nhận hàng sớm (`confirm-receipt`, Chặng 3)
 * 2. Cronjob `releaseEscrowAfter48h` hết hạn 48h không khiếu nại (Chặng 3)
 * 3. Admin phân xử `RELEASE` cho khiếu nại ODR (Chặng 4)
 */
export async function releaseEscrowInsideTx(
  manager: EntityManager,
  input: ReleaseEscrowInput,
): Promise<void> {
  const { ledger, cooperative, note } = input;
  const now = input.now ?? new Date();
  const releaseAmount = Math.round(Number(ledger.netCoopAmount));

  if (cooperative.escrowBalance < releaseAmount) {
    throw new ConflictException({
      code: 'INSUFFICIENT_ESCROW_BALANCE',
      message: 'Số dư ví tạm giữ của hợp tác xã không đủ để giải ngân',
    });
  }

  cooperative.escrowBalance -= releaseAmount;
  cooperative.walletBalance += releaseAmount;
  await manager.save(Cooperative, cooperative);

  ledger.escrowStatus = EscrowStatus.RELEASED;
  ledger.releasedAmount = releaseAmount;
  ledger.releasedAt = now;
  await manager.save(SplitLedger, ledger);

  await manager.save(WalletTransaction, [
    manager.create(WalletTransaction, {
      coopId: cooperative.id,
      subOrderId: ledger.subOrderId,
      payoutBatchId: null,
      bucket: WalletBucket.ESCROW,
      entryType: WalletTransactionType.ESCROW_RELEASE,
      amount: -releaseAmount,
      balanceAfter: cooperative.escrowBalance,
      note,
    }),
    manager.create(WalletTransaction, {
      coopId: cooperative.id,
      subOrderId: ledger.subOrderId,
      payoutBatchId: null,
      bucket: WalletBucket.AVAILABLE,
      entryType: WalletTransactionType.ESCROW_RELEASE,
      amount: releaseAmount,
      balanceAfter: cooperative.walletBalance,
      note,
    }),
  ]);
}
