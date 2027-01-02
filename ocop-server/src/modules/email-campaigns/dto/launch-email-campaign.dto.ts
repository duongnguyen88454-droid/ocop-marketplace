import { IsISO8601, IsOptional } from 'class-validator';

/**
 * DTO phát hành chiến dịch email:
 * - Bỏ trống `scheduledAt` -> Gửi ngay (`SENDING`).
 * - Truyền `scheduledAt` -> Hẹn giờ tự động gửi (`SCHEDULED`).
 */
export class LaunchEmailCampaignDto {
  @IsOptional()
  @IsISO8601()
  scheduledAt?: string;
}

