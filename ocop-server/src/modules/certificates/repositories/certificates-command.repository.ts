import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { DataSource } from 'typeorm';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { Product } from '../../products/entities/product.entity.js';
import { OcopCertificate } from '../entities/ocop-certificate.entity.js';
import type {
  ApproveCertificateResponse,
  RejectCertificateResponse,
} from '../interfaces/certificate.interface.js';

/**
 * Repository chuyên trách thao tác GHI & Transaction (Command) cho bảng `ocop_certificates`.
 */
@Injectable()
export class CertificatesCommandRepository {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * Khóa dòng chứng nhận bằng `SELECT ... FOR UPDATE` (`pessimistic_write`)
   * để chống 2 Admin duyệt hoặc từ chối trùng cùng một chứng nhận.
   */
  private async lockPendingCertificate(
    manager: EntityManager,
    certificateId: string,
  ): Promise<OcopCertificate> {
    const cert = await manager
      .getRepository(OcopCertificate)
      .createQueryBuilder('cert')
      .setLock('pessimistic_write')
      .where('cert.id = :certificateId', { certificateId })
      .getOne();

    if (!cert) {
      throw new NotFoundException({
        code: 'CERTIFICATE_NOT_FOUND',
        message: 'Không tìm thấy chứng nhận OCOP',
      });
    }

    if (cert.status !== ApprovalStatus.PENDING) {
      throw new ConflictException({
        code: 'CERTIFICATE_ALREADY_PROCESSED',
        message: 'Chứng nhận OCOP đã được xử lý trước đó',
      });
    }

    return cert;
  }

  /**
   * Duyệt chứng nhận OCOP trong 1 Transaction ACID và bật `is_active = true` + `ocop_star` cho sản phẩm.
   */
  approveWithLock(
    certificateId: string,
    adminId: string,
  ): Promise<ApproveCertificateResponse> {
    return this.dataSource.transaction(async (manager) => {
      const cert = await this.lockPendingCertificate(manager, certificateId);

      cert.status = ApprovalStatus.APPROVED;
      cert.rejectReason = null;
      cert.reviewedBy = adminId;
      cert.reviewedAt = new Date();
      await manager.save(OcopCertificate, cert);

      await manager.update(
        Product,
        { id: cert.productId },
        { ocopStar: cert.starRating, isActive: true },
      );

      return {
        id: cert.id,
        productId: cert.productId,
        status: ApprovalStatus.APPROVED,
      };
    });
  }

  /**
   * Từ chối chứng nhận OCOP trong 1 Transaction ACID, lưu `reject_reason` và giữ nguyên trạng thái sản phẩm.
   */
  rejectWithLock(
    certificateId: string,
    adminId: string,
    reason: string,
  ): Promise<RejectCertificateResponse> {
    return this.dataSource.transaction(async (manager) => {
      const cert = await this.lockPendingCertificate(manager, certificateId);

      const trimmedReason = reason.trim();
      cert.status = ApprovalStatus.REJECTED;
      cert.rejectReason = trimmedReason;
      cert.reviewedBy = adminId;
      cert.reviewedAt = new Date();
      await manager.save(OcopCertificate, cert);

      return {
        id: cert.id,
        productId: cert.productId,
        status: ApprovalStatus.REJECTED,
        rejectReason: trimmedReason,
      };
    });
  }
}

