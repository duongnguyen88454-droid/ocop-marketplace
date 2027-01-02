import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MaxLength,
} from 'class-validator';

/**
 * DTO tạo chiến dịch email mới ở trạng thái Nháp (`DRAFT`).
 */
export class CreateEmailCampaignDto {
  @IsOptional()
  @IsUUID()
  collectionId?: string | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  subject: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  headline: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  bodyText: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  bannerUrl?: string | null;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  ctaLabel?: string;

  @IsUrl({ require_tld: false })
  ctaUrl: string;
}

