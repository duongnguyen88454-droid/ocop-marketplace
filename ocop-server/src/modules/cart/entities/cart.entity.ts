import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { CartItem } from './cart-item.entity.js';

/**
 * Entity ánh xạ bảng `carts` đã có trên Neon PostgreSQL.
 * Mỗi Buyer có tối đa 1 bản ghi giỏ hàng (`buyer_id` UNIQUE, xóa user thì CASCADE xóa giỏ).
 */
@Entity('carts')
export class Cart {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'buyer_id', type: 'uuid', unique: true })
  buyerId: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'buyer_id' })
  buyer: Relation<User>;

  @OneToMany(() => CartItem, (item) => item.cart)
  items?: Relation<CartItem>[];
}
