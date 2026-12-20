import type { ApprovalStatus } from '../../../common/enums/index.js';

export interface FindCooperativesParams {
  keyword?: string;
  status?: ApprovalStatus;
  page: number;
  limit: number;
}

export interface ResubmitCooperativeInput {
  fullName: string;
  phone: string;
  cooperativeName: string;
  provinceCode: string;
  address: string;
  destLat: number;
  destLng: number;
  businessLicenseUrl: string;
}

