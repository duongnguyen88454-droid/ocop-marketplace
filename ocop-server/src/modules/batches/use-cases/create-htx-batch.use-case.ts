import { randomBytes } from 'node:crypto';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import { ProductsQueryRepository } from '../../products/repositories/products-query.repository.js';
import type { CreateHtxBatchDto } from '../dto/create-htx-batch.dto.js';
import type { BatchResponse } from '../interfaces/batch.interface.js';
import { getTodayIsoDate, toBatchResponse } from '../mappers/batch.mapper.js';
import { BatchesCommandRepository } from '../repositories/batches-command.repository.js';

// Số lần thử lại tối đa nếu mã lô ngẫu nhiên vô tình trùng với mã đã tồn tại trong DB
const MAX_BATCH_CODE_RETRIES = 5;

// Sinh mã lô hàng định dạng `LOT-YYYYMMDD-XXXX` (ngày sản xuất + 4 ký tự hex ngẫu nhiên viết hoa)
function generateBatchCode(originDate: string): string {
  const datePart = originDate.replaceAll('-', '');
  const randomSuffix = randomBytes(2).toString('hex').toUpperCase();
  return `LOT-${datePart}-${randomSuffix}`;
}

// Kiểm tra lỗi trả về từ PostgreSQL có phải lỗi trùng khóa duy nhất UNIQUE (mã lỗi 23505) hay không
function isUniqueConstraintError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const pgCode =
    (error as { code?: string; driverError?: { code?: string } }).code ??
    (error as { driverError?: { code?: string } }).driverError?.code;
  return pgCode === '23505';
}

/**
 * Use Case: HTX nhập lô hàng mới cho sản phẩm (`POST /api/v1/htx/products/:productId/batches`).
 * Tự động sinh `batchCode` duy nhất (`LOT-YYYYMMDD-XXXX`) và `qrCodeUrl = {CLIENT_URL}/trace/{batchCode}`.
 */
@Injectable()
export class CreateHtxBatchUseCase {
  constructor(
    private readonly configService: ConfigService,
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly productsQueryRepository: ProductsQueryRepository,
    private readonly batchesCommandRepository: BatchesCommandRepository,
  ) {}

  // Lấy domain gốc của Frontend (ưu tiên CLIENT_URL, fallback FRONTEND_URL, bỏ dấu '/' thừa ở cuối)
  // để ghép thành qrCodeUrl = {domain}/trace/{batchCode} dùng vẽ mã QR và điều hướng khi khách quét
  private resolveClientBaseUrl(): string {
    const configured =
      this.configService.get<string>('CLIENT_URL') ??
      this.configService.get<string>('FRONTEND_URL') ??
      'http://localhost:5173';
    const firstOrigin = configured.split(',')[0]?.trim() || 'http://localhost:5173';
    return firstOrigin.replace(/\/+$/, '');
  }

  async execute(
    userId: string,
    productId: string,
    dto: CreateHtxBatchDto,
  ): Promise<BatchResponse> {
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã của tài khoản này',
      });
    }

    const product = await this.productsQueryRepository.findById(productId);
    if (!product) {
      throw new NotFoundException({
        code: 'PRODUCT_NOT_FOUND',
        message: 'Không tìm thấy sản phẩm',
      });
    }

    if (product.coopId !== cooperative.id) {
      throw new ForbiddenException({
        code: 'PRODUCT_FORBIDDEN',
        message: 'Bạn không có quyền nhập lô cho sản phẩm của hợp tác xã khác',
      });
    }

    const originDate = dto.originDate.slice(0, 10);
    const expiryDate = dto.expiryDate.slice(0, 10);
    const today = getTodayIsoDate();

    if (expiryDate <= originDate) {
      throw new BadRequestException({
        code: 'INVALID_BATCH_DATE_RANGE',
        message: 'Hạn sử dụng phải lớn hơn ngày sản xuất',
      });
    }

    if (expiryDate < today) {
      throw new BadRequestException({
        code: 'BATCH_ALREADY_EXPIRED',
        message: 'Không thể nhập lô hàng đã quá hạn sử dụng',
      });
    }

    const clientBaseUrl = this.resolveClientBaseUrl();

    for (let attempt = 0; attempt < MAX_BATCH_CODE_RETRIES; attempt += 1) {
      const batchCode = generateBatchCode(originDate);
      const qrCodeUrl = `${clientBaseUrl}/trace/${batchCode}`;

      try {
        const created = await this.batchesCommandRepository.createBatch({
          productId: product.id,
          batchCode,
          originDate,
          expiryDate,
          initialQty: dto.quantity,
          remainingQty: dto.quantity,
          qrCodeUrl,
        });
        return toBatchResponse(created);
      } catch (error) {
        if (
          isUniqueConstraintError(error) &&
          attempt < MAX_BATCH_CODE_RETRIES - 1
        ) {
          continue;
        }
        throw error;
      }
    }

    throw new BadRequestException({
      code: 'BATCH_CODE_GENERATION_FAILED',
      message: 'Không thể tạo mã lô hàng duy nhất, vui lòng thử lại',
    });
  }
}

