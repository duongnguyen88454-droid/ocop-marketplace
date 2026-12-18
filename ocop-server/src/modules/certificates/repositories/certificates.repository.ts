import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { EntityManager } from 'typeorm';
import { DataSource, Repository } from 'typeorm';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { Product } from '../../products/entities/product.entity.js';
import { OcopCertificate } from '../entities/ocop-certificate.entity.js';
import type {
  ApproveCertificateResponse,
  RejectCertificateResponse,
} from '../interfaces/certificate.interface.js';

export interface FindCertificatesParams {
  keyword?: string;
  starRating?: number;
  status?: ApprovalStatus;
  page: number;
  limit: number;
}

export interface CreateCertificateInput {
  productId: string;
  starRating: number;
  decisionNumber: string;
  issueDate: string;
  expiryDate: string;
  certFileUrl: string;
}

/**
 * Kiểm tra xem lỗi từ PostgreSQL có phải lỗi vi phạm ràng buộc UNIQUE (`23505`) hay không.
 * Dùng để bắt trường hợp 2 request nộp chứng nhận `PENDING` cho cùng 1 sản phẩm gửi đồng thời.
 */
function isPgUniqueViolation(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const pgError = error as { code?: unknown; driverError?: { code?: unknown } };
  return pgError.code === '23505' || pgError.driverError?.code === '23505';
}

/**
 * Repository chuyên trách truy vấn & Transaction cho bảng `ocop_certificates` (và cập nhật `products`).
 */
@Injectable()
export class CertificatesRepository {
  constructor(
    @InjectRepository(OcopCertificate)
    private readonly certRepo: Repository<OcopCertificate>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Lấy danh sách chứng nhận OCOP cho màn hình Admin (bản nhẹ).
   *
   * Luồng hoạt động:
   * 1. INNER JOIN sang `products` và `cooperatives` để lấy tên sản phẩm + tên HTX.
   * 2. Chỉ `.select(...)` các cột chữ nhẹ, bỏ qua `cert_file_url` (Base64 rất nặng).
   * 3. Nếu có `status`, lọc theo trạng thái `PENDING` / `APPROVED` / `REJECTED`.
   * 4. Sắp xếp mới nhất lên đầu và phân trang với `getManyAndCount()`.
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
   * Lấy chi tiết 1 chứng nhận OCOP kèm sản phẩm, HTX, người duyệt (`reviewer`) và ảnh `certFileUrl` Base64.
   */
  findDetailById(certificateId: string): Promise<OcopCertificate | null> {
    return this.certRepo.findOne({
      where: { id: certificateId },
      relations: {
        product: { cooperative: true },
        reviewer: true,
      },
    });
  }

  // Tìm sản phẩm theo ID để kiểm tra tồn tại và quyền sở hữu của HTX khi nộp chứng nhận
  findProductById(productId: string): Promise<Product | null> {
    return this.productRepo.findOne({ where: { id: productId } });
  }

  // Kiểm tra nhanh xem sản phẩm có đang có chứng nhận nào ở trạng thái PENDING hay không
  async hasPendingCertificate(productId: string): Promise<boolean> {
    const existing = await this.certRepo.findOne({
      where: { productId, status: ApprovalStatus.PENDING },
      select: { id: true },
    });
    return existing !== null;
  }

  /**
   * Lưu chứng nhận OCOP mới ở trạng thái `PENDING`.
   * Nếu đụng partial unique index `uq_ocop_certificates_one_pending_per_product` trong DB -> ném 409 Conflict.
   */
  async createPendingCertificate(
    input: CreateCertificateInput,
  ): Promise<OcopCertificate> {
    const entity = this.certRepo.create({
      productId: input.productId,
      starRating: input.starRating,
      decisionNumber: input.decisionNumber.trim(),
      issueDate: input.issueDate.slice(0, 10),
      expiryDate: input.expiryDate.slice(0, 10),
      certFileUrl: input.certFileUrl.trim(),
      status: ApprovalStatus.PENDING,
    });

    try {
      return await this.certRepo.save(entity);
    } catch (error: unknown) {
      if (isPgUniqueViolation(error)) {
        throw new ConflictException({
          code: 'CERTIFICATE_PENDING_EXISTS',
          message: 'Sản phẩm đang có chứng nhận OCOP chờ duyệt',
        });
      }
      throw error;
    }
  }

  /**
   * Helper khóa dòng chứng nhận bằng `SELECT ... FOR UPDATE` (`pessimistic_write`)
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
   * Duyệt chứng nhận OCOP trong 1 Transaction ACID:
   * 1. Khóa dòng chứng nhận `PENDING`.
   * 2. Đổi `status = APPROVED`, xóa `reject_reason = null`, ghi `reviewed_by` & `reviewed_at`.
   * 3. Cập nhật bảng `products`: gắn `ocop_star` theo chứng nhận và bật `is_active = true` để sản phẩm mở bán.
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
   * Từ chối chứng nhận OCOP trong 1 Transaction ACID:
   * 1. Khóa dòng chứng nhận `PENDING`.
   * 2. Đổi `status = REJECTED`, lưu `reject_reason`, `reviewed_by`, `reviewed_at`.
   * 3. Không bật `products.is_active` (giữ nguyên trạng thái hiện tại, sản phẩm mới vẫn là `false`).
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
