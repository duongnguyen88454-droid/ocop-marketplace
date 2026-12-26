import {
  IsEmail,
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
  @Matches(IMAGE_URL_OR_BASE64_REGEX, {
    message: 'businessLicenseUrl must be a valid image URL',
  })
  businessLicenseUrl: string;
}

