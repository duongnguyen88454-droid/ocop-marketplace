import { Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { ListCertificatesQueryDto } from '../dto/list-certificates.query.dto.js';
import type { OcopCertificateSummary } from '../interfaces/certificate.interface.js';
import { toOcopCertificateSummary } from '../mappers/certificate.mapper.js';
import { CertificatesQueryRepository } from '../repositories/certificates-query.repository.js';

/**
 * Use Case: Lấy danh sách chứng nhận OCOP cho màn hình Admin (`GET /api/v1/admin/certificates`).
 * Chỉ trả thông tin nhẹ (không kèm ảnh Base64) kèm phân trang.
 */
@Injectable()
export class ListCertificatesUseCase {
  constructor(
    private readonly certificatesQueryRepository: CertificatesQueryRepository,
  ) {}

  async execute(
    query: ListCertificatesQueryDto,
  ): Promise<PaginatedResult<OcopCertificateSummary>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const { items, total } =
      await this.certificatesQueryRepository.findAdminCertificates({
        keyword: query.keyword?.trim() || undefined,
        starRating: query.starRating ? Number(query.starRating) : undefined,
        status: query.status,
        page,
        limit,
      });

    return {
      items: items.map(toOcopCertificateSummary),
      page,
      total,
    };
  }
}
