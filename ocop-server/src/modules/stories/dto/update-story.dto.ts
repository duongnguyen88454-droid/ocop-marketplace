import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import {
  VIETNAM_REGIONS,
  type VietnamRegion,
} from '../../../common/constants/vietnam-provinces.constant.js';
import {
  MAX_PIN_ORDER,
  MAX_STORY_PRODUCTS,
} from '../interfaces/story.interface.js';

export class UpdateStoryDto {
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  coverImage?: string | null;

  @IsOptional()
  @IsIn(VIETNAM_REGIONS)
  region?: VietnamRegion;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  provinceCode?: string | null;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_STORY_PRODUCTS)
  @IsUUID('4', { each: true })
  productIds?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(255)
  seoTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  seoDescription?: string;

  @IsOptional()
  @IsBoolean()
  submitForReview?: boolean;

  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_PIN_ORDER)
  pinOrder?: number | null;
}

