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
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '../../common/enums/index.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { AddCartItemDto } from './dto/add-cart-item.dto.js';
import { UpdateCartItemDto } from './dto/update-cart-item.dto.js';
import type { CartResponse } from './interfaces/cart.interface.js';
import { AddCartItemUseCase } from './use-cases/add-cart-item.use-case.js';
import { GetCartUseCase } from './use-cases/get-cart.use-case.js';
import { RemoveCartItemUseCase } from './use-cases/remove-cart-item.use-case.js';
import { UpdateCartItemUseCase } from './use-cases/update-cart-item.use-case.js';

/**
 * Controller Giỏ hàng B2B dành riêng cho `BUYER` (`/api/v1/cart`).
 * Bảo vệ bởi `JwtAuthGuard` -> `RolesGuard(Role.BUYER)` (`HTX` hoặc `ADMIN` gọi vào sẽ bị chặn 403).
 */
@Controller('cart')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.BUYER)
export class CartController {
  constructor(
    private readonly getCartUseCase: GetCartUseCase,
    private readonly addCartItemUseCase: AddCartItemUseCase,
    private readonly updateCartItemUseCase: UpdateCartItemUseCase,
    private readonly removeCartItemUseCase: RemoveCartItemUseCase,
  ) {}

  // API #10: GET /api/v1/cart
  @Get()
  getCart(@CurrentUser() user: User): Promise<CartResponse> {
    return this.getCartUseCase.execute(user.id);
  }

  // API #11: POST /api/v1/cart/items (trả 201 Created)
  @Post('items')
  @HttpCode(HttpStatus.CREATED)
  addItem(
    @CurrentUser() user: User,
    @Body() dto: AddCartItemDto,
  ): Promise<CartResponse> {
    return this.addCartItemUseCase.execute(user.id, dto);
  }

  // API #12: PATCH /api/v1/cart/items/:itemId
  @Patch('items/:itemId')
  updateItemQuantity(
    @CurrentUser() user: User,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() dto: UpdateCartItemDto,
  ): Promise<CartResponse> {
    return this.updateCartItemUseCase.execute(user.id, itemId, dto);
  }

  // API #13: DELETE /api/v1/cart/items/:itemId
  @Delete('items/:itemId')
  removeItem(
    @CurrentUser() user: User,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ): Promise<CartResponse> {
    return this.removeCartItemUseCase.execute(user.id, itemId);
  }
}
