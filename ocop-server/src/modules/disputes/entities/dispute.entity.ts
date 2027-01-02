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
import { DisputeDecision, DisputeStatus } from '../../../common/enums/index.js';
import { nullableBigintNumberTransformer } from '../../../common/utils/bigint-transformer.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { User } from '../../users/entities/user.entity.js';

/**
 * Entity ánh xạ bảng `disputes` (Khiếu nại trực tuyến ODR gắn 1-1 với `SubOrder`).
 */
@Entity('disputes')
@Check(
  'chk_disputes_refund_amount_positive',
  '"refund_amount" IS NULL OR "refund_amount" > 0',
)
@Index('idx_disputes_status_created_at', ['status', 'createdAt'])
export class Dispute {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'sub_order_id', type: 'uuid', unique: true })
  subOrderId: string;

  @Index('idx_disputes_buyer_id')
  @Column({ name: 'buyer_id', type: 'uuid' })
  buyerId: string;

  @Column({ type: 'text' })
  reason: string;

  @Column({ name: 'evidence_image_ids', type: 'text', array: true })
  evidenceImageIds: string[];

  @Column({ name: 'chat_screenshot_ids', type: 'text', array: true })
  chatScreenshotIds: string[];

  @Column({ name: 'batch_code', type: 'varchar', length: 64, nullable: true })
  batchCode: string | null;

  @Column({
    type: 'enum',
    enum: DisputeStatus,
    enumName: 'disputes_status_enum',
    default: DisputeStatus.OPEN,
  })
  status: DisputeStatus;

  @Column({
    type: 'enum',
    enum: DisputeDecision,
    enumName: 'disputes_decision_enum',
    nullable: true,
  })
  decision: DisputeDecision | null;

  @Column({
    name: 'refund_amount',
    type: 'bigint',
    nullable: true,
    transformer: nullableBigintNumberTransformer,
  })
  refundAmount: number | null;

  @Column({ name: 'admin_note', type: 'text', nullable: true })
  adminNote: string | null;

  @Column({ name: 'reviewed_by', type: 'uuid', nullable: true })
  reviewedBy: string | null;

  @Column({ name: 'reviewed_at', type: 'timestamptz', nullable: true })
  reviewedAt: Date | null;

  @Column({ name: 'resolved_by', type: 'uuid', nullable: true })
  resolvedBy: string | null;

  @Column({ name: 'resolved_at', type: 'timestamptz', nullable: true })
  resolvedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @OneToOne(() => SubOrder, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sub_order_id' })
  subOrder: Relation<SubOrder>;

  @ManyToOne(() => User, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'buyer_id' })
  buyer: Relation<User>;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'resolved_by' })
  resolver: Relation<User> | null;
}
