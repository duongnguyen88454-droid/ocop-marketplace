import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { OrderPaymentStatus } from '../../../common/enums/index.js';
import { User } from '../../users/entities/user.entity.js';
import { SubOrder } from './sub-order.entity.js';

/**
 * Entity ánh xạ bảng `orders` (MasterOrder) đã có sẵn trên Neon PostgreSQL.
 */
@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'order_code', type: 'varchar', unique: true })
  orderCode: string;

  @Index('idx_orders_buyer_id')
  @Column({ name: 'buyer_id', type: 'uuid' })
  buyerId: string;

  @Column({ name: 'idempotency_key', type: 'uuid', unique: true })
  idempotencyKey: string;

  @Column({ name: 'receiver_name', type: 'varchar' })
  receiverName: string;

  @Column({ name: 'receiver_phone', type: 'varchar' })
  receiverPhone: string;

  @Column({ name: 'shipping_address', type: 'text' })
  shippingAddress: string;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({ name: 'sub_total', type: 'double precision' })
  subTotal: number;

  @Column({ name: 'shipping_fee', type: 'double precision' })
  shippingFee: number;

  @Column({ name: 'total_amount', type: 'double precision' })
  totalAmount: number;

  @Index('idx_orders_payment_status_expires_at', [
    'paymentStatus',
    'paymentExpiresAt',
  ])
  @Column({
    name: 'payment_status',
    type: 'enum',
    enum: OrderPaymentStatus,
    enumName: 'orders_payment_status_enum',
    default: OrderPaymentStatus.UNPAID,
  })
  paymentStatus: OrderPaymentStatus;

  // Hạn chót thanh toán (mặc định tạo đơn + 15 phút) cho Cronjob tự hủy đơn quá hạn
  @Column({ name: 'payment_expires_at', type: 'timestamptz', nullable: true })
  paymentExpiresAt: Date | null;

  // Ảnh chụp thông tin xuất hóa đơn VAT B2B tại thời điểm đặt đơn
  @Column({ name: 'require_vat_invoice', type: 'boolean', default: false })
  requireVatInvoice: boolean;

  @Column({
    name: 'vat_company_name',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  vatCompanyName: string | null;

  @Column({ name: 'vat_tax_code', type: 'varchar', length: 50, nullable: true })
  vatTaxCode: string | null;

  @Column({ name: 'vat_address', type: 'text', nullable: true })
  vatAddress: string | null;

  @Column({ name: 'vat_email', type: 'varchar', length: 255, nullable: true })
  vatEmail: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => User, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'buyer_id' })
  buyer: Relation<User>;

  @OneToMany(() => SubOrder, (subOrder) => subOrder.order)
  subOrders?: Relation<SubOrder>[];
}
