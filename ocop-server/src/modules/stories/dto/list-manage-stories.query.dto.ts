import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  VIETNAM_REGIONS,
  type VietnamRegion,
} from '../../../common/constants/vietnam-provinces.constant.js';
import {
  STORY_STATUSES,
  type StoryStatus,
} from '../interfaces/story.interface.js';

export class ListManageStoriesQueryDto {
  @IsOptional()
  @IsIn(STORY_STATUSES)
  status?: StoryStatus;

  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  hasPendingEdit?: boolean;

  @IsOptional()
  @IsIn(VIETNAM_REGIONS)
  region?: VietnamRegion;

  @IsOptional()
  @IsUUID()
  coopId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  keyword?: string;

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

