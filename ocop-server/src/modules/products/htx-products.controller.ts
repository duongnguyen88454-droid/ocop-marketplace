import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentCooperative } from '../../common/decorators/current-cooperative.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { PaginatedResult } from '../../common/dto/index.js';
import { Role } from '../../common/enums/index.js';
import { ApprovedHtxGuard } from '../../common/guards/approved-htx.guard.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { Cooperative } from '../users/entities/cooperative.entity.js';
import { CreateHtxProductDto } from './dto/create-htx-product.dto.js';
import { ListHtxProductsQueryDto } from './dto/list-htx-products.query.dto.js';
import { UpdateHtxProductDto } from './dto/update-htx-product.dto.js';
import type {
  CreateHtxProductResponse,
  HtxProductDetail,
  HtxProductSummary,
  ProductResponse,
} from './interfaces/htx-product.interface.js';
import { CreateHtxProductUseCase } from './use-cases/create-htx-product.use-case.js';
import { GetHtxProductDetailUseCase } from './use-cases/get-htx-product-detail.use-case.js';
import { ListHtxProductsUseCase } from './use-cases/list-htx-products.use-case.js';
import { ResubmitHtxProductUseCase } from './use-cases/resubmit-htx-product.use-case.js';
import { UpdateHtxProductUseCase } from './use-cases/update-htx-product.use-case.js';

/**
 * Controller quản lý sản phẩm dành riêng cho `HTX` đã được phê duyệt (`/api/v1/htx/products`).
 * Bảo vệ bởi: `JwtAuthGuard` -> `RolesGuard(HTX)` -> `ApprovedHtxGuard` (đã gắn sẵn `request.cooperative`).
 */
@Controller('htx/products')
@UseGuards(JwtAuthGuard, RolesGuard, ApprovedHtxGuard)
@Roles(Role.HTX)
export class HtxProductsController {
  constructor(
    private readonly listHtxProductsUseCase: ListHtxProductsUseCase,
    private readonly createHtxProductUseCase: CreateHtxProductUseCase,
    private readonly getHtxProductDetailUseCase: GetHtxProductDetailUseCase,
    private readonly updateHtxProductUseCase: UpdateHtxProductUseCase,
    private readonly resubmitHtxProductUseCase: ResubmitHtxProductUseCase,
  ) {}

  // GET /api/v1/htx/products?keyword=...&isActive=...&certificateStatus=...&page=1&limit=10
  @Get()
  listProducts(
    @CurrentCooperative() cooperative: Cooperative,
    @Query() query: ListHtxProductsQueryDto,
  ): Promise<PaginatedResult<HtxProductSummary>> {
    return this.listHtxProductsUseCase.execute(cooperative.id, query);
  }

  // POST /api/v1/htx/products (trả 201 Created)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  createProduct(
    @CurrentCooperative() cooperative: Cooperative,
    @Body() dto: CreateHtxProductDto,
  ): Promise<CreateHtxProductResponse> {
    return this.createHtxProductUseCase.execute(cooperative.id, dto);
  }

  // GET /api/v1/htx/products/:productId
  @Get(':productId')
  getProductDetail(
    @CurrentCooperative() cooperative: Cooperative,
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<HtxProductDetail> {
    return this.getHtxProductDetailUseCase.execute(cooperative.id, productId);
  }

  // PATCH /api/v1/htx/products/:productId (sửa thông tin, ảnh, bảng giá sỉ tiers hoặc ẩn/hiện)
  @Patch(':productId')
  updateProduct(
    @CurrentCooperative() cooperative: Cooperative,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: UpdateHtxProductDto,
  ): Promise<ProductResponse> {
    return this.updateHtxProductUseCase.execute(cooperative.id, productId, dto);
  }

  // PUT /api/v1/htx/products/:productId/resubmit (sửa trọn gói sản phẩm + nộp lại chứng nhận OCOP)
  @Put(':productId/resubmit')
  resubmitProduct(
    @CurrentCooperative() cooperative: Cooperative,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: CreateHtxProductDto,
  ): Promise<CreateHtxProductResponse> {
    return this.resubmitHtxProductUseCase.execute(
      cooperative.id,
      productId,
      dto,
    );
  }
}
