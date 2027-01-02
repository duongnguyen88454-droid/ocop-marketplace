import { ReviewDisputeUseCase } from './use-cases/review-dispute.use-case.js';
import { UploadsModule } from '../uploads/uploads.module.js';
import { DisputeImagesController } from './controllers/dispute-images.controller.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { CooperativesModule } from '../cooperatives/cooperatives.module.js';
import { Order } from '../orders/entities/order.entity.js';
import { SubOrderItem } from '../orders/entities/sub-order-item.entity.js';
import { SubOrder } from '../orders/entities/sub-order.entity.js';
import { Refund } from '../payments/entities/refund.entity.js';
import { SplitLedger } from '../payments/entities/split-ledger.entity.js';
import { WalletTransaction } from '../payments/entities/wallet-transaction.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { Cooperative } from '../users/entities/cooperative.entity.js';
import { UsersModule } from '../users/users.module.js';
import { AdminDisputesController } from './controllers/admin-disputes.controller.js';
import { DisputesController } from './controllers/disputes.controller.js';
import { SubOrderDisputesController } from './controllers/sub-order-disputes.controller.js';
import { Dispute } from './entities/dispute.entity.js';
import { DisputesCommandRepository } from './repositories/disputes-command.repository.js';
import { DisputesQueryRepository } from './repositories/disputes-query.repository.js';
import { GetDisputeDetailUseCase } from './use-cases/get-dispute-detail.use-case.js';
import { ListDisputesUseCase } from './use-cases/list-disputes.use-case.js';
import { OpenDisputeUseCase } from './use-cases/open-dispute.use-case.js';
import { ResolveDisputeUseCase } from './use-cases/resolve-dispute.use-case.js';

/**
 * Module Khiếu nại trực tuyến ODR (`/api/v1/sub-orders/:subOrderId/disputes`, `/api/v1/disputes`, `/api/v1/admin/disputes`).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Dispute,
      Order,
      SubOrder,
      SubOrderItem,
      Product,
      SplitLedger,
      WalletTransaction,
      Refund,
      Cooperative,
    ]),
    AuthModule,
    UploadsModule,
    UsersModule,
    CooperativesModule,
  ],
  controllers: [
    DisputeImagesController,
    SubOrderDisputesController,
    DisputesController,
    AdminDisputesController,
  ],
  providers: [
    DisputesQueryRepository,
    DisputesCommandRepository,
    OpenDisputeUseCase,
    ListDisputesUseCase,
    GetDisputeDetailUseCase,
    ResolveDisputeUseCase,
    ReviewDisputeUseCase,
  ],
  exports: [TypeOrmModule, DisputesQueryRepository, DisputesCommandRepository],
})
export class DisputesModule {}
