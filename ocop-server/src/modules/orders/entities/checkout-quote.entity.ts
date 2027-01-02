import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import type { CheckoutQuoteSnapshot } from '../interfaces/order.interface.js';

/**
 * Entity ánh xạ bảng `checkout_quotes` (Báo giá tạm 10 phút) đã có trên Neon PostgreSQL.
 */
@Entity('checkout_quotes')
export class CheckoutQuote {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_checkout_quotes_buyer_id')
  @Column({ name: 'buyer_id', type: 'uuid' })
  buyerId: string;

  @Column({ name: 'snapshot_json', type: 'jsonb' })
  snapshotJson: CheckoutQuoteSnapshot;

  @Column({ name: 'total_amount', type: 'double precision' })
  totalAmount: number;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  @Column({ name: 'is_used', type: 'boolean', default: false })
  isUsed: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'buyer_id' })
  buyer: Relation<User>;
}
