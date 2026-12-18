import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { CooperativesRepository } from '../../cooperatives/repositories/cooperatives.repository.js';
import type { SubmitOcopCertificateDto } from '../dto/submit-ocop-certificate.dto.js';
import type { SubmitCertificateResponse } from '../interfaces/certificate.interface.js';
import { CertificatesRepository } from '../repositories/certificates.repository.js';

/**
 * Use Case: HTX nộp lại hoặc gia hạn chứng nhận OCOP cho sản phẩm (`POST /api/v1/htx/products/:productId/certificates`).
 *
 * Luồng kiểm tra nghiệp vụ 5 bước:
 * 1. Kiểm tra tài khoản HTX đang đăng nhập đã có hồ sơ HTX được duyệt (`APPROVED`) hay chưa -> chưa trả 403.
 * 2. Kiểm tra sản phẩm `:productId` có tồn tại trong DB không -> không có trả 404.
 * 3. Kiểm tra quyền sở hữu: `product.coopId` phải đúng bằng `cooperative.id` của HTX đang gọi -> sai trả 403.
 * 4. Kiểm tra tính hợp lệ ngày tháng: `expiryDate` phải sau `issueDate` và chưa hết hạn -> sai trả 400.
 * 5. Kiểm tra sản phẩm có đang có chứng nhận `PENDING` chờ duyệt chưa -> có rồi trả 409 Conflict.
 * 6. Lưu bản ghi chứng nhận mới với trạng thái `PENDING`.
 */
@Injectable()
export class SubmitOcopCertificateUseCase {
  constructor(
    private readonly certificatesRepository: CertificatesRepository,
    private readonly cooperativesRepository: CooperativesRepository,
  ) {}

  async execute(
    productId: string,
    dto: SubmitOcopCertificateDto,
    userId: string,
  ): Promise<SubmitCertificateResponse> {
    // Bước 1: Xác minh HTX đã được duyệt
    const cooperative = await this.cooperativesRepository.findByUserId(userId);
    if (
      !cooperative ||
      cooperative.approvalStatus !== ApprovalStatus.APPROVED
    ) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_APPROVED',
        message: 'Hợp tác xã chưa được phê duyệt',
      });
    }

    // Bước 2: Tìm sản phẩm cần nộp/gia hạn chứng nhận
    const product = await this.certificatesRepository.findProductById(productId);
    if (!product) {
      throw new NotFoundException({
        code: 'PRODUCT_NOT_FOUND',
        message: 'Không tìm thấy sản phẩm',
      });
    }

    // Bước 3: Chặn HTX nộp chứng nhận cho sản phẩm của HTX khác
    if (product.coopId !== cooperative.id) {
      throw new ForbiddenException({
        code: 'FORBIDDEN',
        message: 'Bạn không có quyền nộp chứng nhận cho sản phẩm này',
      });
    }

    // Bước 4: Chuẩn hóa YYYY-MM-DD và đối chiếu ngày cấp / ngày hết hạn
    const issueDate = dto.issueDate.slice(0, 10);
    const expiryDate = dto.expiryDate.slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);

    if (expiryDate <= issueDate || expiryDate < today) {
      throw new BadRequestException({
        code: 'INVALID_CERTIFICATE_DATES',
        message: 'Ngày hết hạn phải sau ngày cấp và chưa hết hiệu lực',
      });
    }

    // Bước 5: Mỗi sản phẩm chỉ được có tối đa 1 chứng nhận PENDING tại một thời điểm
    const hasPending =
      await this.certificatesRepository.hasPendingCertificate(productId);
    if (hasPending) {
      throw new ConflictException({
        code: 'CERTIFICATE_PENDING_EXISTS',
        message: 'Sản phẩm đang có chứng nhận OCOP chờ duyệt',
      });
    }

    // Bước 6: Tạo bản ghi mới trạng thái PENDING
    const created = await this.certificatesRepository.createPendingCertificate({
      productId,
      starRating: Number(dto.starRating),
      decisionNumber: dto.decisionNumber,
      issueDate,
      expiryDate,
      certFileUrl: dto.certFileUrl,
    });

    return {
      id: created.id,
      status: created.status,
    };
  }
}
