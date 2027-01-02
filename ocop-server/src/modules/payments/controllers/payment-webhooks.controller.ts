import { Controller, Get, Query } from '@nestjs/common';
import type { VnpayIpnResponse } from '../interfaces/payment.interface.js';
import { HandleVnpayIpnUseCase } from '../use-cases/handle-vnpay-ipn.use-case.js';

/**
 * GET /api/v1/payments/vnpay/ipn nhận kết quả thanh toán từ VNPay Sandbox.
 * Endpoint công khai, xác thực chữ ký VNPay trước khi cập nhật giao dịch.
 */
@Controller('payments')
export class PaymentWebhooksController {
  constructor(private readonly handleVnpayIpnUseCase: HandleVnpayIpnUseCase) {}

  // GET /api/v1/payments/vnpay/ipn (VNPay Sandbox IPN chuẩn HMAC-SHA512)
  @Get('vnpay/ipn')
  handleVnpayIpn(
    @Query() query: Record<string, unknown>,
  ): Promise<VnpayIpnResponse> {
    return this.handleVnpayIpnUseCase.execute(query);
  }
}
