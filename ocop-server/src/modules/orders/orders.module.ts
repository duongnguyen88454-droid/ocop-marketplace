import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { ProductBatch } from '../batches/entities/product-batch.entity.js';
import { CartItem } from '../cart/entities/cart-item.entity.js';
import { Cart } from '../cart/entities/cart.entity.js';
import { OcopCertificate } from '../certificates/entities/ocop-certificate.entity.js';
import { CooperativesModule } from '../cooperatives/cooperatives.module.js';
import { Dispute } from '../disputes/entities/dispute.entity.js';
import { Payment } from '../payments/entities/payment.entity.js';
import { Refund } from '../payments/entities/refund.entity.js';
import { SplitLedger } from '../payments/entities/split-ledger.entity.js';
import { WalletTransaction } from '../payments/entities/wallet-transaction.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { WholesaleTier } from '../products/entities/wholesale-tier.entity.js';
import { Review } from '../reviews/entities/review.entity.js';
import { BuyerBusiness } from '../users/entities/buyer-business.entity.js';
import { Cooperative } from '../users/entities/cooperative.entity.js';
import { UsersModule } from '../users/users.module.js';
import { BuyerSubOrdersController } from './buyer-sub-orders.controller.js';
import { CheckoutController } from './checkout.controller.js';
import { CheckoutQuote } from './entities/checkout-quote.entity.js';
import { Order } from './entities/order.entity.js';
import { SubOrderItem } from './entities/sub-order-item.entity.js';
import { SubOrder } from './entities/sub-order.entity.js';
import { HtxSubOrdersController } from './htx-sub-orders.controller.js';
import { DeliverySimulationService } from './jobs/delivery-simulation.service.js';
import { OrdersController } from './orders.controller.js';
import { OrdersCommandRepository } from './repositories/orders-command.repository.js';
import { OrdersQueryRepository } from './repositories/orders-query.repository.js';
import {
  DISTANCE_PROVIDER,
  HaversineDistanceProvider,
} from './shipping/distance.provider.js';
import { ShippingCalculator } from './shipping/shipping.calculator.js';
import { CancelSubOrderUseCase } from './use-cases/cancel-sub-order.use-case.js';
import { ConfirmHtxSubOrderUseCase } from './use-cases/confirm-htx-sub-order.use-case.js';
import { ConfirmSubOrderReceiptUseCase } from './use-cases/confirm-sub-order-receipt.use-case.js';
import { CreateOrderUseCase } from './use-cases/create-order.use-case.js';
import { DeliverHtxSubOrderUseCase } from './use-cases/deliver-htx-sub-order.use-case.js';
import { GetOrderDetailUseCase } from './use-cases/get-order-detail.use-case.js';
import { ListBuyerOrdersUseCase } from './use-cases/list-buyer-orders.use-case.js';
import { ListHtxSubOrdersUseCase } from './use-cases/list-htx-sub-orders.use-case.js';
import { PreviewCheckoutUseCase } from './use-cases/preview-checkout.use-case.js';
import { RejectHtxSubOrderUseCase } from './use-cases/reject-htx-sub-order.use-case.js';
import { ShipHtxSubOrderUseCase } from './use-cases/ship-htx-sub-order.use-case.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      SubOrder,
      SubOrderItem,
      CheckoutQuote,
      ProductBatch,
      Cart,
      CartItem,
      Product,
      WholesaleTier,
      OcopCertificate,
      BuyerBusiness,
      Cooperative,
      SplitLedger,
      WalletTransaction,
      Refund,
      Payment,
      Review,
      Dispute,
    ]),
    AuthModule,
    UsersModule,
    CooperativesModule,
  ],
  controllers: [
    OrdersController,
    HtxSubOrdersController,
    BuyerSubOrdersController,
    CheckoutController,
  ],
  providers: [
    {
      provide: DISTANCE_PROVIDER,
      useClass: HaversineDistanceProvider,
    },
    ShippingCalculator,
    DeliverySimulationService,
    OrdersQueryRepository,
    OrdersCommandRepository,
    PreviewCheckoutUseCase,
    CreateOrderUseCase,
    ListBuyerOrdersUseCase,
    GetOrderDetailUseCase,
    ListHtxSubOrdersUseCase,
    ConfirmHtxSubOrderUseCase,
    RejectHtxSubOrderUseCase,
    ShipHtxSubOrderUseCase,
    DeliverHtxSubOrderUseCase,
    ConfirmSubOrderReceiptUseCase,
    CancelSubOrderUseCase,
  ],
  exports: [
    TypeOrmModule,
    OrdersQueryRepository,
    OrdersCommandRepository,
    ShippingCalculator,
  ],
})
export class OrdersModule {}
