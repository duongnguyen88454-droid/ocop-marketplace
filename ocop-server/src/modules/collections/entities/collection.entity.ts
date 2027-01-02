import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import type { CollectionSeasonTag } from '../interfaces/collection.interface.js';
import { CollectionProduct } from './collection-product.entity.js';

@Entity('collections')
export class Collection {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'banner_url', type: 'text', nullable: true })
  bannerUrl: string | null;

  @Column({ name: 'season_tag', type: 'varchar', length: 50, default: 'Mùa vụ' })
  seasonTag: CollectionSeasonTag;

  @Column({ type: 'integer', default: 0 })
  priority: number;

  @Column({ name: 'registration_start', type: 'timestamptz' })
  registrationStart: Date;

  @Column({ name: 'registration_deadline', type: 'timestamptz' })
  registrationDeadline: Date;

  @Column({ name: 'start_date', type: 'timestamptz' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'timestamptz' })
  endDate: Date;

  @Column({ name: 'max_products_per_coop', type: 'integer', default: 3 })
  maxProductsPerCoop: number;

  @Column({ name: 'min_ocop_star', type: 'integer', nullable: true })
  minOcopStar: number | null;

  @Column({ name: 'min_available_stock', type: 'integer', nullable: true })
  minAvailableStock: number | null;

  @Column({ name: 'is_active', type: 'boolean', default: false })
  isActive: boolean;

  @Column({ name: 'show_on_hero', type: 'boolean', default: true })
  showOnHero: boolean;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  @Column({ name: 'layout_config', type: 'jsonb', nullable: true })
  layoutConfig: Record<string, unknown> | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => CollectionProduct, (cp) => cp.collection)
  collectionProducts?: Relation<CollectionProduct>[];
}

