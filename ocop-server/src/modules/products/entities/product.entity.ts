import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { ProductImage } from './product-image.entity.js';
import { WholesaleTier } from './wholesale-tier.entity.js';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_products_coop_id')
  @Column({ name: 'coop_id', type: 'uuid' })
  coopId: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'is_perishable', type: 'boolean', default: false })
  isPerishable: boolean;

  @Column({ name: 'weight_kg', type: 'double precision' })
  weightKg: number;

  @Column({ name: 'ocop_star', type: 'smallint', nullable: true })
  ocopStar: number | null;

  // Điểm sao trung bình do khách hàng đánh giá (0 - 5)
  @Column({ name: 'rating_avg', type: 'double precision', default: 0 })
  ratingAvg: number;

  // Tổng số lượng sản phẩm đã bán thành công (cộng atomic khi hoàn tất đơn)
  @Column({ name: 'sold_count', type: 'integer', default: 0 })
  soldCount: number;

  @Column({ name: 'is_active', type: 'boolean', default: false })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Cooperative, (cooperative) => cooperative.products, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'coop_id' })
  cooperative: Relation<Cooperative>;

  @OneToMany(() => ProductImage, (image) => image.product)
  images?: Relation<ProductImage>[];

  @OneToMany(() => WholesaleTier, (tier) => tier.product)
  tiers?: Relation<WholesaleTier>[];

  @OneToMany(() => OcopCertificate, (certificate) => certificate.product)
  certificates?: Relation<OcopCertificate>[];
}

