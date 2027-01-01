import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { CooperativesModule } from '../cooperatives/cooperatives.module.js';
import { Order } from '../orders/entities/order.entity.js';
import { SubOrder } from '../orders/entities/sub-order.entity.js';
import { OrdersModule } from '../orders/orders.module.js';
import { Cooperative } from '../users/entities/cooperative.entity.js';
import { UsersModule } from '../users/users.module.js';
import { AdminPayoutBatchesController } from './controllers/admin-payout-batches.controller.js';
import { AdminRefundsController } from './controllers/admin-refunds.controller.js';
import { HtxPayoutBatchesController } from './controllers/htx-payout-batches.controller.js';
import { HtxWalletController } from './controllers/htx-wallet.controller.js';
import { PaymentDemoController } from './controllers/payment-demo.controller.js';
import { PaymentWebhooksController } from './controllers/payment-webhooks.controller.js';
import { PaymentsController } from './controllers/payments.controller.js';
import { Payment } from './entities/payment.entity.js';
import { PayoutBatch } from './entities/payout-batch.entity.js';
import { Refund } from './entities/refund.entity.js';
import { SplitLedger } from './entities/split-ledger.entity.js';
import { WalletTransaction } from './entities/wallet-transaction.entity.js';
import { PAYMENT_GATEWAY_PROVIDERS } from './gateways/payment-gateway.interface.js';
import { PaymentGatewayRegistry } from './gateways/payment-gateway.registry.js';
import { VietQrGatewayProvider } from './gateways/vietqr-gateway.provider.js';
import { VnpaySandboxProvider } from './gateways/vnpay-sandbox.provider.js';
import { PaymentDemoEnabledGuard } from './guards/payment-demo-enabled.guard.js';
import { PaymentCronService } from './jobs/payment-cron.service.js';
import { PaymentsCommandRepository } from './repositories/payments-command.repository.js';
import { PaymentsQueryRepository } from './repositories/payments-query.repository.js';
import { PayoutBatchesCommandRepository } from './repositories/payout-batches-command.repository.js';
import { PayoutBatchesQueryRepository } from './repositories/payout-batches-query.repository.js';
import { CancelPayoutBatchUseCase } from './use-cases/cancel-payout-batch.use-case.js';
import { CompleteRefundUseCase } from './use-cases/complete-refund.use-case.js';
import { CreateOrderPaymentUseCase } from './use-cases/create-order-payment.use-case.js';
import { DemoFastForwardEscrowUseCase } from './use-cases/demo-fast-forward-escrow.use-case.js';
import { DemoRunCronUseCase } from './use-cases/demo-run-cron.use-case.js';
import { DemoSimulatePaidUseCase } from './use-cases/demo-simulate-paid.use-case.js';
import { GeneratePayoutBatchesUseCase } from './use-cases/generate-payout-batches.use-case.js';
import { GetHtxWalletUseCase } from './use-cases/get-htx-wallet.use-case.js';
import { GetOrderPaymentStatusUseCase } from './use-cases/get-order-payment-status.use-case.js';
import { GetPayoutBatchDetailUseCase } from './use-cases/get-payout-batch-detail.use-case.js';
import { HandleVietQrWebhookUseCase } from './use-cases/handle-vietqr-webhook.use-case.js';
import { HandleVnpayIpnUseCase } from './use-cases/handle-vnpay-ipn.use-case.js';
import { ListAdminRefundsUseCase } from './use-cases/list-admin-refunds.use-case.js';
import { ListHtxWalletTransactionsUseCase } from './use-cases/list-htx-wallet-transactions.use-case.js';
import { ListPayoutBatchesUseCase } from './use-cases/list-payout-batches.use-case.js';
import { MarkPayoutBatchPaidUseCase } from './use-cases/mark-payout-batch-paid.use-case.js';
import { UpdateHtxBankAccountUseCase } from './use-cases/update-htx-bank-account.use-case.js';

/**
 * Module Thanh toán Pay-First, SplitLedger, Escrow 48h, Ví HTX, Hoàn tiền & Payout Tuần.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Payment,
      SplitLedger,
      PayoutBatch,
      WalletTransaction,
      Refund,
      Order,
      SubOrder,
      Cooperative,
    ]),
    AuthModule,
    UsersModule,
    CooperativesModule,
    OrdersModule,
  ],
  controllers: [
    PaymentsController,
    PaymentWebhooksController,
    HtxWalletController,
    HtxPayoutBatchesController,
    AdminRefundsController,
    AdminPayoutBatchesController,
    PaymentDemoController,
  ],
  providers: [
    VietQrGatewayProvider,
    VnpaySandboxProvider,
    {
      provide: PAYMENT_GATEWAY_PROVIDERS,
      useFactory: (
        vietqr: VietQrGatewayProvider,
        vnpay: VnpaySandboxProvider,
      ) => [vietqr, vnpay],
      inject: [VietQrGatewayProvider, VnpaySandboxProvider],
    },
    PaymentGatewayRegistry,
    PaymentDemoEnabledGuard,
    PaymentsQueryRepository,
    PaymentsCommandRepository,
    PayoutBatchesQueryRepository,
    PayoutBatchesCommandRepository,
    CreateOrderPaymentUseCase,
    GetOrderPaymentStatusUseCase,
    HandleVnpayIpnUseCase,
    HandleVietQrWebhookUseCase,
    GetHtxWalletUseCase,
    ListHtxWalletTransactionsUseCase,
    UpdateHtxBankAccountUseCase,
    ListAdminRefundsUseCase,
    CompleteRefundUseCase,
    GeneratePayoutBatchesUseCase,
    ListPayoutBatchesUseCase,
    GetPayoutBatchDetailUseCase,
    MarkPayoutBatchPaidUseCase,
    CancelPayoutBatchUseCase,
    DemoSimulatePaidUseCase,
    DemoFastForwardEscrowUseCase,
    DemoRunCronUseCase,
    PaymentCronService,
  ],
  exports: [
    TypeOrmModule,
    PaymentGatewayRegistry,
    PaymentsQueryRepository,
    PaymentsCommandRepository,
    PayoutBatchesQueryRepository,
    PayoutBatchesCommandRepository,
  ],
})
export class PaymentsModule {}
