import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import type { VietnamRegion } from '../../../common/constants/vietnam-provinces.constant.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import type {
  StoryPendingPayload,
  StoryStatus,
} from '../interfaces/story.interface.js';
import { StoryProduct } from './story-product.entity.js';

@Entity('stories')
export class Story {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'coop_id', type: 'uuid', nullable: true })
  coopId: string | null;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  slug: string;

  @Column({ name: 'cover_image', type: 'text', nullable: true })
  coverImage: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  region: VietnamRegion | null;

  @Column({ name: 'province_code', type: 'varchar', length: 20, nullable: true })
  provinceCode: string | null;

  @Column({ type: 'text', default: '' })
  content: string;

  @Column({ name: 'pending_payload', type: 'jsonb', nullable: true })
  pendingPayload: StoryPendingPayload | null;

  @Column({ type: 'varchar', length: 20, default: 'DRAFT' })
  status: StoryStatus;

  @Column({ name: 'is_pinned', type: 'boolean', default: false })
  isPinned: boolean;

  @Column({ name: 'pin_order', type: 'smallint', nullable: true })
  pinOrder: number | null;

  @Column({ name: 'seo_title', type: 'varchar', length: 255, nullable: true })
  seoTitle: string | null;

  @Column({ name: 'seo_description', type: 'text', nullable: true })
  seoDescription: string | null;

  @Column({ name: 'reject_reason', type: 'text', nullable: true })
  rejectReason: string | null;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  @Column({ name: 'reviewed_by', type: 'uuid', nullable: true })
  reviewedBy: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Cooperative, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'coop_id' })
  cooperative?: Relation<Cooperative> | null;

  @OneToMany(() => StoryProduct, (sp) => sp.story)
  storyProducts?: Relation<StoryProduct>[];
}

