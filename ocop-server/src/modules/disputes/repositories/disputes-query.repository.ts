import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../../common/enums/index.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { User } from '../../users/entities/user.entity.js';
import type { ListDisputesQueryDto } from '../dto/list-disputes.query.dto.js';
import { Dispute } from '../entities/dispute.entity.js';
import type { DisputeResponse } from '../interfaces/dispute.interface.js';
import { mapDisputeToResponse } from '../mappers/dispute.mapper.js';

/**
 * Repository chuyên trách truy vấn ĐỌC (Query) danh sách & chi tiết khiếu nại ODR phân quyền theo vai trò.
 */
@Injectable()
export class DisputesQueryRepository {
  constructor(
    @InjectRepository(Dispute)
    private readonly disputeRepo: Repository<Dispute>,
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
  ) {}

  /**
   * Liệt kê danh sách khiếu nại ODR theo vai trò người dùng (`BUYER` | `HTX` | `ADMIN`).
   */
  async listDisputesByUser(
    user: Pick<User, 'id' | 'role'>,
    query: ListDisputesQueryDto,
  ): Promise<{ items: DisputeResponse[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.disputeRepo
      .createQueryBuilder('dispute')
      .leftJoinAndSelect('dispute.subOrder', 'subOrder')
      .leftJoinAndSelect('subOrder.order', 'order')
      .leftJoinAndSelect('subOrder.cooperative', 'coop');

    if (user.role === Role.BUYER) {
      qb.andWhere('dispute.buyerId = :buyerId', { buyerId: user.id });
    } else if (user.role === Role.HTX) {
      const cooperative = await this.cooperativesQueryRepository.findByUserId(
        user.id,
      );
      if (!cooperative) {
        throw new ForbiddenException({
          code: 'COOPERATIVE_NOT_FOUND',
          message: 'Tài khoản HTX chưa có hồ sơ hợp tác xã',
        });
      }
      qb.andWhere('subOrder.coopId = :coopId', { coopId: cooperative.id });
    }

    if (query.status) {
      qb.andWhere('dispute.status = :status', { status: query.status });
    }
    if (query.decision) {
      qb.andWhere('dispute.decision = :decision', { decision: query.decision });
    }

    qb.orderBy('dispute.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [rows, total] = await qb.getManyAndCount();
    return {
      items: rows.map(mapDisputeToResponse),
      total,
    };
  }

  /**
   * Xem chi tiết 1 khiếu nại ODR, chặn 403 nếu không phải chủ đơn / HTX liên quan / Admin.
   */
  async getDisputeDetailByUser(
    user: Pick<User, 'id' | 'role'>,
    disputeId: string,
  ): Promise<DisputeResponse> {
    const dispute = await this.disputeRepo.findOne({
      where: { id: disputeId },
      relations: {
        subOrder: {
          order: true,
          cooperative: true,
        },
      },
    });

    if (!dispute) {
      throw new NotFoundException({
        code: 'DISPUTE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ khiếu nại ODR',
      });
    }

    if (user.role === Role.BUYER && dispute.buyerId !== user.id) {
      throw new ForbiddenException({
        code: 'DISPUTE_FORBIDDEN',
        message: 'Bạn không có quyền xem khiếu nại của người mua khác',
      });
    }

    if (user.role === Role.HTX) {
      const cooperative = await this.cooperativesQueryRepository.findByUserId(
        user.id,
      );
      if (!cooperative || dispute.subOrder?.coopId !== cooperative.id) {
        throw new ForbiddenException({
          code: 'DISPUTE_FORBIDDEN',
          message: 'Bạn không có quyền xem khiếu nại của hợp tác xã khác',
        });
      }
    }

    return mapDisputeToResponse(dispute);
  }
}
