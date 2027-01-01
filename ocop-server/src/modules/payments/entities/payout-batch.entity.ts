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
  UpdateDateColumn,
} from 'typeorm';
import { PayoutBatchStatus } from '../../../common/enums/index.js';
import { bigintNumberTransformer } from '../../../common/utils/bigint-transformer.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { User } from '../../users/entities/user.entity.js';

/**
 * Snapshot thông tin tài khoản ngân hàng pháp nhân HTX & dấu vết các sổ cái/đơn con thuộc bảng kê tuần (SOA).
 * Lưu trong cột `bank_snapshot` (JSONB) để giữ nguyên dấu vết kiểm toán ngay cả khi lệnh Payout bị hủy (`CANCELLED`).
 */
export interface PayoutBankSnapshot {
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  bankBranch: string | null;
  includedLedgerIds?: string[];
  includedSubOrderIds?: string[];
}

/**
 * Entity ánh xạ bảng `payout_batches` (Bảng kê đối soát SOA & lệnh chuyển khoản gộp hàng tuần cho từng HTX).
 */
@Entity('payout_batches')
@Check('chk_payout_batches_total_positive', '"total_amount" > 0')
@Index('idx_payout_batches_status_created_at', ['status', 'createdAt'])
export class PayoutBatch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_payout_batches_coop_id')
  @Column({ name: 'coop_id', type: 'uuid' })
  coopId: string;

  @Column({ name: 'statement_code', type: 'varchar', length: 64, unique: true })
  statementCode: string;

  @Column({ name: 'period_start', type: 'date' })
  periodStart: string;

  @Column({ name: 'period_end', type: 'date' })
  periodEnd: string;

  @Column({
    name: 'total_amount',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  totalAmount: number;

  @Column({ name: 'bank_snapshot', type: 'jsonb' })
  bankSnapshot: PayoutBankSnapshot;

  @Column({
    type: 'enum',
    enum: PayoutBatchStatus,
    enumName: 'payout_batches_status_enum',
    default: PayoutBatchStatus.PENDING_TRANSFER,
  })
  status: PayoutBatchStatus;

  @Column({ name: 'bank_ref', type: 'varchar', length: 120, nullable: true })
  bankRef: string | null;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({ name: 'created_by', type: 'uuid' })
  createdBy: string;

  @Column({ name: 'paid_by', type: 'uuid', nullable: true })
  paidBy: string | null;

  @Column({ name: 'paid_at', type: 'timestamptz', nullable: true })
  paidAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Cooperative, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'coop_id' })
  cooperative: Relation<Cooperative>;

  @ManyToOne(() => User, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'created_by' })
  creator: Relation<User>;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'paid_by' })
  payer: Relation<User> | null;
}
