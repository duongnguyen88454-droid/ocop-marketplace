import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OcopCertificate } from '../entities/ocop-certificate.entity.js';
import type { FindCertificatesParams } from '../interfaces/certificates-repository.interface.js';

/**
 * Repository chuyên trách truy vấn ĐỌC (Query) cho bảng `ocop_certificates`.
 */
@Injectable()
export class CertificatesQueryRepository {
  constructor(
    @InjectRepository(OcopCertificate)
    private readonly certRepo: Repository<OcopCertificate>,
  ) {}

  /**
   * Lấy danh sách chứng nhận OCOP cho màn hình Admin (bản nhẹ, không kèm `cert_file_url`).
   */
  async findAdminCertificates(
    params: FindCertificatesParams,
  ): Promise<{ items: OcopCertificate[]; total: number }> {
    const qb = this.certRepo
      .createQueryBuilder('cert')
      .innerJoin('cert.product', 'product')
      .innerJoin('product.cooperative', 'coop')
      .select([
        'cert.id',
        'cert.starRating',
        'cert.status',
        'cert.createdAt',
        'product.id',
        'product.name',
        'coop.id',
        'coop.cooperativeName',
      ]);

    if (params.status) {
      qb.andWhere('cert.status = :status', { status: params.status });
    }

    if (params.starRating) {
      qb.andWhere('cert.starRating = :starRating', {
        starRating: params.starRating,
      });
    }

    if (params.keyword) {
      qb.andWhere(
        '(product.name ILIKE :kw OR coop.cooperativeName ILIKE :kw OR cert.decisionNumber ILIKE :kw)',
        { kw: `%${params.keyword}%` },
      );
    }

    qb.orderBy('cert.createdAt', 'DESC')
      .skip((params.page - 1) * params.limit)
      .take(params.limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  /**
   * Lấy chi tiết 1 chứng nhận OCOP kèm sản phẩm (ảnh, bảng giá sỉ), HTX, người duyệt và ảnh `certFileUrl` Base64.
   */
  findDetailById(certificateId: string): Promise<OcopCertificate | null> {
    return this.certRepo.findOne({
      where: { id: certificateId },
      relations: {
        product: {
          cooperative: true,
          images: true,
          tiers: true,
        },
        reviewer: true,
      },
    });
  }
}

