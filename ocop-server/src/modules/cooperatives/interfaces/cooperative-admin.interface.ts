import type { AccountStatus, ApprovalStatus } from '../../../common/enums/index.js';

/**
 * Thông tin tóm tắt 1 hồ sơ HTX cho màn hình danh sách `GET /api/v1/admin/cooperatives`.
 * Chủ ý KHÔNG chứa `businessLicenseUrl` (ảnh Base64 rất nặng) để tải bảng danh sách thật nhanh.
 */
export interface CoopApplicationSummary {
  coopId: string;
  cooperativeName: string;
  approvalStatus: ApprovalStatus;
  createdAt: Date;
}

/**
 * Thông tin chi tiết hồ sơ HTX cho `GET /api/v1/admin/cooperatives/:coopId`.
 * Gộp thông tin HTX + người đại diện (`user`) + ảnh giấy phép kinh doanh (`businessLicenseUrl`).
 */
export interface CoopApplicationDetail extends CoopApplicationSummary {
  userId: string;
  provinceCode: string;
  fullName: string;
  email: string;
  phone: string | null;
  address: string;
  businessLicenseUrl: string | null;
  rejectReason: string | null;
}

/**
 * Kết quả trả về khi duyệt HTX thành công (`POST /admin/cooperatives/:coopId/approve`).
 */
export interface ApproveCooperativeResponse {
  coopId: string;
  userId: string;
  cooperativeName: string;
  approvalStatus: ApprovalStatus.APPROVED;
  accountStatus: AccountStatus.ACTIVE;
}

/**
 * Kết quả trả về khi từ chối HTX (`POST /admin/cooperatives/:coopId/reject`).
 */
export interface RejectCooperativeResponse {
  coopId: string;
  userId: string;
  cooperativeName: string;
  approvalStatus: ApprovalStatus.REJECTED;
  rejectReason: string;
}
