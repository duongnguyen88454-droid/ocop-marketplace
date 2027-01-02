import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '../../common/enums/index.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { CreateCollectionDto } from './dto/create-collection.dto.js';
import { ListAdminCollectionsQueryDto } from './dto/list-admin-collections.query.dto.js';
import { ListCollectionSubmissionsQueryDto } from './dto/list-collection-submissions.query.dto.js';
import { ReorderCollectionProductsDto } from './dto/reorder-collection-products.dto.js';
import { ReviewCollectionProductDto } from './dto/review-collection-product.dto.js';
import { SaveCollectionLayoutDto } from './dto/save-collection-layout.dto.js';
import { UpdateCollectionDto } from './dto/update-collection.dto.js';
import type {
  AdminCollectionItem,
  CollectionSubmissionItem,
  DeletedCollectionResult,
} from './interfaces/collection.interface.js';
import { CreateCollectionUseCase } from './use-cases/create-collection.use-case.js';
import { DeleteCollectionUseCase } from './use-cases/delete-collection.use-case.js';
import { GetAdminCollectionDetailUseCase } from './use-cases/get-admin-collection-detail.use-case.js';
import { ListAdminCollectionsUseCase } from './use-cases/list-admin-collections.use-case.js';
import { ListCollectionSubmissionsUseCase } from './use-cases/list-collection-submissions.use-case.js';
import { ReorderCollectionProductsUseCase } from './use-cases/reorder-collection-products.use-case.js';
import { ReviewCollectionProductUseCase } from './use-cases/review-collection-product.use-case.js';
import { SaveCollectionLayoutUseCase } from './use-cases/save-collection-layout.use-case.js';
import { UpdateCollectionUseCase } from './use-cases/update-collection.use-case.js';

/**
 * Controller quản trị Chiến dịch / Bộ sưu tập dành cho `ADMIN` (`/api/v1/admin/collections`).
 * Bảo vệ bởi: `JwtAuthGuard` -> `RolesGuard(ADMIN)`.
 * Hỗ trợ tạo/cập nhật chiến dịch, xem danh sách sản phẩm HTX đăng ký và duyệt/từ chối sản phẩm.
 */
@Controller('admin/collections')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminCollectionsController {
  constructor(
    private readonly listAdminUseCase: ListAdminCollectionsUseCase,
    private readonly getDetailUseCase: GetAdminCollectionDetailUseCase,
    private readonly createUseCase: CreateCollectionUseCase,
    private readonly updateUseCase: UpdateCollectionUseCase,
    private readonly deleteUseCase: DeleteCollectionUseCase,
    private readonly listSubmissionsUseCase: ListCollectionSubmissionsUseCase,
    private readonly reviewProductUseCase: ReviewCollectionProductUseCase,
    private readonly reorderProductsUseCase: ReorderCollectionProductsUseCase,
    private readonly saveLayoutUseCase: SaveCollectionLayoutUseCase,
  ) {}

  // GET /api/v1/admin/collections (danh sách phân trang tất cả chiến dịch kèm trạng thái động & bộ đếm)
  @Get()
  list(@Query() query: ListAdminCollectionsQueryDto): Promise<{
    items: AdminCollectionItem[];
    page: number;
    total: number;
  }> {
    return this.listAdminUseCase.execute(query);
  }

  // GET /api/v1/admin/collections/:collectionId (chi tiết 1 chiến dịch kèm trạng thái 7 giai đoạn & bộ đếm duyệt)
  @Get(':collectionId')
  getDetail(
    @Param('collectionId', new ParseUUIDPipe()) collectionId: string,
  ): Promise<AdminCollectionItem> {
    return this.getDetailUseCase.execute(collectionId);
  }

  // POST /api/v1/admin/collections (tạo chiến dịch / bộ sưu tập mới; mặc định Nháp isActive = false)
  @Post()
  create(@Body() dto: CreateCollectionDto): Promise<AdminCollectionItem> {
    return this.createUseCase.execute(dto);
  }

  // PATCH /api/v1/admin/collections/:collectionId (cập nhật chiến dịch; tự động áp dụng quy tắc khóa tiêu chí/lịch khi đã có HTX đăng ký)
  @Patch(':collectionId')
  update(
    @Param('collectionId', new ParseUUIDPipe()) collectionId: string,
    @Body() dto: UpdateCollectionDto,
  ): Promise<AdminCollectionItem> {
    return this.updateUseCase.execute(collectionId, dto);
  }

  // DELETE /api/v1/admin/collections/:collectionId (xóa chiến dịch Nháp chưa từng mở và chưa có sản phẩm tham gia)
  @Delete(':collectionId')
  remove(
    @Param('collectionId', new ParseUUIDPipe()) collectionId: string,
  ): Promise<DeletedCollectionResult> {
    return this.deleteUseCase.execute(collectionId);
  }

  // GET /api/v1/admin/collections/:collectionId/submissions (danh sách sản phẩm HTX nộp vào chiến dịch, có thể lọc theo status)
  @Get(':collectionId/submissions')
  listSubmissions(
    @Param('collectionId', new ParseUUIDPipe()) collectionId: string,
    @Query() query: ListCollectionSubmissionsQueryDto,
  ): Promise<CollectionSubmissionItem[]> {
    return this.listSubmissionsUseCase.execute(collectionId, query);
  }

  // PATCH /api/v1/admin/collections/:collectionId/layout (lưu JSON bố cục Puck Page Builder & đồng bộ sortOrder trong 1 Transaction)
  @Patch(':collectionId/layout')
  saveLayout(
    @Param('collectionId', new ParseUUIDPipe()) collectionId: string,
    @Body() dto: SaveCollectionLayoutDto,
  ): Promise<AdminCollectionItem> {
    return this.saveLayoutUseCase.execute(collectionId, dto);
  }

  // PATCH /api/v1/admin/collections/:collectionId/products/reorder (sắp xếp hàng loạt thứ tự hiển thị sản phẩm đã duyệt)
  @Patch(':collectionId/products/reorder')
  reorderProducts(
    @Param('collectionId', new ParseUUIDPipe()) collectionId: string,
    @Body() dto: ReorderCollectionProductsDto,
  ): Promise<CollectionSubmissionItem[]> {
    return this.reorderProductsUseCase.execute(collectionId, dto);
  }

  // PATCH /api/v1/admin/collections/:collectionId/products/:productId/review (duyệt APPROVE hoặc từ chối REJECT sản phẩm tham gia chiến dịch)
  @Patch(':collectionId/products/:productId/review')
  reviewProduct(
    @CurrentUser() user: User,
    @Param('collectionId', new ParseUUIDPipe()) collectionId: string,
    @Param('productId', new ParseUUIDPipe()) productId: string,
    @Body() dto: ReviewCollectionProductDto,
  ): Promise<CollectionSubmissionItem> {
    return this.reviewProductUseCase.execute(
      collectionId,
      productId,
      user.id,
      dto,
    );
  }
}

