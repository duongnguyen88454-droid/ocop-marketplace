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
import { Product } from '../../products/entities/product.entity.js';

/**
 * Entity ánh xạ bảng `product_batches` đã có sẵn trên Neon PostgreSQL.
 * Không sửa đổi cấu trúc bảng, chỉ dùng để đọc tồn kho khả dụng (`remainingQty`)
 * ở Cụm 1/2 và trừ/hoàn kho FEFO ở Cụm 3/4.
 */
@Entity('product_batches')
export class ProductBatch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_product_batches_product_id')
  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @Column({ name: 'batch_code', type: 'varchar', unique: true })
  batchCode: string;

  @Column({ name: 'origin_date', type: 'date' })
  originDate: string;

  @Index('idx_product_batches_expiry_date')
  @Column({ name: 'expiry_date', type: 'date' })
  expiryDate: string;

  @Column({ name: 'initial_qty', type: 'integer' })
  initialQty: number;

  @Column({ name: 'remaining_qty', type: 'integer' })
  remainingQty: number;

  @Column({ name: 'qr_code_url', type: 'text' })
  qrCodeUrl: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Relation<Product>;
}
