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
import { Product } from '../../products/entities/product.entity.js';

/**
 * Entity ánh xạ bảng `product_batches` trên Neon PostgreSQL:
 * dùng cho quản lý kho lô hàng FEFO, đọc tồn kho khả dụng (`remainingQty`)
 * và trừ/hoàn kho FEFO khi đặt/hủy đơn.
 */
@Entity('product_batches')
@Check('product_batches_initial_qty_check', '"initial_qty" >= 1')
@Check('product_batches_remaining_qty_check', '"remaining_qty" >= 0')
export class ProductBatch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_product_batches_product_id')
  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @Column({ name: 'batch_code', type: 'varchar', length: 64, unique: true })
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
