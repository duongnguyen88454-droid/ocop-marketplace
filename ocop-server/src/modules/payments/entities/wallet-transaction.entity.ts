import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import {
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import { bigintNumberTransformer } from '../../../common/utils/bigint-transformer.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { PayoutBatch } from './payout-batch.entity.js';

/**
 * Entity ánh xạ bảng `wallet_transactions` (Nhật ký biến động 2 ví `ESCROW` và `AVAILABLE` của HTX).
 * `subOrderId` cho phép `NULL` vì các bút toán `PAYOUT_HOLD` / `PAYOUT_REVERSAL` gắn với `payoutBatchId` theo tuần.
 */
@Entity('wallet_transactions')
@Check('chk_wallet_transactions_balance_after', '"balance_after" >= 0')
@Index('idx_wallet_transactions_coop_created', ['coopId', 'createdAt'])
export class WalletTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'coop_id', type: 'uuid' })
  coopId: string;

  @Column({ name: 'sub_order_id', type: 'uuid', nullable: true })
  subOrderId: string | null;

  @Index('idx_wallet_transactions_payout_batch_id')
  @Column({ name: 'payout_batch_id', type: 'uuid', nullable: true })
  payoutBatchId: string | null;

  @Column({
    type: 'enum',
    enum: WalletBucket,
    enumName: 'wallet_transactions_bucket_enum',
  })
  bucket: WalletBucket;

  @Column({
    name: 'entry_type',
    type: 'enum',
    enum: WalletTransactionType,
    enumName: 'wallet_transactions_entry_type_enum',
  })
  entryType: WalletTransactionType;

  @Column({
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  amount: number;

  @Column({
    name: 'balance_after',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  balanceAfter: number;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Cooperative, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'coop_id' })
  cooperative: Relation<Cooperative>;

  @ManyToOne(() => SubOrder, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'sub_order_id' })
  subOrder: Relation<SubOrder> | null;

  @ManyToOne(() => PayoutBatch, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'payout_batch_id' })
  payoutBatch: Relation<PayoutBatch> | null;
}
