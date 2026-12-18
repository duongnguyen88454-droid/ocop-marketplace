import {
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
import { ApprovalStatus } from '../../../common/enums/index.js';
import { Product } from '../../products/entities/product.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity('ocop_certificates')
@Index('uq_ocop_certificates_one_pending_per_product', ['productId'], {
  unique: true,
  where: `"status" = 'PENDING'`,
})
export class OcopCertificate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_ocop_certificates_product_id')
  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @Column({ name: 'star_rating', type: 'smallint' })
  starRating: number;

  // Số quyết định công nhận sản phẩm đó
  @Column({ name: 'decision_number', type: 'varchar', length: 100 })
  decisionNumber: string;

  @Column({ name: 'issue_date', type: 'date' })
  issueDate: string;

  @Column({ name: 'expiry_date', type: 'date' })
  expiryDate: string;

  @Column({ name: 'cert_file_url', type: 'text' })
  certFileUrl: string;

  @Column({
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.PENDING,
  })
  status: ApprovalStatus;

  @Column({ name: 'reject_reason', type: 'text', nullable: true })
  rejectReason: string | null;

  @Column({ name: 'reviewed_by', type: 'uuid', nullable: true })
  reviewedBy: string | null;

  @Column({ name: 'reviewed_at', type: 'timestamptz', nullable: true })
  reviewedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Product, (product) => product.certificates, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Relation<Product>;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'reviewed_by' })
  reviewer?: Relation<User> | null;
}

