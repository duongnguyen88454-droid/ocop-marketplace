import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';
import { DisputeDecision, DisputeStatus } from '../../../common/enums/index.js';

/**
 * DTO lọc và phân trang danh sách khiếu nại ODR (`GET /api/v1/disputes`).
 */
export class ListDisputesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(DisputeStatus, {
    message: 'status chỉ chấp nhận OPEN, UNDER_REVIEW hoặc RESOLVED',
  })
  status?: DisputeStatus;

  @IsOptional()
  @IsEnum(DisputeDecision, {
    message: 'decision chỉ chấp nhận RELEASE, REFUND hoặc PARTIAL_REFUND',
  })
  decision?: DisputeDecision;
}
