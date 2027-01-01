import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

/**
 * DTO đầu vào cho Webhook VietQR động (`POST /api/v1/payments/vietqr/webhook`).
 * Khớp `forbidNonWhitelisted: true` của `ValidationPipe` toàn cục.
 */
export class VietQrWebhookDto {
  @IsString()
  @IsNotEmpty({ message: 'txnRef không được để trống' })
  @MaxLength(100)
  txnRef: string;

  @Type(() => Number)
  @IsInt({ message: 'amount phải là số nguyên VNĐ' })
  @Min(1, { message: 'amount phải lớn hơn 0' })
  amount: number;

  @IsString()
  @IsNotEmpty({ message: 'gatewayTxnNo không được để trống' })
  @MaxLength(100)
  gatewayTxnNo: string;

  @IsIn(['PAID', 'FAILED'], {
    message: 'status chỉ chấp nhận PAID hoặc FAILED',
  })
  status: 'PAID' | 'FAILED';

  @IsOptional()
  @IsString()
  @MaxLength(64)
  paidAt?: string;
}
