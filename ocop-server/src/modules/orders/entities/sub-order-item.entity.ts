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
import { ProductBatch } from '../../batches/entities/product-batch.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { SubOrder } from './sub-order.entity.js';

/**
 * Entity ánh xạ bảng `sub_order_items` (Chi tiết sản phẩm gắn từng lô FEFO) trên Neon PostgreSQL.
 */
@Entity('sub_order_items')
export class SubOrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_sub_order_items_sub_order_id')
  @Column({ name: 'sub_order_id', type: 'uuid' })
  subOrderId: string;

  @Index('idx_sub_order_items_product_id')
  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @Index('idx_sub_order_items_batch_id')
  @Column({ name: 'batch_id', type: 'uuid' })
  batchId: string;

  @Column({ name: 'product_name', type: 'varchar' })
  productName: string;

  @Column({ type: 'integer' })
  quantity: number;

  @Column({ name: 'unit_price', type: 'double precision' })
  unitPrice: number;

  @Column({ name: 'line_total', type: 'double precision' })
  lineTotal: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => SubOrder, (subOrder) => subOrder.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'sub_order_id' })
  subOrder: Relation<SubOrder>;

  @ManyToOne(() => Product, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'product_id' })
  product: Relation<Product>;

  @ManyToOne(() => ProductBatch, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'batch_id' })
  batch: Relation<ProductBatch>;
}
