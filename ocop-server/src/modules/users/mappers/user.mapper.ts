import type { Role } from '../../../common/enums/index.js';
import type { AuthUserResponse } from '../../auth/interfaces/auth.interface.js';
import type { User } from '../entities/user.entity.js';
import type { AdminUserSummary } from '../interfaces/admin-user.interface.js';

/**
 * Mapper: Chuyển Entity `User` từ DB thành object trả về API (ẩn trường nhạy cảm như `passwordHash`).
 */
export function toAuthUserResponse(user: User): AuthUserResponse {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    accountStatus: user.accountStatus,
  };
}

/**
 * Chuyển Entity `User` thành `AdminUserSummary` cho màn hình danh sách Admin.
 */
export function toAdminUserSummary(user: User): AdminUserSummary {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role as Role.BUYER | Role.HTX,
    accountStatus: user.accountStatus,
    createdAt: user.createdAt,
  };
}


