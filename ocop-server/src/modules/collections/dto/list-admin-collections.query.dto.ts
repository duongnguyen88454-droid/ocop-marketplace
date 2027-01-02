import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import type { CollectionComputedStatus } from '../interfaces/collection.interface.js';

export type AdminCollectionStatusFilter = 'ACTIVE' | CollectionComputedStatus;

const COMPUTED_STATUSES: AdminCollectionStatusFilter[] = [
  'ACTIVE',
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
  status?: AdminCollectionStatusFilter;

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

