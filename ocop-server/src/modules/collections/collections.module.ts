import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { CooperativesModule } from '../cooperatives/cooperatives.module.js';
import { Product } from '../products/entities/product.entity.js';
import { UsersModule } from '../users/users.module.js';
import { AdminCollectionsController } from './admin-collections.controller.js';
import { CollectionProduct } from './entities/collection-product.entity.js';
import { Collection } from './entities/collection.entity.js';
import { HtxCollectionsController } from './htx-collections.controller.js';
import { PublicCollectionsController } from './public-collections.controller.js';
import { CollectionsCommandRepository } from './repositories/collections-command.repository.js';
import { CollectionsQueryRepository } from './repositories/collections-query.repository.js';
import { CreateCollectionUseCase } from './use-cases/create-collection.use-case.js';
import { DeleteCollectionUseCase } from './use-cases/delete-collection.use-case.js';
import { GetAdminCollectionDetailUseCase } from './use-cases/get-admin-collection-detail.use-case.js';
import { GetPublicCollectionBySlugUseCase } from './use-cases/get-public-collection-by-slug.use-case.js';
import { ListAdminCollectionsUseCase } from './use-cases/list-admin-collections.use-case.js';
import { ListCollectionSubmissionsUseCase } from './use-cases/list-collection-submissions.use-case.js';
import { ListHtxCollectionsUseCase } from './use-cases/list-htx-collections.use-case.js';
import { ListPublicCollectionsUseCase } from './use-cases/list-public-collections.use-case.js';
import { ReorderCollectionProductsUseCase } from './use-cases/reorder-collection-products.use-case.js';
import { ReviewCollectionProductUseCase } from './use-cases/review-collection-product.use-case.js';
import { SaveCollectionLayoutUseCase } from './use-cases/save-collection-layout.use-case.js';
import { SubmitCollectionProductsUseCase } from './use-cases/submit-collection-products.use-case.js';
import { UpdateCollectionUseCase } from './use-cases/update-collection.use-case.js';
import { WithdrawCollectionProductUseCase } from './use-cases/withdraw-collection-product.use-case.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Collection, CollectionProduct, Product]),
    AuthModule,
    UsersModule,
    CooperativesModule,
  ],
  controllers: [
    PublicCollectionsController,
    HtxCollectionsController,
    AdminCollectionsController,
  ],
  providers: [
    CollectionsQueryRepository,
    CollectionsCommandRepository,
    ListPublicCollectionsUseCase,
    GetPublicCollectionBySlugUseCase,
    ListHtxCollectionsUseCase,
    SubmitCollectionProductsUseCase,
    WithdrawCollectionProductUseCase,
    ListAdminCollectionsUseCase,
    GetAdminCollectionDetailUseCase,
    CreateCollectionUseCase,
    UpdateCollectionUseCase,
    DeleteCollectionUseCase,
    ListCollectionSubmissionsUseCase,
    ReviewCollectionProductUseCase,
    ReorderCollectionProductsUseCase,
    SaveCollectionLayoutUseCase,
  ],
  exports: [CollectionsQueryRepository],
})
export class CollectionsModule {}

