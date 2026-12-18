import {
  IsNotEmpty,
  IsNumber,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

/**
 * DTO kiểm tra dữ liệu khi HTX bị từ chối (`REJECTED`) chỉnh sửa và nộp lại hồ sơ
 * (`PUT /api/v1/htx/application/resubmit`).
 */
export class ResubmitCooperativeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  fullName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  phone: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  cooperativeName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  provinceCode: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsNumber()
  @Min(-90)
  @Max(90)
  destLat: number;

  @IsNumber()
  @Min(-180)
  @Max(180)
  destLng: number;

  @IsString()
  @IsNotEmpty()
  @Matches(/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i, {
    message: 'businessLicenseUrl must be a valid base64 image data URL',
  })
  businessLicenseUrl: string;
}

