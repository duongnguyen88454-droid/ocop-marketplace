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
import { Collection } from '../../collections/entities/collection.entity.js';
import { User } from '../../users/entities/user.entity.js';
import type { EmailCampaignStatus } from '../interfaces/email-campaign.interface.js';
import { EmailCampaignRecipient } from './email-campaign-recipient.entity.js';

/**
 * Entity ánh xạ bảng `email_campaigns` lưu thông tin chiến dịch email giới thiệu đặc sản theo mùa.
 */
@Entity('email_campaigns')
export class EmailCampaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'collection_id', type: 'uuid', nullable: true })
  collectionId: string | null;

  @Column({ name: 'created_by', type: 'uuid' })
  createdBy: string;

  @Column({ type: 'varchar', length: 255 })
  subject: string;

  @Column({ type: 'varchar', length: 255 })
  headline: string;

  @Column({ name: 'body_text', type: 'text' })
  bodyText: string;

  @Column({ name: 'banner_url', type: 'text', nullable: true })
  bannerUrl: string | null;

  @Column({
    name: 'cta_label',
    type: 'varchar',
    length: 120,
    default: 'Khám phá Bộ sưu tập ngay',
  })
  ctaLabel: string;

  @Column({ name: 'cta_url', type: 'text' })
  ctaUrl: string;

  @Column({ type: 'varchar', length: 20, default: 'DRAFT' })
  status: EmailCampaignStatus;

  @Column({ name: 'scheduled_at', type: 'timestamptz', nullable: true })
  scheduledAt: Date | null;

  @Column({ name: 'sent_at', type: 'timestamptz', nullable: true })
  sentAt: Date | null;

  @Column({ name: 'cancel_reason', type: 'text', nullable: true })
  cancelReason: string | null;

  @Column({ name: 'total_recipients', type: 'integer', default: 0 })
  totalRecipients: number;

  @Column({ name: 'sent_count', type: 'integer', default: 0 })
  sentCount: number;

  @Column({ name: 'failed_count', type: 'integer', default: 0 })
  failedCount: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Collection, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'collection_id' })
  collection?: Relation<Collection> | null;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  creator?: Relation<User>;

  @OneToMany(() => EmailCampaignRecipient, (recipient) => recipient.campaign)
  recipients?: Relation<EmailCampaignRecipient>[];
}

