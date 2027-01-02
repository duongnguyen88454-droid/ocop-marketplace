import { Injectable, NotFoundException } from '@nestjs/common';
import type { OcopCertificateDetail } from '../interfaces/certificate.interface.js';
import { toOcopCertificateDetail } from '../mappers/certificate.mapper.js';
import { CertificatesQueryRepository } from '../repositories/certificates-query.repository.js';

/**
 * Use Case: Xem chi tiết 1 chứng nhận OCOP (`GET /api/v1/admin/certificates/:certificateId`).
 * Trả đầy đủ thông tin sản phẩm, HTX, người duyệt và ảnh `certFileUrl` Base64; không thấy trả 404.
 */
@Injectable()
export class GetCertificateDetailUseCase {
  constructor(
    private readonly certificatesQueryRepository: CertificatesQueryRepository,
  ) {}

  async execute(certificateId: string): Promise<OcopCertificateDetail> {
    const cert =
      await this.certificatesQueryRepository.findDetailById(certificateId);

    if (!cert) {
      throw new NotFoundException({
        code: 'CERTIFICATE_NOT_FOUND',
        message: 'Không tìm thấy chứng nhận OCOP',
      });
    }

    return toOcopCertificateDetail(cert);
  }
}
