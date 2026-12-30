import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { ProductBatch } from '../batches/entities/product-batch.entity.js';
import { OcopCertificate } from '../certificates/entities/ocop-certificate.entity.js';
import { CollectionsModule } from '../collections/collections.module.js';
import { CooperativesModule } from '../cooperatives/cooperatives.module.js';
import { SubOrderItem } from '../orders/entities/sub-order-item.entity.js';
import { UsersModule } from '../users/users.module.js';
import { ProductImage } from './entities/product-image.entity.js';
import { Product } from './entities/product.entity.js';
import { WholesaleTier } from './entities/wholesale-tier.entity.js';
import { HtxProductsController } from './htx-products.controller.js';
import { PublicProductsController } from './public-products.controller.js';
import { ProductsCommandRepository } from './repositories/products-command.repository.js';
import { ProductsQueryRepository } from './repositories/products-query.repository.js';
import { PublicProductsQueryRepository } from './repositories/public-products-query.repository.js';
import { CreateHtxProductUseCase } from './use-cases/create-htx-product.use-case.js';
import { GetHtxProductDetailUseCase } from './use-cases/get-htx-product-detail.use-case.js';
import { GetPublicProductDetailUseCase } from './use-cases/get-public-product-detail.use-case.js';
import { ListHtxProductsUseCase } from './use-cases/list-htx-products.use-case.js';
import { ListPublicProductsUseCase } from './use-cases/list-public-products.use-case.js';
import { ResubmitHtxProductUseCase } from './use-cases/resubmit-htx-product.use-case.js';
import { UpdateHtxProductUseCase } from './use-cases/update-htx-product.use-case.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      ProductImage,
      WholesaleTier,
      OcopCertificate,
      ProductBatch,
      SubOrderItem,
    ]),
    AuthModule,
    UsersModule,
    CooperativesModule,
    CollectionsModule,
  ],
  controllers: [HtxProductsController, PublicProductsController],
  providers: [
    ProductsQueryRepository,
    ProductsCommandRepository,
    PublicProductsQueryRepository,
    ListHtxProductsUseCase,
    CreateHtxProductUseCase,
    GetHtxProductDetailUseCase,
    UpdateHtxProductUseCase,
    ResubmitHtxProductUseCase,
    ListPublicProductsUseCase,
    GetPublicProductDetailUseCase,
  ],
  exports: [
    TypeOrmModule,
    ProductsQueryRepository,
    ProductsCommandRepository,
    PublicProductsQueryRepository,
  ],
})
export class ProductsModule {}
