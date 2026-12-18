import { Injectable } from '@nestjs/common';
import type { RejectReasonDto } from '../../../common/dto/index.js';
import type { RejectCertificateResponse } from '../interfaces/certificate.interface.js';
import { CertificatesRepository } from '../repositories/certificates.repository.js';

/**
 * Use Case: Admin từ chối chứng nhận OCOP (`POST /api/v1/admin/certificates/:certificateId/reject`).
 * Lưu `rejectReason` và `reviewedBy`, giữ nguyên sản phẩm ở trạng thái chưa mở bán.
 */
@Injectable()
export class RejectCertificateUseCase {
  constructor(
    private readonly certificatesRepository: CertificatesRepository,
  ) {}

  execute(
    certificateId: string,
    dto: RejectReasonDto,
    adminId: string,
  ): Promise<RejectCertificateResponse> {
    return this.certificatesRepository.rejectWithLock(
      certificateId,
      adminId,
      dto.reason,
    );
  }
}
