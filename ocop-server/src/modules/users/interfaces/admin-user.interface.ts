import type { AccountStatus, Role } from '../../../common/enums/index.js';

/**
 * Kiểu dữ liệu trả về cho từng dòng trong danh sách `GET /api/v1/admin/users`.
 * Tuyệt đối KHÔNG chứa `passwordHash` hay thông tin nhạy cảm.
 * Khớp schema `AdminUserSummary` trong `openapi.yaml`.
 */
export interface AdminUserSummary {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: Role.BUYER | Role.HTX;
  accountStatus: AccountStatus;
  createdAt: Date;
}

/**
 * Kiểu dữ liệu trả về khi `PATCH /api/v1/admin/users/:userId/status` thành công.
 */
export interface UpdateUserStatusResponse {
  id: string;
  accountStatus: AccountStatus.ACTIVE | AccountStatus.SUSPENDED;
}

