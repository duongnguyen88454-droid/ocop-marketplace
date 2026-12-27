import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { IMAGE_URL_OR_BASE64_REGEX } from '../../../common/constants/image-url.constant.js';
import {
  normalizeProvinceCodeV2,
  VALID_PROVINCE_CODES_V2,
} from '../../../common/constants/vietnam-provinces.constant.js';

export class RegisterHtxDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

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

  @Transform(({ value }) => normalizeProvinceCodeV2(value))
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng chọn tỉnh/thành phố' })
  @IsIn(VALID_PROVINCE_CODES_V2, {
    message: 'Mã tỉnh/thành phố không hợp lệ theo danh mục hành chính v2',
  })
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
  @Matches(IMAGE_URL_OR_BASE64_REGEX, {
    message: 'businessLicenseUrl must be a valid image URL',
  })
  businessLicenseUrl: string;
}

