import { Injectable } from '@nestjs/common';
import type { ApproveCertificateResponse } from '../interfaces/certificate.interface.js';
import { CertificatesCommandRepository } from '../repositories/certificates-command.repository.js';

/**
 * Use Case: Admin duyệt chứng nhận OCOP (`POST /api/v1/admin/certificates/:certificateId/approve`).
 * Ghi lại ID Admin duyệt (`reviewedBy`) và bật `isActive = true` + `ocopStar` cho sản phẩm trong Transaction.
 */
@Injectable()
export class ApproveCertificateUseCase {
  constructor(
    private readonly certificatesCommandRepository: CertificatesCommandRepository,
  ) {}

  execute(
    certificateId: string,
    adminId: string,
  ): Promise<ApproveCertificateResponse> {
    return this.certificatesCommandRepository.approveWithLock(
      certificateId,
      adminId,
    );
  }
}
