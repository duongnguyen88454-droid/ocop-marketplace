import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { ProductBatch } from '../batches/entities/product-batch.entity.js';
import { OcopCertificate } from '../certificates/entities/ocop-certificate.entity.js';
import { ProductImage } from '../products/entities/product-image.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { WholesaleTier } from '../products/entities/wholesale-tier.entity.js';
import { UsersModule } from '../users/users.module.js';
import { CartController } from './cart.controller.js';
import { CartItem } from './entities/cart-item.entity.js';
import { Cart } from './entities/cart.entity.js';
import { CartCommandRepository } from './repositories/cart-command.repository.js';
import { CartQueryRepository } from './repositories/cart-query.repository.js';
import { AddCartItemUseCase } from './use-cases/add-cart-item.use-case.js';
import { GetCartUseCase } from './use-cases/get-cart.use-case.js';
import { RemoveCartItemUseCase } from './use-cases/remove-cart-item.use-case.js';
import { UpdateCartItemUseCase } from './use-cases/update-cart-item.use-case.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Cart,
      CartItem,
      Product,
      ProductImage,
      WholesaleTier,
      OcopCertificate,
      ProductBatch,
    ]),
    AuthModule,
    UsersModule,
  ],
  controllers: [CartController],
  providers: [
    CartQueryRepository,
    CartCommandRepository,
    GetCartUseCase,
    AddCartItemUseCase,
    UpdateCartItemUseCase,
    RemoveCartItemUseCase,
  ],
  exports: [TypeOrmModule, CartQueryRepository, CartCommandRepository],
})
export class CartModule {}
