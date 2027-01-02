import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDefined,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { IMAGE_URL_OR_BASE64_REGEX } from '../../../common/constants/image-url.constant.js';
import { SubmitOcopCertificateDto } from '../../certificates/dto/submit-ocop-certificate.dto.js';
import { WholesaleTierInputDto } from './wholesale-tier.dto.js';

/**
 * DTO kiểm tra dữ liệu đầu vào khi HTX đăng sản phẩm mới (`POST /api/v1/htx/products`).
 * Bắt buộc gửi kèm 1-5 ảnh sản phẩm (URL Cloudinary hoặc Base64), tối thiểu 1 bậc giá sỉ và chứng nhận OCOP.
 */
export class CreateHtxProductDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập tên sản phẩm' })
  @MaxLength(255)
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập mô tả sản phẩm' })
  description: string;

  @IsArray({ message: 'images phải là danh sách ảnh' })
  @ArrayMinSize(1, { message: 'Sản phẩm phải có ít nhất 1 ảnh' })
  @ArrayMaxSize(5, { message: 'Sản phẩm chỉ được tải tối đa 5 ảnh' })
  @IsString({ each: true })
  @Matches(IMAGE_URL_OR_BASE64_REGEX, {
    each: true,
    message: 'Mỗi ảnh sản phẩm phải là URL ảnh hợp lệ',
  })
  images: string[];

  @IsBoolean({ message: 'isPerishable phải là kiểu boolean' })
  isPerishable: boolean;

  @IsNumber({}, { message: 'weightKg phải là số' })
  @IsPositive({ message: 'weightKg phải lớn hơn 0' })
  weightKg: number;

  @IsArray({ message: 'tiers phải là danh sách bậc giá bán sỉ' })
  @ArrayMinSize(1, { message: 'Sản phẩm phải có ít nhất 1 bậc giá bán sỉ' })
  @ValidateNested({ each: true })
  @Type(() => WholesaleTierInputDto)
  tiers: WholesaleTierInputDto[];

  @IsDefined({ message: 'Vui lòng cung cấp thông tin chứng nhận OCOP' })
  @ValidateNested()
  @Type(() => SubmitOcopCertificateDto)
  certificate: SubmitOcopCertificateDto;
}

