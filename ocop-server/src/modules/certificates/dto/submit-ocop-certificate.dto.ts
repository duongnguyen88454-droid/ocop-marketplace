import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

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

  // Ảnh giấy chứng nhận dạng Base64 Data URL (giống quy tắc businessLicenseUrl khi đăng ký HTX)
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng tải lên ảnh giấy chứng nhận OCOP' })
  @Matches(/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i, {
    message: 'certFileUrl phải là Data URL ảnh Base64 hợp lệ',
  })
  certFileUrl: string;
}
