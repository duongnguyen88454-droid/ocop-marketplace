import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import type { CollectionSeasonTag } from '../interfaces/collection.interface.js';

const SEASON_TAGS: CollectionSeasonTag[] = ['TET', 'TRUNG_THU', 'HE', 'MUA_VU'];

export class CreateCollectionDto {
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsString()
  bannerUrl?: string | null;

  @IsOptional()
  @IsIn(SEASON_TAGS)
  seasonTag?: CollectionSeasonTag;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(999)
  priority?: number;

  @IsDateString()
  registrationStart: string;

  @IsDateString()
  registrationDeadline: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  maxProductsPerCoop?: number;

  @IsOptional()
  @IsIn([3, 4, 5])
  minOcopStar?: 3 | 4 | 5 | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  minAvailableStock?: number | null;
}

