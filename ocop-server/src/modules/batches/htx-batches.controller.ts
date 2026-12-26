import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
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
import { ApprovedHtxGuard } from '../../common/guards/approved-htx.guard.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { CreateHtxBatchDto } from './dto/create-htx-batch.dto.js';
import { ListHtxBatchesQueryDto } from './dto/list-htx-batches.query.dto.js';
import { ListProductBatchesQueryDto } from './dto/list-product-batches.query.dto.js';
import { UpdateHtxBatchDto } from './dto/update-htx-batch.dto.js';
import type {
  BatchResponse,
  DeletedBatchResult,
  ProductInventorySummary,
} from './interfaces/batch.interface.js';
import { CreateHtxBatchUseCase } from './use-cases/create-htx-batch.use-case.js';
import { DeleteHtxBatchUseCase } from './use-cases/delete-htx-batch.use-case.js';
import { ListHtxBatchesUseCase } from './use-cases/list-htx-batches.use-case.js';
import { ListProductBatchesUseCase } from './use-cases/list-product-batches.use-case.js';
import { UpdateHtxBatchUseCase } from './use-cases/update-htx-batch.use-case.js';

/**
 * Controller quản lý kho lô hàng dành riêng cho `HTX` đã được duyệt (`/api/v1/htx/...`).
 * Bảo vệ bởi: `JwtAuthGuard` -> `RolesGuard(HTX)` -> `ApprovedHtxGuard`.
 */
@Controller('htx')
@UseGuards(JwtAuthGuard, RolesGuard, ApprovedHtxGuard)
@Roles(Role.HTX)
export class HtxBatchesController {
  constructor(
    private readonly createHtxBatchUseCase: CreateHtxBatchUseCase,
    private readonly listProductBatchesUseCase: ListProductBatchesUseCase,
    private readonly listHtxBatchesUseCase: ListHtxBatchesUseCase,
    private readonly updateHtxBatchUseCase: UpdateHtxBatchUseCase,
    private readonly deleteHtxBatchUseCase: DeleteHtxBatchUseCase,
  ) {}

  // GET /api/v1/htx/batches (tổng quan tồn kho gom theo từng sản phẩm của HTX)
  @Get('batches')
  listHtxBatches(
    @CurrentUser() user: User,
    @Query() query: ListHtxBatchesQueryDto,
  ): Promise<PaginatedResult<ProductInventorySummary>> {
    return this.listHtxBatchesUseCase.execute(user.id, query);
  }

  // PATCH /api/v1/htx/batches/:batchId (điều chỉnh remainingQty trong transaction có khóa pessimistic_write)
  @Patch('batches/:batchId')
  updateBatch(
    @CurrentUser() user: User,
    @Param('batchId', ParseUUIDPipe) batchId: string,
    @Body() dto: UpdateHtxBatchDto,
  ): Promise<BatchResponse> {
    return this.updateHtxBatchUseCase.execute(user.id, batchId, dto);
  }

  // DELETE /api/v1/htx/batches/:batchId (xóa lô nhập sai khi chưa phát sinh xuất bán)
  @Delete('batches/:batchId')
  deleteBatch(
    @CurrentUser() user: User,
    @Param('batchId', ParseUUIDPipe) batchId: string,
  ): Promise<DeletedBatchResult> {
    return this.deleteHtxBatchUseCase.execute(user.id, batchId);
  }

  // POST /api/v1/htx/products/:productId/batches (nhập lô hàng mới, trả 201 Created)
  @Post('products/:productId/batches')
  @HttpCode(HttpStatus.CREATED)
  createBatch(
    @CurrentUser() user: User,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: CreateHtxBatchDto,
  ): Promise<BatchResponse> {
    return this.createHtxBatchUseCase.execute(user.id, productId, dto);
  }

  // GET /api/v1/htx/products/:productId/batches (danh sách chi tiết các lô hàng của 1 sản phẩm)
  @Get('products/:productId/batches')
  listProductBatches(
    @CurrentUser() user: User,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Query() query: ListProductBatchesQueryDto,
  ): Promise<PaginatedResult<BatchResponse>> {
    return this.listProductBatchesUseCase.execute(user.id, productId, query);
  }
}
