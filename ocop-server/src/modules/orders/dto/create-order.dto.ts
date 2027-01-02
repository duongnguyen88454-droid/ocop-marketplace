import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

/**
 * DTO cho API #15: Chốt đơn hàng & trừ tồn kho FEFO (`POST /api/v1/orders`).
 * `Idempotency-Key` được truyền qua HTTP Header và kiểm tra riêng tại Controller/UseCase.
 * Hỗ trợ tùy chọn thông tin hóa đơn VAT doanh nghiệp (lưu snapshot trên `orders`).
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

  @IsOptional()
  @IsBoolean({ message: 'requireVatInvoice phải là boolean' })
  requireVatInvoice?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  vatCompanyName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  vatTaxCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  vatAddress?: string;

  @IsOptional()
  @IsEmail({}, { message: 'vatEmail không đúng định dạng email' })
  @MaxLength(255)
  vatEmail?: string;
}
