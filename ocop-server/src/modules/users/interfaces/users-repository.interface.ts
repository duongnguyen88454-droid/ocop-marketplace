import type { AccountStatus, Role } from '../../../common/enums/index.js';

export interface FindAdminUsersParams {
  keyword?: string;
  role?: Role.BUYER | Role.HTX;
  status?: AccountStatus;
  page: number;
  limit: number;
}

export interface CreateBuyerInput {
  email: string;
  passwordHash: string;
  fullName: string;
  phone: string;
  businessName: string;
  taxCode: string;
  address: string;
  destLat: number;
  destLng: number;
  marketingEmailOptIn: boolean;
}

export interface CreateHtxInput {
  email: string;
  passwordHash: string;
  fullName: string;
  phone: string;
  cooperativeName: string;
  provinceCode: string;
  address: string;
  destLat: number;
  destLng: number;
  businessLicenseUrl: string;
}

