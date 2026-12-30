import { IsIn, IsOptional } from 'class-validator';
import type { CollectionSubmissionStatus } from '../interfaces/collection.interface.js';

const SUBMISSION_STATUSES: CollectionSubmissionStatus[] = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'WITHDRAWN',
];

export class ListCollectionSubmissionsQueryDto {
  @IsOptional()
  @IsIn(SUBMISSION_STATUSES)
  status?: CollectionSubmissionStatus;
}

