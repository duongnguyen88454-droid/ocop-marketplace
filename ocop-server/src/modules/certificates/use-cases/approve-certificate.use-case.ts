import { Injectable } from '@nestjs/common';
import type { ApproveCertificateResponse } from '../interfaces/certificate.interface.js';
import { CertificatesRepository } from '../repositories/certificates.repository.js';

/**
 * Use Case: Admin duyệt chứng nhận OCOP (`POST /api/v1/admin/certificates/:certificateId/approve`).
 * Ghi lại ID Admin duyệt (`reviewedBy`) và bật `isActive = true` + `ocopStar` cho sản phẩm trong Transaction.
 */
@Injectable()
export class ApproveCertificateUseCase {
  constructor(
    private readonly certificatesRepository: CertificatesRepository,
  ) {}

  execute(
    certificateId: string,
    adminId: string,
  ): Promise<ApproveCertificateResponse> {
    return this.certificatesRepository.approveWithLock(certificateId, adminId);
  }
}
