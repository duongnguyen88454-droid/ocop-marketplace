import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import type { EmailCampaignRecipientStatus } from '../interfaces/email-campaign.interface.js';
import { EmailCampaign } from './email-campaign.entity.js';

/**
 * Entity ánh xạ bảng `email_campaign_recipients` lưu snapshot từng Buyer và kết quả gửi email.
 * Ràng buộc duy nhất `(campaign_id, user_id)` chống gửi trùng trong cùng 1 chiến dịch.
 */
@Entity('email_campaign_recipients')
@Unique('uq_email_campaign_recipients_campaign_user', ['campaignId', 'userId'])
export class EmailCampaignRecipient {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'campaign_id', type: 'uuid' })
  campaignId: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ name: 'recipient_name', type: 'varchar', length: 255 })
  recipientName: string;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  status: EmailCampaignRecipientStatus;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string | null;

  @Column({ name: 'sent_at', type: 'timestamptz', nullable: true })
  sentAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => EmailCampaign, (campaign) => campaign.recipients, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'campaign_id' })
  campaign?: Relation<EmailCampaign>;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user?: Relation<User>;
}

