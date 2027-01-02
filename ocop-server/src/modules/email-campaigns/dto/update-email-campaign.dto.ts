import {
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MaxLength,
} from 'class-validator';

/**
 * DTO cập nhật chiến dịch email đang ở trạng thái `DRAFT` hoặc `SCHEDULED`.
 */
export class UpdateEmailCampaignDto {
  @IsOptional()
  @IsUUID()
  collectionId?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  subject?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  headline?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  bodyText?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  bannerUrl?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  ctaLabel?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  ctaUrl?: string;

  // Chỉ áp dụng khi chiến dịch đang ở trạng thái SCHEDULED để dời lịch gửi
  @IsOptional()
  @IsISO8601()
  scheduledAt?: string;
}

