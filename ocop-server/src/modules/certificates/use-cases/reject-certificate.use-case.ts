import { Injectable } from '@nestjs/common';
import type { RejectReasonDto } from '../../../common/dto/index.js';
import type { RejectCertificateResponse } from '../interfaces/certificate.interface.js';
import { CertificatesCommandRepository } from '../repositories/certificates-command.repository.js';

/**
 * Use Case: Admin từ chối chứng nhận OCOP (`POST /api/v1/admin/certificates/:certificateId/reject`).
 * Lưu `rejectReason` và `reviewedBy`, giữ nguyên sản phẩm ở trạng thái chưa mở bán.
 */
@Injectable()
export class RejectCertificateUseCase {
  constructor(
    private readonly certificatesCommandRepository: CertificatesCommandRepository,
  ) {}

  execute(
    certificateId: string,
    dto: RejectReasonDto,
    adminId: string,
  ): Promise<RejectCertificateResponse> {
    return this.certificatesCommandRepository.rejectWithLock(
      certificateId,
      adminId,
      dto.reason,
    );
  }
}
