import { Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { ListAdminRefundsQueryDto } from '../dto/list-admin-refunds.query.dto.js';
import type { RefundResponse } from '../interfaces/refund.interface.js';
import { PaymentsQueryRepository } from '../repositories/payments-query.repository.js';

/**
 * Use Case: Admin xem hàng đợi phiếu hoàn tiền (`GET /api/v1/admin/refunds`).
 */
@Injectable()
export class ListAdminRefundsUseCase {
  constructor(
    private readonly paymentsQueryRepository: PaymentsQueryRepository,
  ) {}

  async execute(
    query: ListAdminRefundsQueryDto,
  ): Promise<PaginatedResult<RefundResponse>> {
    const page = query.page ?? 1;
    const { items, total } =
      await this.paymentsQueryRepository.listAdminRefunds(query);

    return { items, page, total };
  }
}
