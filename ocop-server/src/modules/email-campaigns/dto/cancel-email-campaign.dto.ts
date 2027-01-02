import { IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * DTO hủy chiến dịch email đang ở trạng thái hẹn giờ (`SCHEDULED`).
 */
export class CancelEmailCampaignDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

