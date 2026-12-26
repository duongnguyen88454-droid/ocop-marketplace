import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { CooperativesModule } from '../cooperatives/cooperatives.module.js';
import { ProductsModule } from '../products/products.module.js';
import { UsersModule } from '../users/users.module.js';
import { ProductBatch } from './entities/product-batch.entity.js';
import { HtxBatchesController } from './htx-batches.controller.js';
import { BatchesCommandRepository } from './repositories/batches-command.repository.js';
import { BatchesQueryRepository } from './repositories/batches-query.repository.js';
import { CreateHtxBatchUseCase } from './use-cases/create-htx-batch.use-case.js';
import { ListHtxBatchesUseCase } from './use-cases/list-htx-batches.use-case.js';
import { ListProductBatchesUseCase } from './use-cases/list-product-batches.use-case.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProductBatch]),
    AuthModule,
    UsersModule,
    CooperativesModule,
    ProductsModule,
  ],
  controllers: [HtxBatchesController],
  providers: [
    BatchesQueryRepository,
    BatchesCommandRepository,
    CreateHtxBatchUseCase,
    ListProductBatchesUseCase,
    ListHtxBatchesUseCase,
  ],
  exports: [TypeOrmModule, BatchesQueryRepository, BatchesCommandRepository],
})
export class BatchesModule {}
