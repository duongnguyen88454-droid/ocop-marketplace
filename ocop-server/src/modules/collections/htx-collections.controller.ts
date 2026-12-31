import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentCooperative } from '../../common/decorators/current-cooperative.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '../../common/enums/index.js';
import { ApprovedHtxGuard } from '../../common/guards/approved-htx.guard.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { Cooperative } from '../users/entities/cooperative.entity.js';
import { SubmitCollectionProductsDto } from './dto/submit-collection-products.dto.js';
import type {
  CollectionSubmissionItem,
  HtxCollectionItem,
} from './interfaces/collection.interface.js';
import { ListHtxCollectionsUseCase } from './use-cases/list-htx-collections.use-case.js';
import { SubmitCollectionProductsUseCase } from './use-cases/submit-collection-products.use-case.js';
import { WithdrawCollectionProductUseCase } from './use-cases/withdraw-collection-product.use-case.js';

/**
 * Controller dành cho Hợp tác xã đã được duyệt (`/api/v1/htx/collections`) xem, đăng ký và rút sản phẩm chiến dịch.
 * Bảo vệ bởi: `JwtAuthGuard` -> `RolesGuard(HTX)` -> `ApprovedHtxGuard` (đã gắn sẵn `request.cooperative`).
 */
@Controller('htx/collections')
@UseGuards(JwtAuthGuard, RolesGuard, ApprovedHtxGuard)
@Roles(Role.HTX)
export class HtxCollectionsController {
  constructor(
    private readonly listHtxCollectionsUseCase: ListHtxCollectionsUseCase,
    private readonly submitProductsUseCase: SubmitCollectionProductsUseCase,
    private readonly withdrawProductUseCase: WithdrawCollectionProductUseCase,
  ) {}

  // GET /api/v1/htx/collections (danh sách chiến dịch đang kích hoạt kèm sản phẩm HTX đã nộp)
  @Get()
  list(
    @CurrentCooperative() cooperative: Cooperative,
  ): Promise<HtxCollectionItem[]> {
    return this.listHtxCollectionsUseCase.execute(cooperative.id);
  }

  // POST /api/v1/htx/collections/:collectionId/products (đăng ký sản phẩm vào chiến dịch trong transaction, kiểm tra 6 tiêu chí)
  @Post(':collectionId/products')
  submitProducts(
    @CurrentCooperative() cooperative: Cooperative,
    @Param('collectionId', new ParseUUIDPipe()) collectionId: string,
    @Body() dto: SubmitCollectionProductsDto,
  ): Promise<CollectionSubmissionItem[]> {
    return this.submitProductsUseCase.execute(cooperative.id, collectionId, dto);
  }

  // PATCH /api/v1/htx/collections/:collectionId/products/:productId/withdraw (rút sản phẩm khỏi chiến dịch; trả 409 nếu đã duyệt và chiến dịch đang LIVE)
  @Patch(':collectionId/products/:productId/withdraw')
  withdrawProduct(
    @CurrentCooperative() cooperative: Cooperative,
    @Param('collectionId', new ParseUUIDPipe()) collectionId: string,
    @Param('productId', new ParseUUIDPipe()) productId: string,
  ): Promise<CollectionSubmissionItem> {
    return this.withdrawProductUseCase.execute(
      cooperative.id,
      collectionId,
      productId,
    );
  }
}
