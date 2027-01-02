import { Controller, Get, Param } from '@nestjs/common';
import type {
  PublicCollectionDetail,
  PublicCollectionSummary,
} from './interfaces/collection.interface.js';
import { GetPublicCollectionBySlugUseCase } from './use-cases/get-public-collection-by-slug.use-case.js';
import { ListPublicCollectionsUseCase } from './use-cases/list-public-collections.use-case.js';

/**
 * Controller công khai (không cần đăng nhập) cho phân hệ Bộ sưu tập / Chiến dịch dịp lễ (`/api/v1/collections`).
 * Phục vụ khách mua xem danh sách chiến dịch đang LIVE và chi tiết sản phẩm đã duyệt trong từng chiến dịch.
 */
@Controller('collections')
export class PublicCollectionsController {
  constructor(
    private readonly listPublicUseCase: ListPublicCollectionsUseCase,
    private readonly getBySlugUseCase: GetPublicCollectionBySlugUseCase,
  ) {}

  // GET /api/v1/collections (danh sách chiến dịch đang LIVE có ít nhất 1 sản phẩm đã duyệt)
  @Get()
  listLive(): Promise<PublicCollectionSummary[]> {
    return this.listPublicUseCase.execute();
  }

  // GET /api/v1/collections/:slug (chi tiết 1 chiến dịch đang LIVE kèm sản phẩm đã duyệt; trả 404 nếu không tồn tại/đã kết thúc)
  @Get(':slug')
  getBySlug(@Param('slug') slug: string): Promise<PublicCollectionDetail> {
    return this.getBySlugUseCase.execute(slug);
  }
}

