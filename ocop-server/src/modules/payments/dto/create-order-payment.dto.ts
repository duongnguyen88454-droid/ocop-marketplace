import { IsEnum } from 'class-validator';
import { PaymentMethod } from '../../../common/enums/index.js';

/**
 * DTO đầu vào cho `POST /api/v1/orders/:orderId/payments`.
 */
export class CreateOrderPaymentDto {
  @IsEnum(PaymentMethod, {
    message: 'method chỉ chấp nhận VIETQR hoặc VNPAY',
  })
  method: PaymentMethod;
}
