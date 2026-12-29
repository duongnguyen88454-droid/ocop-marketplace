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
import { CreateStoryUseCase } from './use-cases/create-story.use-case.js';
import { GetManageStoryByIdUseCase } from './use-cases/get-manage-story-by-id.use-case.js';
import { GetPublicStoryBySlugUseCase } from './use-cases/get-public-story-by-slug.use-case.js';
import { ListManageStoriesUseCase } from './use-cases/list-manage-stories.use-case.js';
import { ListPublicStoriesUseCase } from './use-cases/list-public-stories.use-case.js';
import { ReviewStoryUseCase } from './use-cases/review-story.use-case.js';
import { UpdateStoryUseCase } from './use-cases/update-story.use-case.js';

/**
 * Controller hợp nhất cho phân hệ Câu chuyện HTX (`/api/v1/stories`), khớp 100% `openapi.yaml`.
 * - Công khai: `GET /stories`, `GET /stories/:slug`
 * - HTX & ADMIN: `GET /stories/manage`, `POST /stories`, `PATCH /stories/:storyId`
 * - Chỉ ADMIN: `PATCH /stories/:storyId/review`
 */
@Controller('stories')
export class StoriesController {
  constructor(
    private readonly listPublicStoriesUseCase: ListPublicStoriesUseCase,
    private readonly getPublicStoryBySlugUseCase: GetPublicStoryBySlugUseCase,
    private readonly listManageStoriesUseCase: ListManageStoriesUseCase,
    private readonly getManageStoryByIdUseCase: GetManageStoryByIdUseCase,
    private readonly createStoryUseCase: CreateStoryUseCase,
    private readonly updateStoryUseCase: UpdateStoryUseCase,
    private readonly reviewStoryUseCase: ReviewStoryUseCase,
  ) {}

  @Get()
  listPublic(
    @Query() query: ListPublicStoriesQueryDto,
  ): Promise<PaginatedResult<PublicStorySummary>> {
    return this.listPublicStoriesUseCase.execute(query);
  }

  // Đặt trước `:slug` để `/stories/manage` không bị bắt nhầm là slug
  @Get('manage')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.HTX, Role.ADMIN)
  listManage(
    @CurrentUser() user: User,
    @Query() query: ListManageStoriesQueryDto,
  ): Promise<ManageStoriesResponse> {
    return this.listManageStoriesUseCase.execute(user, query);
  }

  @Get('manage/:storyId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.HTX, Role.ADMIN)
  getManageById(
    @CurrentUser() user: User,
    @Param('storyId', ParseUUIDPipe) storyId: string,
  ): Promise<ManageStoryItem> {
    return this.getManageStoryByIdUseCase.execute(user, storyId);
  }

  @Get(':slug')
  getBySlug(@Param('slug') slug: string): Promise<PublicStoryDetail> {
    return this.getPublicStoryBySlugUseCase.execute(slug);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.HTX, Role.ADMIN)
  create(
    @CurrentUser() user: User,
    @Body() dto: CreateStoryDto,
  ): Promise<ManageStoryItem> {
    return this.createStoryUseCase.execute(user, dto);
  }

  @Patch(':storyId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.HTX, Role.ADMIN)
  update(
    @CurrentUser() user: User,
    @Param('storyId', ParseUUIDPipe) storyId: string,
    @Body() dto: UpdateStoryDto,
  ): Promise<ManageStoryItem> {
    return this.updateStoryUseCase.execute(user, storyId, dto);
  }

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

