import { Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { User } from '../../users/entities/user.entity.js';
import type { ListDisputesQueryDto } from '../dto/list-disputes.query.dto.js';
import type { DisputeResponse } from '../interfaces/dispute.interface.js';
import { DisputesQueryRepository } from '../repositories/disputes-query.repository.js';

/**
 * Use Case: Liệt kê danh sách khiếu nại ODR phân quyền theo vai trò (`GET /api/v1/disputes`).
 */
@Injectable()
export class ListDisputesUseCase {
  constructor(
    private readonly disputesQueryRepository: DisputesQueryRepository,
  ) {}

  async execute(
    user: Pick<User, 'id' | 'role'>,
    query: ListDisputesQueryDto,
  ): Promise<PaginatedResult<DisputeResponse>> {
    const page = query.page ?? 1;
    const { items, total } =
      await this.disputesQueryRepository.listDisputesByUser(user, query);

    return { items, page, total };
  }
}
