import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { DisputeDecision } from '../../../common/enums/index.js';

/**
 * DTO Admin phân xử khiếu nại ODR (`POST /api/v1/admin/disputes/:disputeId/resolve`).
 */
export class ResolveDisputeDto {
  @IsEnum(DisputeDecision, {
    message: 'decision chỉ chấp nhận RELEASE, REFUND hoặc PARTIAL_REFUND',
  })
  decision: DisputeDecision;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'refundAmount phải là số nguyên VNĐ' })
  @Min(1, { message: 'refundAmount tối thiểu là 1 VNĐ' })
  refundAmount?: number;

  @IsString({ message: 'note phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'note phân xử không được để trống' })
  @MaxLength(2000, { message: 'note tối đa 2000 ký tự' })
  note: string;
}
