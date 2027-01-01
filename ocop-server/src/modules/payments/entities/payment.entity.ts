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
import {
  PaymentAttemptStatus,
  PaymentMethod,
} from '../../../common/enums/index.js';
import { bigintNumberTransformer } from '../../../common/utils/bigint-transformer.js';
import { Order } from '../../orders/entities/order.entity.js';

/**
 * Entity ánh xạ bảng `payments` (Lịch sử phiên thanh toán 1 Order — 0..* Payments).
 * Partial unique index `uq_payments_one_paid_per_order` đảm bảo tối đa 1 payment `PAID` cho mỗi `MasterOrder`.
 */
@Entity('payments')
@Check('chk_payments_amount_positive', '"amount" > 0')
@Index('idx_payments_status_created_at', ['status', 'createdAt'])
@Index('uq_payments_one_paid_per_order', ['orderId'], {
  unique: true,
  where: `"status" = 'PAID'`,
})
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_payments_order_id')
  @Column({ name: 'order_id', type: 'uuid' })
  orderId: string;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
    enumName: 'payments_method_enum',
  })
  method: PaymentMethod;

  @Column({ name: 'txn_ref', type: 'varchar', length: 100, unique: true })
  txnRef: string;

  @Column({
    name: 'gateway_txn_no',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  gatewayTxnNo: string | null;

  @Column({
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  amount: number;

  @Column({
    type: 'enum',
    enum: PaymentAttemptStatus,
    enumName: 'payments_status_enum',
    default: PaymentAttemptStatus.PENDING,
  })
  status: PaymentAttemptStatus;

  @Column({ name: 'payment_url', type: 'text', nullable: true })
  paymentUrl: string | null;

  @Column({ name: 'qr_payload', type: 'jsonb', nullable: true })
  qrPayload: Record<string, unknown> | null;

  @Column({ name: 'raw_callback', type: 'jsonb', nullable: true })
  rawCallback: Record<string, unknown> | null;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  @Column({ name: 'paid_at', type: 'timestamptz', nullable: true })
  paidAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Order, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: Relation<Order>;
}
