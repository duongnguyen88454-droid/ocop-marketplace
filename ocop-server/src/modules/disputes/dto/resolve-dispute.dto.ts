import {
  ValidateBy,
  IsEnum,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { DisputeDecision } from '../../../common/enums/index.js';

/** Quyết định và lý do của Admin tại POST /api/v1/admin/disputes/:disputeId/resolve. */
export class ResolveDisputeDto {
  @IsEnum(DisputeDecision)
  decision: DisputeDecision;

  // Chỉ cho phép số nguyên dương khi hoàn một phần. Giới hạn trên kiểm tra sau khi khóa sổ cái.
  @ValidateBy({
    name: 'disputeRefundAmount',
    validator: {
      validate(value: unknown, args) {
        if (!args) return false;
        return (args.object as ResolveDisputeDto).decision ===
          DisputeDecision.PARTIAL_REFUND
          ? typeof value === 'number' &&
              Number.isSafeInteger(value) &&
              value > 0
          : value === undefined;
      },
      defaultMessage: () =>
        'Chỉ hoàn một phần mới cần refundAmount là số nguyên dương (VNĐ)',
    },
  })
  refundAmount?: number;

  @IsString()
  @Matches(/\S/)
  @MaxLength(2000)
  note: string;
}
