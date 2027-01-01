import {
  IsArray,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

const YYYY_MM_DD_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * DTO Admin khởi tạo bảng kê đối soát & lệnh chi trả gộp hàng tuần (SOA) cho các HTX có số dư khả dụng > 0.
 */
export class GeneratePayoutBatchesDto {
  @IsOptional()
  @Matches(YYYY_MM_DD_REGEX, {
    message: 'periodStart phải theo định dạng YYYY-MM-DD',
  })
  periodStart?: string;

  @IsOptional()
  @Matches(YYYY_MM_DD_REGEX, {
    message: 'periodEnd phải theo định dạng YYYY-MM-DD',
  })
  periodEnd?: string;

  @IsOptional()
  @IsArray({ message: 'coopIds phải là mảng UUID' })
  @IsUUID('4', { each: true, message: 'Mỗi phần tử trong coopIds phải là UUID v4' })
  coopIds?: string[];

  @IsOptional()
  @IsString({ message: 'note phải là chuỗi ký tự' })
  @MaxLength(1000, { message: 'note tối đa 1000 ký tự' })
  note?: string;
}
