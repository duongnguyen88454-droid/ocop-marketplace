import {
  type CanActivate,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import paymentConfig, { type PaymentConfig } from '../../../config/payment.config.js';

/**
 * Guard khóa các endpoint giả lập thanh toán / tua nhanh Escrow sau biến môi trường `ENABLE_PAYMENT_DEMO_TOOLS=true`.
 */
@Injectable()
export class PaymentDemoEnabledGuard implements CanActivate {
  constructor(
    @Inject(paymentConfig.KEY)
    private readonly paymentCfg: PaymentConfig,
  ) {}

  canActivate(): boolean {
    if (!this.paymentCfg.enableDemoTools) {
      throw new ForbiddenException({
        code: 'DEMO_TOOLS_DISABLED',
        message:
          'Công cụ Demo thanh toán đang tắt (bật ENABLE_PAYMENT_DEMO_TOOLS=true trong .env để sử dụng)',
      });
    }
    return true;
  }
}
