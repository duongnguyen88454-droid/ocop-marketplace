import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { PaginatedResult } from '../../../common/dto/index.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import { ProductsQueryRepository } from '../../products/repositories/products-query.repository.js';
import type { ListProductBatchesQueryDto } from '../dto/list-product-batches.query.dto.js';
import type { BatchResponse } from '../interfaces/batch.interface.js';
import {
  resolveClientBaseUrl,
  toBatchResponse,
} from '../mappers/batch.mapper.js';
import { BatchesQueryRepository } from '../repositories/batches-query.repository.js';

/**
 * Use Case: HTX xem danh sách chi tiết toàn bộ lô hàng của 1 sản phẩm (`GET /api/v1/htx/products/:productId/batches`).
 */
@Injectable()
export class ListProductBatchesUseCase {
  // Tiêm (DI) các service/repository cần dùng: đọc .env, tìm HTX, tìm sản phẩm và truy vấn danh sách lô
  constructor(
    private readonly configService: ConfigService,
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly productsQueryRepository: ProductsQueryRepository,
    private readonly batchesQueryRepository: BatchesQueryRepository,
  ) {}

  async execute(
    userId: string,
    productId: string,
    query: ListProductBatchesQueryDto,
  ): Promise<PaginatedResult<BatchResponse>> {
    // Bước 1: Tìm hồ sơ HTX gắn với tài khoản đang đăng nhập (không có -> 403)
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã của tài khoản này',
      });
    }

    // Bước 2: Kiểm tra sản phẩm có tồn tại trong DB không (không có -> 404)
    const product = await this.productsQueryRepository.findById(productId);
    if (!product) {
      throw new NotFoundException({
        code: 'PRODUCT_NOT_FOUND',
        message: 'Không tìm thấy sản phẩm',
      });
    }

    // Bước 3: Chặn xem chéo dữ liệu — chỉ cho phép chủ sở hữu HTX xem lô hàng của sản phẩm mình (khác HTX -> 403)
    if (product.coopId !== cooperative.id) {
      throw new ForbiddenException({
        code: 'PRODUCT_FORBIDDEN',
        message: 'Bạn không có quyền xem lô hàng của hợp tác xã khác',
      });
    }

    // Bước 4: Chuẩn hóa tham số phân trang và ngưỡng cảnh báo sắp hết hạn (dùng giá trị mặc định nếu FE không truyền)
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const expiringInDays = query.expiringInDays ?? 7;

    // Bước 5: Truy vấn danh sách lô theo productId, lọc keyword/stockStatus và sắp xếp FEFO (hết hạn sớm lên đầu)
    const { batches, total } =
      await this.batchesQueryRepository.findProductBatches({
        productId: product.id,
        // Cắt khoảng trắng thừa; nếu rỗng thì đổi thành undefined để repository bỏ qua điều kiện ILIKE
        keyword: query.keyword?.trim() || undefined,
        stockStatus: query.stockStatus,
        expiringInDays,
        page,
        limit,
      });

    // Bước 6: Lấy domain FE hiện tại (CLIENT_URL / FRONTEND_URL) một lần trước vòng lặp để tạo qrCodeUrl động
    const clientBaseUrl = resolveClientBaseUrl(this.configService);

    // Bước 7: Map entity ProductBatch -> BatchResponse (tính stockStatus, isExpiringSoon, qrCodeUrl) và trả kết quả phân trang
    return {
      items: batches.map((batch) =>
        toBatchResponse(batch, expiringInDays, clientBaseUrl),
      ),
      page,
      total,
    };
  }
}

