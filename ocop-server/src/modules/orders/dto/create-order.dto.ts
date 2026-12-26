import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

/**
 * DTO cho API #15: Chốt đơn hàng & trừ tồn kho FEFO (`POST /api/v1/orders`).
 * `Idempotency-Key` được truyền qua HTTP Header và kiểm tra riêng tại Controller/UseCase.
 */
export class CreateOrderDto {
  @IsUUID('4', { message: 'quoteId phải là UUID hợp lệ' })
  quoteId: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập tên người nhận hàng' })
  @MaxLength(255)
  receiverName: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập số điện thoại người nhận hàng' })
  @MaxLength(30)
  receiverPhone: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
