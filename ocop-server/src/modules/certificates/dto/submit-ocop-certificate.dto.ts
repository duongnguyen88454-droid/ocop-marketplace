import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { IMAGE_URL_OR_BASE64_REGEX } from '../../../common/constants/image-url.constant.js';

/**
 * DTO kiểm tra dữ liệu đầu vào khi HTX nộp lại / gia hạn chứng nhận OCOP
 * (`POST /api/v1/htx/products/:productId/certificates`).
 * Khớp với schema `OcopCertificateInput` trong `openapi.yaml`.
 */
export class SubmitOcopCertificateDto {
  // OpenAPI quy định starRating là chuỗi '3' | '4' | '5'.
  // @Transform tự chuyển sang string phòng trường hợp client gửi số 3, 4, 5.
  @Transform(({ value }) =>
    value === undefined || value === null ? value : String(value),
  )
  @IsIn(['3', '4', '5'], {
    message: 'starRating chỉ chấp nhận hạng 3, 4 hoặc 5 sao',
  })
  starRating: '3' | '4' | '5';

  // Số quyết định công nhận sản phẩm OCOP (vd: "123/QĐ-UBND")
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập số quyết định OCOP' })
  @MaxLength(100)
  decisionNumber: string;

  // Ngày cấp chứng nhận theo chuẩn YYYY-MM-DD
  @IsDateString({}, { message: 'issueDate phải đúng định dạng YYYY-MM-DD' })
  issueDate: string;

  // Ngày hết hạn chứng nhận theo chuẩn YYYY-MM-DD
  @IsDateString({}, { message: 'expiryDate phải đúng định dạng YYYY-MM-DD' })
  expiryDate: string;

  // Ảnh giấy chứng nhận OCOP (URL Cloudinary hoặc Base64 Data URL)
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng tải lên ảnh giấy chứng nhận OCOP' })
  @Matches(IMAGE_URL_OR_BASE64_REGEX, {
    message: 'certFileUrl phải là URL ảnh hợp lệ',
  })
  certFileUrl: string;
}
