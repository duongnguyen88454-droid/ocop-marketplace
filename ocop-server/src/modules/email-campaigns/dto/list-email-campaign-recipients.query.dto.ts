import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import type { EmailCampaignRecipientStatus } from '../interfaces/email-campaign.interface.js';

const VALID_RECIPIENT_STATUSES: EmailCampaignRecipientStatus[] = [
  'PENDING',
  'SENT',
  'FAILED',
];

/**
 * Query DTO lọc và phân trang lịch sử gửi email từng Buyer của 1 chiến dịch.
 */
export class ListEmailCampaignRecipientsQueryDto {
  @IsOptional()
  @IsIn(VALID_RECIPIENT_STATUSES)
  status?: EmailCampaignRecipientStatus;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

