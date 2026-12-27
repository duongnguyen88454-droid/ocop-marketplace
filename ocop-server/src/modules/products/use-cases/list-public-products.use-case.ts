import { BadRequestException, Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { ListPublicProductsQueryDto } from '../dto/list-public-products.query.dto.js';
import type { PublicProductCard } from '../interfaces/public-product.interface.js';
import { PublicProductsQueryRepository } from '../repositories/public-products-query.repository.js';

/**
 * Use Case: Duyệt danh sách sản phẩm OCOP công khai (`GET /api/v1/products`, API #7).
 * Hỗ trợ tìm kiếm theo tên, sao OCOP, mã tỉnh, HTX, hàng tươi/khô, khoảng giá và sắp xếp.
 */
@Injectable()
export class ListPublicProductsUseCase {
  constructor(
    private readonly publicProductsQueryRepository: PublicProductsQueryRepository,
  ) {}

  async execute(
    query: ListPublicProductsQueryDto,
  ): Promise<PaginatedResult<PublicProductCard>> {
    // Bước 1: Chặn sớm trường hợp người dùng truyền khoảng giá ngược (minPrice > maxPrice -> 400 Bad Request)
    if (
      query.minPrice !== undefined &&
      query.maxPrice !== undefined &&
      query.minPrice > query.maxPrice
    ) {
      throw new BadRequestException({
        code: 'INVALID_PRICE_RANGE',
        message: 'Giá tối thiểu (minPrice) không được lớn hơn giá tối đa (maxPrice)',
      });
    }

    // Bước 2: Gán giá trị mặc định (nếu có từ khóa mà chưa chọn sortBy thì mặc định xếp theo độ liên quan 3 tầng)
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const sortBy =
      query.sortBy ?? (query.keyword?.trim() ? 'relevance' : 'newest');

    // Bước 3: Giao cho PublicProductsQueryRepository truy vấn DB kèm lọc, sắp xếp và phân trang
    const { items, total } =
      await this.publicProductsQueryRepository.findPublicProducts({
        keyword: query.keyword,
        // DTO nhận ocopStar dạng chuỗi '3'|'4'|'5', ép về number để khớp cột integer trong bảng products
        ocopStar: query.ocopStar ? Number(query.ocopStar) : undefined,
        provinceCode: query.provinceCode,
        region: query.region,
        coopId: query.coopId,
        isPerishable: query.isPerishable,
        minPrice: query.minPrice,
        maxPrice: query.maxPrice,
        sortBy,
        page,
        limit,
      });

    // Bước 4: Đóng gói đúng cấu trúc phân trang chuẩn { items, page, total }
    return { items, page, total };
  }
}
