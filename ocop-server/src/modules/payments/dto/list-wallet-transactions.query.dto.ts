import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';
import {
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';

/**
 * DTO lọc và phân trang lịch sử biến động ví HTX (`GET /api/v1/htx/wallet/transactions`).
 */
export class ListWalletTransactionsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(WalletBucket, {
    message: 'bucket chỉ chấp nhận ESCROW hoặc AVAILABLE',
  })
  bucket?: WalletBucket;

  @IsOptional()
  @IsEnum(WalletTransactionType, {
    message: 'entryType không hợp lệ',
  })
  entryType?: WalletTransactionType;
}
