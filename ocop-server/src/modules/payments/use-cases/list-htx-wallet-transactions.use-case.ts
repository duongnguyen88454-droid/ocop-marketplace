import { Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { ListWalletTransactionsQueryDto } from '../dto/list-wallet-transactions.query.dto.js';
import type { WalletTransactionItemResponse } from '../interfaces/wallet.interface.js';
import { PaymentsQueryRepository } from '../repositories/payments-query.repository.js';

/**
 * Use Case: HTX xem lịch sử biến động ví (`GET /api/v1/htx/wallet/transactions`).
 */
@Injectable()
export class ListHtxWalletTransactionsUseCase {
  constructor(
    private readonly paymentsQueryRepository: PaymentsQueryRepository,
  ) {}

  async execute(
    coopId: string,
    query: ListWalletTransactionsQueryDto,
  ): Promise<PaginatedResult<WalletTransactionItemResponse>> {
    const page = query.page ?? 1;
    const { items, total } =
      await this.paymentsQueryRepository.listHtxWalletTransactions(
        coopId,
        query,
      );

    return { items, page, total };
  }
}
