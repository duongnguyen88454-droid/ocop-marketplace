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
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { User } from '../../users/entities/user.entity.js';

/**
 * Entity ánh xạ bảng `reviews` (Đánh giá chất lượng sản phẩm B2B sau khi giao hàng `DELIVERED`).
 * Ràng buộc duy nhất `(sub_order_id, product_id)` giúp mỗi đơn con chỉ đánh giá 1 lần cho mỗi sản phẩm.
 */
@Entity('reviews')
@Unique('uq_reviews_sub_order_product', ['subOrderId', 'productId'])
@Check('chk_reviews_rating_range', '"rating" BETWEEN 1 AND 5')
@Index('idx_reviews_product_created', ['productId', 'createdAt'])
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'sub_order_id', type: 'uuid' })
  subOrderId: string;

  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @Index('idx_reviews_buyer_id')
  @Column({ name: 'buyer_id', type: 'uuid' })
  buyerId: string;

  @Column({ type: 'smallint' })
  rating: number;

  @Column({ type: 'text', nullable: true })
  comment: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => SubOrder, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sub_order_id' })
  subOrder: Relation<SubOrder>;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Relation<Product>;

  @ManyToOne(() => User, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'buyer_id' })
  buyer: Relation<User>;
}
