import { IsIn, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import type { CollectionReviewAction } from '../interfaces/collection.interface.js';

const REVIEW_ACTIONS: CollectionReviewAction[] = ['APPROVE', 'REJECT'];

export class ReviewCollectionProductDto {
  @IsIn(REVIEW_ACTIONS)
  action: CollectionReviewAction;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  rejectReason?: string;
}

