import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Product } from './product.entity.js';

@Entity('wholesale_tiers')
@Unique('uq_wholesale_tiers_product_min_qty', ['productId', 'minQuantity'])
export class WholesaleTier {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_wholesale_tiers_product_id')
  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @Column({ name: 'min_quantity', type: 'integer' })
  minQuantity: number;

  @Column({ name: 'unit_price', type: 'double precision' })
  unitPrice: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Product, (product) => product.tiers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Relation<Product>;
}

