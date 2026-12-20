import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { OcopCertificate } from '../certificates/entities/ocop-certificate.entity.js';
import { CooperativesModule } from '../cooperatives/cooperatives.module.js';
import { UsersModule } from '../users/users.module.js';
import { ProductImage } from './entities/product-image.entity.js';
import { Product } from './entities/product.entity.js';
import { WholesaleTier } from './entities/wholesale-tier.entity.js';
import { HtxProductsController } from './htx-products.controller.js';
import { ProductsCommandRepository } from './repositories/products-command.repository.js';
import { ProductsQueryRepository } from './repositories/products-query.repository.js';
import { CreateHtxProductUseCase } from './use-cases/create-htx-product.use-case.js';
import { GetHtxProductDetailUseCase } from './use-cases/get-htx-product-detail.use-case.js';
import { ListHtxProductsUseCase } from './use-cases/list-htx-products.use-case.js';
import { ResubmitHtxProductUseCase } from './use-cases/resubmit-htx-product.use-case.js';
import { UpdateHtxProductUseCase } from './use-cases/update-htx-product.use-case.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      ProductImage,
      WholesaleTier,
      OcopCertificate,
    ]),
    AuthModule,
    UsersModule,
    CooperativesModule,
  ],
  controllers: [HtxProductsController],
  providers: [
    ProductsQueryRepository,
    ProductsCommandRepository,
    ListHtxProductsUseCase,
    CreateHtxProductUseCase,
    GetHtxProductDetailUseCase,
    UpdateHtxProductUseCase,
    ResubmitHtxProductUseCase,
  ],
  exports: [TypeOrmModule, ProductsQueryRepository, ProductsCommandRepository],
})
export class ProductsModule {}
