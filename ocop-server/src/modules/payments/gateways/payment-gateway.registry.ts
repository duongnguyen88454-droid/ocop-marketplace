import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import type { PaymentMethod } from '../../../common/enums/index.js';
import {
  PAYMENT_GATEWAY_PROVIDERS,
  type IPaymentGatewayProvider,
} from './payment-gateway.interface.js';

/**
 * Registry ánh xạ `PaymentMethod` -> Adapter Provider tương ứng (`VIETQR`, `VNPAY`).
 */
@Injectable()
export class PaymentGatewayRegistry {
  private readonly providersByMethod = new Map<
    PaymentMethod,
    IPaymentGatewayProvider
  >();

  constructor(
    @Inject(PAYMENT_GATEWAY_PROVIDERS)
    providers: IPaymentGatewayProvider[],
  ) {
    for (const provider of providers) {
      this.providersByMethod.set(provider.method, provider);
    }
  }

  getProvider(method: PaymentMethod): IPaymentGatewayProvider {
    const provider = this.providersByMethod.get(method);
    if (!provider) {
      throw new BadRequestException({
        code: 'UNSUPPORTED_PAYMENT_METHOD',
        message: `Phương thức thanh toán "${method}" chưa được hỗ trợ`,
      });
    }
    return provider;
  }
}
