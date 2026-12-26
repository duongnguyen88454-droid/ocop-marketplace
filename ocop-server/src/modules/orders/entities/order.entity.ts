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

  @Column({
    name: 'payment_status',
    type: 'enum',
    enum: OrderPaymentStatus,
    enumName: 'orders_payment_status_enum',
    default: OrderPaymentStatus.UNPAID,
  })
  paymentStatus: OrderPaymentStatus;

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
