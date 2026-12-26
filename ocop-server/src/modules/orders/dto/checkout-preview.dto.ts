import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

/**
 * DTO cho API #14: Xem trước báo giá & phí vận chuyển (`POST /api/v1/checkout/preview`).
 * 4 trường địa chỉ/tọa độ đều optional: nếu bỏ trống, hệ thống fallback lấy từ hồ sơ `buyer_businesses`.
 */
export class CheckoutPreviewDto {
  @IsArray({ message: 'cartItemIds phải là mảng UUID' })
  @ArrayMinSize(1, { message: 'Vui lòng chọn ít nhất 1 sản phẩm để thanh toán' })
  @IsUUID('4', {
    each: true,
    message: 'Mỗi phần tử trong cartItemIds phải là UUID hợp lệ',
  })
  cartItemIds: string[];

  @IsOptional()
  @IsString()
  @MaxLength(500)
  shippingAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  provinceCode?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'destLat phải là số hợp lệ' })
  @Min(-90, { message: 'destLat phải từ -90 đến 90' })
  @Max(90, { message: 'destLat phải từ -90 đến 90' })
  destLat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'destLng phải là số hợp lệ' })
  @Min(-180, { message: 'destLng phải từ -180 đến 180' })
  @Max(180, { message: 'destLng phải từ -180 đến 180' })
  destLng?: number;
}
