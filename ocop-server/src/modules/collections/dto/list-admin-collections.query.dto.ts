import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import type { CollectionComputedStatus } from '../interfaces/collection.interface.js';

const COMPUTED_STATUSES: CollectionComputedStatus[] = [
  'DRAFT',
  'UPCOMING',
  'OPEN',
  'SCHEDULED',
  'LIVE',
  'ENDED',
  'DISABLED',
];

export class ListAdminCollectionsQueryDto {
  @IsOptional()
  @IsIn(COMPUTED_STATUSES)
  status?: CollectionComputedStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}

