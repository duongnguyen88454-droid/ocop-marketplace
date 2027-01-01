import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import { VietQrWebhookDto } from '../dto/vietqr-webhook.dto.js';
import type {
  VietQrWebhookResponse,
  VnpayIpnResponse,
} from '../interfaces/payment.interface.js';
import { HandleVietQrWebhookUseCase } from '../use-cases/handle-vietqr-webhook.use-case.js';
import { HandleVnpayIpnUseCase } from '../use-cases/handle-vnpay-ipn.use-case.js';

/**
 * Controller nhận Webhook/IPN công khai (KHÔNG gắn `JwtAuthGuard`, xác thực hoàn toàn bằng chữ ký mật mã).
 * Tách riêng route cho từng cổng (`vnpay/ipn` và `vietqr/webhook`).
 */
@Controller('payments')
export class PaymentWebhooksController {
  constructor(
    private readonly handleVnpayIpnUseCase: HandleVnpayIpnUseCase,
    private readonly handleVietQrWebhookUseCase: HandleVietQrWebhookUseCase,
  ) {}

  // GET /api/v1/payments/vnpay/ipn (VNPay Sandbox IPN chuẩn HMAC-SHA512)
  @Get('vnpay/ipn')
  handleVnpayIpn(
    @Query() query: Record<string, unknown>,
  ): Promise<VnpayIpnResponse> {
    return this.handleVnpayIpnUseCase.execute(query);
  }

  // POST /api/v1/payments/vietqr/webhook (Webhook VietQR động xác thực x-vietqr-signature / x-vietqr-secret)
  @Post('vietqr/webhook')
  @HttpCode(HttpStatus.OK)
  handleVietQrWebhook(
    @Body() dto: VietQrWebhookDto,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ): Promise<VietQrWebhookResponse> {
    return this.handleVietQrWebhookUseCase.execute(dto, headers);
  }
}
