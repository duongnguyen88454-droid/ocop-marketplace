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
import type { PaginatedResult } from '../../common/dto/index.js';
import { Role } from '../../common/enums/index.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { CreateStoryDto } from './dto/create-story.dto.js';
import { ListManageStoriesQueryDto } from './dto/list-manage-stories.query.dto.js';
import { ListPublicStoriesQueryDto } from './dto/list-public-stories.query.dto.js';
import { ReviewStoryDto } from './dto/review-story.dto.js';
import { UpdateStoryDto } from './dto/update-story.dto.js';
import type {
  ManageStoriesResponse,
  ManageStoryItem,
  PublicStoryDetail,
  PublicStorySummary,
} from './interfaces/story.interface.js';
import { CreateAdminStoryUseCase } from './use-cases/create-admin-story.use-case.js';
import { CreateHtxStoryUseCase } from './use-cases/create-htx-story.use-case.js';
import { GetManageStoryByIdUseCase } from './use-cases/get-manage-story-by-id.use-case.js';
import { GetPublicStoryBySlugUseCase } from './use-cases/get-public-story-by-slug.use-case.js';
import { ListManageStoriesUseCase } from './use-cases/list-manage-stories.use-case.js';
import { ListPublicStoriesUseCase } from './use-cases/list-public-stories.use-case.js';
import { ReviewStoryUseCase } from './use-cases/review-story.use-case.js';
import { UpdateAdminStoryUseCase } from './use-cases/update-admin-story.use-case.js';
import { UpdateHtxStoryUseCase } from './use-cases/update-htx-story.use-case.js';

/**
 * Controller hợp nhất cho phân hệ Câu chuyện HTX (`/api/v1/stories`), khớp 100% `openapi.yaml`.
 * - Công khai (không cần Guard): `GET /api/v1/stories`, `GET /api/v1/stories/:slug`
 * - Quản lý (HTX & ADMIN — bảo vệ bởi `JwtAuthGuard -> RolesGuard(HTX, ADMIN)`):
 *   `GET /api/v1/stories/manage`, `GET /api/v1/stories/manage/:storyId`, `POST /api/v1/stories`, `PATCH /api/v1/stories/:storyId`
 * - Kiểm duyệt (chỉ ADMIN — bảo vệ bởi `JwtAuthGuard -> RolesGuard(ADMIN)`):
 *   `PATCH /api/v1/stories/:storyId/review`
 */
@Controller('stories')
export class StoriesController {
  constructor(
    private readonly listPublicStoriesUseCase: ListPublicStoriesUseCase,
    private readonly getPublicStoryBySlugUseCase: GetPublicStoryBySlugUseCase,
    private readonly listManageStoriesUseCase: ListManageStoriesUseCase,
    private readonly getManageStoryByIdUseCase: GetManageStoryByIdUseCase,
    private readonly createHtxStoryUseCase: CreateHtxStoryUseCase,
    private readonly createAdminStoryUseCase: CreateAdminStoryUseCase,
    private readonly updateHtxStoryUseCase: UpdateHtxStoryUseCase,
    private readonly updateAdminStoryUseCase: UpdateAdminStoryUseCase,
    private readonly reviewStoryUseCase: ReviewStoryUseCase,
  ) {}

  // GET /api/v1/stories (danh sách công khai câu chuyện đã xuất bản, hỗ trợ lọc vùng miền/tỉnh/HTX/từ khóa)
  @Get()
  listPublic(
    @Query() query: ListPublicStoriesQueryDto,
  ): Promise<PaginatedResult<PublicStorySummary>> {
    return this.listPublicStoriesUseCase.execute(query);
  }

  // GET /api/v1/stories/manage (danh sách quản lý cho HTX & ADMIN — đặt trước `:slug` để tránh bắt nhầm route)
  @Get('manage')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.HTX, Role.ADMIN)
  listManage(
    @CurrentUser() user: User,
    @Query() query: ListManageStoriesQueryDto,
  ): Promise<ManageStoriesResponse> {
    return this.listManageStoriesUseCase.execute(user, query);
  }

  // GET /api/v1/stories/manage/:storyId (chi tiết đầy đủ bài viết gồm Markdown & pendingPayload để sửa/duyệt)
  @Get('manage/:storyId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.HTX, Role.ADMIN)
  getManageById(
    @CurrentUser() user: User,
    @Param('storyId', ParseUUIDPipe) storyId: string,
  ): Promise<ManageStoryItem> {
    return this.getManageStoryByIdUseCase.execute(user, storyId);
  }

  // GET /api/v1/stories/:slug (chi tiết công khai 1 câu chuyện đã xuất bản kèm sản phẩm OCOP đính kèm)
  @Get(':slug')
  getBySlug(@Param('slug') slug: string): Promise<PublicStoryDetail> {
    return this.getPublicStoryBySlugUseCase.execute(slug);
  }

  // POST /api/v1/stories (tạo câu chuyện mới — điều phối sang use-case riêng của HTX hoặc ADMIN, trả 201 Created)
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.HTX, Role.ADMIN)
  create(
    @CurrentUser() user: User,
    @Body() dto: CreateStoryDto,
  ): Promise<ManageStoryItem> {
    if (user.role === Role.HTX) {
      return this.createHtxStoryUseCase.execute(user, dto);
    }
    return this.createAdminStoryUseCase.execute(user, dto);
  }

  // PATCH /api/v1/stories/:storyId (chỉnh sửa/gửi duyệt/ghim — điều phối sang use-case riêng của HTX hoặc ADMIN)
  @Patch(':storyId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.HTX, Role.ADMIN)
  update(
    @CurrentUser() user: User,
    @Param('storyId', ParseUUIDPipe) storyId: string,
    @Body() dto: UpdateStoryDto,
  ): Promise<ManageStoryItem> {
    if (user.role === Role.HTX) {
      return this.updateHtxStoryUseCase.execute(user, storyId, dto);
    }
    return this.updateAdminStoryUseCase.execute(storyId, dto);
  }

  // PATCH /api/v1/stories/:storyId/review (ADMIN kiểm duyệt bài viết: APPROVE / REJECT / ARCHIVE)
  @Patch(':storyId/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  review(
    @CurrentUser() admin: User,
    @Param('storyId', ParseUUIDPipe) storyId: string,
    @Body() dto: ReviewStoryDto,
  ): Promise<ManageStoryItem> {
    return this.reviewStoryUseCase.execute(admin, storyId, dto);
  }
}
