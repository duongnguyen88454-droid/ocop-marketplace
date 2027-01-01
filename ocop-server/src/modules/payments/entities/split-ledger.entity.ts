import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { EscrowStatus } from '../../../common/enums/index.js';
import { bigintNumberTransformer } from '../../../common/utils/bigint-transformer.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';

/**
 * Entity ánh xạ bảng `split_ledgers` (Sổ cái phân tách dòng tiền 1-1 theo từng `SubOrder`).
 * Bất biến kế toán: `subtotal_amount + shipping_pool = gross_amount` và `platform_fee + net_coop_amount = subtotal_amount`.
 */
@Entity('split_ledgers')
@Check(
  'chk_split_ledgers_amounts_non_negative',
  '"gross_amount" >= 0 AND "subtotal_amount" >= 0 AND "shipping_pool" >= 0 AND "platform_fee" >= 0 AND "net_coop_amount" >= 0 AND "released_amount" >= 0 AND "refunded_amount" >= 0',
)
@Index('idx_split_ledgers_escrow_release', ['escrowStatus', 'escrowReleaseAt'])
export class SplitLedger {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'sub_order_id', type: 'uuid', unique: true })
  subOrderId: string;

  @Index('idx_split_ledgers_coop_id')
  @Column({ name: 'coop_id', type: 'uuid' })
  coopId: string;

  @Column({
    name: 'gross_amount',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  grossAmount: number;

  @Column({
    name: 'subtotal_amount',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  subtotalAmount: number;

  @Column({
    name: 'shipping_pool',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  shippingPool: number;

  @Column({
    name: 'platform_fee',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  platformFee: number;

  @Column({
    name: 'net_coop_amount',
    type: 'bigint',
    transformer: bigintNumberTransformer,
  })
  netCoopAmount: number;

  @Column({
    name: 'released_amount',
    type: 'bigint',
    default: '0',
    transformer: bigintNumberTransformer,
  })
  releasedAmount: number;

  @Column({
    name: 'refunded_amount',
    type: 'bigint',
    default: '0',
    transformer: bigintNumberTransformer,
  })
  refundedAmount: number;

  @Column({
    name: 'escrow_status',
    type: 'enum',
    enum: EscrowStatus,
    enumName: 'split_ledgers_escrow_status_enum',
    default: EscrowStatus.HELD,
  })
  escrowStatus: EscrowStatus;

  @Column({ name: 'escrow_release_at', type: 'timestamptz', nullable: true })
  escrowReleaseAt: Date | null;

  @Column({ name: 'released_at', type: 'timestamptz', nullable: true })
  releasedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @OneToOne(() => SubOrder, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sub_order_id' })
  subOrder: Relation<SubOrder>;

  @ManyToOne(() => Cooperative, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'coop_id' })
  cooperative: Relation<Cooperative>;
}
