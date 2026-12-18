import type { ApprovalStatus } from '../../../common/enums/index.js';

/**
 * Thông tin tóm tắt 1 chứng nhận OCOP ở danh sách Admin (`GET /admin/certificates`).
 * Chủ ý KHÔNG trả `certFileUrl` (Base64) để tải danh sách nhanh.
 */
export interface OcopCertificateSummary {
  id: string;
  productName: string;
  cooperativeName: string;
  starRating: '3' | '4' | '5';
  status: ApprovalStatus;
  createdAt: Date;
}

/**
 * Thông tin chi tiết 1 chứng nhận OCOP (`GET /admin/certificates/:certificateId`).
 * Bao gồm đầy đủ thông tin sản phẩm, HTX, người duyệt và ảnh `certFileUrl` Base64.
 */
export interface OcopCertificateDetail extends OcopCertificateSummary {
  productId: string;
  coopId: string;
  decisionNumber: string;
  issueDate: string;
  expiryDate: string;
  rejectReason: string | null;
  certFileUrl: string;
  reviewedByName: string | null;
  reviewedAt: Date | null;
}

/**
 * Kết quả khi HTX nộp/gia hạn chứng nhận (`POST /htx/products/:productId/certificates`).
 */
export interface SubmitCertificateResponse {
  id: string;
  status: ApprovalStatus;
}

/**
 * Kết quả khi Admin duyệt chứng nhận (`POST /admin/certificates/:certificateId/approve`).
 */
export interface ApproveCertificateResponse {
  id: string;
  productId: string;
  status: ApprovalStatus.APPROVED;
}

/**
 * Kết quả khi Admin từ chối chứng nhận (`POST /admin/certificates/:certificateId/reject`).
 */
export interface RejectCertificateResponse {
  id: string;
  productId: string;
  status: ApprovalStatus.REJECTED;
  rejectReason: string;
}
