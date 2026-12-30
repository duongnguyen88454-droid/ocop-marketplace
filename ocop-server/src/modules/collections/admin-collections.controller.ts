import {
  Body,
  Controller,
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
import { ReviewCollectionProductDto } from './dto/review-collection-product.dto.js';
import { UpdateCollectionDto } from './dto/update-collection.dto.js';
import type {
  AdminCollectionItem,
  CollectionSubmissionItem,
} from './interfaces/collection.interface.js';
import { CreateCollectionUseCase } from './use-cases/create-collection.use-case.js';
import { ListAdminCollectionsUseCase } from './use-cases/list-admin-collections.use-case.js';
import { ListCollectionSubmissionsUseCase } from './use-cases/list-collection-submissions.use-case.js';
import { ReviewCollectionProductUseCase } from './use-cases/review-collection-product.use-case.js';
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
    private readonly createUseCase: CreateCollectionUseCase,
    private readonly updateUseCase: UpdateCollectionUseCase,
    private readonly listSubmissionsUseCase: ListCollectionSubmissionsUseCase,
    private readonly reviewProductUseCase: ReviewCollectionProductUseCase,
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

  // POST /api/v1/admin/collections (tạo chiến dịch / bộ sưu tập mới; kiểm tra mốc thời gian & slug duy nhất)
  @Post()
  create(@Body() dto: CreateCollectionDto): Promise<AdminCollectionItem> {
    return this.createUseCase.execute(dto);
  }

  // PATCH /api/v1/admin/collections/:collectionId (cập nhật tiêu đề, mô tả, banner, ưu tiên hoặc bật/tắt chiến dịch)
  @Patch(':collectionId')
  update(
    @Param('collectionId', new ParseUUIDPipe()) collectionId: string,
    @Body() dto: UpdateCollectionDto,
  ): Promise<AdminCollectionItem> {
    return this.updateUseCase.execute(collectionId, dto);
  }

  // GET /api/v1/admin/collections/:collectionId/submissions (danh sách sản phẩm HTX nộp vào chiến dịch, có thể lọc theo status)
  @Get(':collectionId/submissions')
  listSubmissions(
    @Param('collectionId', new ParseUUIDPipe()) collectionId: string,
    @Query() query: ListCollectionSubmissionsQueryDto,
  ): Promise<CollectionSubmissionItem[]> {
    return this.listSubmissionsUseCase.execute(collectionId, query);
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

