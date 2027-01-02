import type { ApprovalStatus } from '../../../common/enums/index.js';

export interface FindCertificatesParams {
  keyword?: string;
  starRating?: number;
  status?: ApprovalStatus;
  page: number;
  limit: number;
}

