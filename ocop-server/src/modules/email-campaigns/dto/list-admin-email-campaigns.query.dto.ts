import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import type { EmailCampaignStatus } from '../interfaces/email-campaign.interface.js';

const VALID_CAMPAIGN_STATUSES: EmailCampaignStatus[] = [
  'DRAFT',
  'SCHEDULED',
  'SENDING',
  'COMPLETED',
  'CANCELLED',
];

/**
 * Query DTO lọc và phân trang danh sách chiến dịch email quản trị.
 */
export class ListAdminEmailCampaignsQueryDto {
  @IsOptional()
  @IsIn(VALID_CAMPAIGN_STATUSES)
  status?: EmailCampaignStatus;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsUUID()
  collectionId?: string;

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

