import type { Cooperative } from '../../users/entities/cooperative.entity.js';
import type {
  CoopApplicationDetail,
  CoopApplicationSummary,
} from '../interfaces/cooperative-admin.interface.js';

/**
 * Chuyển Entity `Cooperative` sang dạng tóm tắt nhẹ cho API danh sách.
 */
export function toCoopApplicationSummary(
  cooperative: Cooperative,
): CoopApplicationSummary {
  return {
    coopId: cooperative.id,
    cooperativeName: cooperative.cooperativeName,
    approvalStatus: cooperative.approvalStatus,
    createdAt: cooperative.createdAt,
  };
}

/**
 * Chuyển Entity `Cooperative` (đã JOIN `user`) sang dữ liệu chi tiết đầy đủ cho màn hình Admin duyệt hồ sơ.
 * Lưu ý: Trả thêm `rejectReason` để Admin kiểm tra lại lý do nếu hồ sơ từng bị REJECTED.
 */
export function toCoopApplicationDetail(
  cooperative: Cooperative,
): CoopApplicationDetail {
  return {
    ...toCoopApplicationSummary(cooperative),
    userId: cooperative.userId,
    provinceCode: cooperative.provinceCode,
    fullName: cooperative.user.fullName,
    email: cooperative.user.email,
    phone: cooperative.user.phone,
    address: cooperative.address,
    businessLicenseUrl: cooperative.businessLicenseUrl,
    rejectReason: cooperative.rejectReason,
  };
}
