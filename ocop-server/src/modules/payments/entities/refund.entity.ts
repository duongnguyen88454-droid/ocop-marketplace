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
import { RefundReasonType, RefundStatus } from '../../../common/enums/index.js';
import { bigintNumberTransformer } from '../../../common/utils/bigint-transformer.js';
import { Order } from '../../orders/entities/order.entity.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { Payment } from './payment.entity.js';

/**
 * Entity ánh xạ bảng `refunds` (Hàng đợi phiếu hoàn tiền cho Buyer).
 * Thống nhất gom cả hoàn tiền do thanh toán trùng và tiền về muộn sau TTL vào nguồn `OVERPAYMENT`.
 */
@Entity('refunds')
@Check('chk_refunds_amount_positive', '"amount" > 0')
@Index('uq_refunds_reference', { synchronize: false })
@Index('idx_refunds_status_created_at', ['status', 'createdAt'])
export class Refund {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_refunds_order_id')
  @Column({ name: 'order_id', type: 'uuid' })
  orderId: string;

  @Column({ name: 'sub_order_id', type: 'uuid', nullable: true })
  subOrderId: string | null;

  @Column({ name: 'payment_id', type: 'uuid' })
  paymentId: string;

  @Index('idx_refunds_buyer_id')
  @Column({ name: 'buyer_id', type: 'uuid' })
  buyerId: string;

  @Column({
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  amount: number;

  @Column({
    name: 'reason_type',
    type: 'enum',
    enum: RefundReasonType,
    enumName: 'refunds_reason_type_enum',
  })
  reasonType: RefundReasonType;

  @Column({
    type: 'enum',
    enum: RefundStatus,
    enumName: 'refunds_status_enum',
    default: RefundStatus.PENDING,
  })
  status: RefundStatus;

  @Column({ name: 'refund_ref', type: 'varchar', length: 120, nullable: true })
  refundRef: string | null;

  @Column({ name: 'admin_note', type: 'text', nullable: true })
  adminNote: string | null;

  @Column({ name: 'processed_by', type: 'uuid', nullable: true })
  processedBy: string | null;

  @Column({ name: 'processed_at', type: 'timestamptz', nullable: true })
  processedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Order, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'order_id' })
  order: Relation<Order>;

  @ManyToOne(() => SubOrder, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'sub_order_id' })
  subOrder: Relation<SubOrder> | null;

  @ManyToOne(() => Payment, { nullable: false, onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'payment_id' })
  payment: Relation<Payment>;

  @ManyToOne(() => User, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'buyer_id' })
  buyer: Relation<User>;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'processed_by' })
  processor: Relation<User> | null;
}
