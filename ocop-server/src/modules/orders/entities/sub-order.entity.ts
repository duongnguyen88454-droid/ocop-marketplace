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
import {
  ShippingMethod,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { Order } from './order.entity.js';
import { SubOrderItem } from './sub-order-item.entity.js';

/**
 * Entity ánh xạ bảng `sub_orders` (Đơn hàng con tách theo từng HTX) trên Neon PostgreSQL.
 */
@Entity('sub_orders')
export class SubOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_sub_orders_order_id')
  @Column({ name: 'order_id', type: 'uuid' })
  orderId: string;

  @Index('idx_sub_orders_coop_id')
  @Column({ name: 'coop_id', type: 'uuid' })
  coopId: string;

  @Index('idx_sub_orders_status_confirm_deadline', [
    'orderStatus',
    'confirmDeadlineAt',
  ])
  @Column({
    name: 'order_status',
    type: 'enum',
    enum: SubOrderStatus,
    enumName: 'sub_orders_order_status_enum',
    default: SubOrderStatus.PENDING,
  })
  orderStatus: SubOrderStatus;

  @Column({
    name: 'shipping_method',
    type: 'enum',
    enum: ShippingMethod,
    enumName: 'sub_orders_shipping_method_enum',
    default: ShippingMethod.STANDARD_3PL,
  })
  shippingMethod: ShippingMethod;

  @Column({ name: 'sub_total', type: 'double precision' })
  subTotal: number;

  @Column({ name: 'shipping_fee', type: 'double precision' })
  shippingFee: number;

  @Column({ name: 'tracking_code', type: 'varchar', nullable: true })
  trackingCode: string | null;

  @Column({ name: 'reject_reason', type: 'text', nullable: true })
  rejectReason: string | null;

  @Column({ name: 'delivered_at', type: 'timestamptz', nullable: true })
  deliveredAt: Date | null;

  // Mốc thời gian SLA Tuần 2: 24h HTX xác nhận đơn (auto-cancel) & 48h cảnh báo giao hàng
  @Column({ name: 'confirmed_at', type: 'timestamptz', nullable: true })
  confirmedAt: Date | null;

  @Column({ name: 'confirm_deadline_at', type: 'timestamptz', nullable: true })
  confirmDeadlineAt: Date | null;

  @Column({ name: 'shipped_at', type: 'timestamptz', nullable: true })
  shippedAt: Date | null;

  @Column({ name: 'ship_deadline_at', type: 'timestamptz', nullable: true })
  shipDeadlineAt: Date | null;

  // Thời điểm Buyer bấm xác nhận nhận hàng sớm -> giải ngân ngay và đóng cửa sổ khiếu nại
  @Column({ name: 'buyer_confirmed_at', type: 'timestamptz', nullable: true })
  buyerConfirmedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Order, (order) => order.subOrders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: Relation<Order>;

  @ManyToOne(() => Cooperative, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'coop_id' })
  cooperative: Relation<Cooperative>;

  @OneToMany(() => SubOrderItem, (item) => item.subOrder)
  items?: Relation<SubOrderItem>[];
}
