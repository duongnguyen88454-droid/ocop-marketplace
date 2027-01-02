import { SplitLedger } from '../../payments/entities/split-ledger.entity.js';
import { Refund } from '../../payments/entities/refund.entity.js';
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  Role,
  RefundReasonType,
  DisputeDecision,
} from '../../../common/enums/index.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { User } from '../../users/entities/user.entity.js';
import type { ListDisputesQueryDto } from '../dto/list-disputes.query.dto.js';
import { Dispute } from '../entities/dispute.entity.js';
import type { DisputeDetailResponse, DisputeResponse } from '../interfaces/dispute.interface.js';
import { mapDisputeDetail, mapDisputeToResponse } from '../mappers/dispute.mapper.js';

// Liên kết đúng loại phiếu với từng quyết định, không lấy nhầm phiếu thanh toán dư.
function refundReason(decision: DisputeDecision | null) {
  if (decision === DisputeDecision.REFUND)
    return RefundReasonType.DISPUTE_REFUND;
  if (decision === DisputeDecision.PARTIAL_REFUND)
    return RefundReasonType.DISPUTE_PARTIAL_REFUND;
  return null;
}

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

  // GET /api/v1/disputes/images/:buyerId/:file — chỉ chủ ảnh hoặc người có quyền xem hồ sơ.
  async assertImageAccess(
    user: Pick<User, 'id' | 'role'>,
    buyerId: string,
    asset: string,
  ): Promise<void> {
    if (user.role === Role.BUYER && user.id === buyerId) return;
    const qb = this.disputeRepo
      .createQueryBuilder('d')
      .innerJoin('d.subOrder', 'so')
      .where('d.buyerId = :buyerId', { buyerId })
      .andWhere(
        '(:asset = ANY(d.evidence_image_ids) OR :asset = ANY(d.chat_screenshot_ids))',
        { asset },
      );
    if (user.role === Role.HTX) {
      const coop = await this.cooperativesQueryRepository.findByUserId(user.id);
      if (!coop) throw new ForbiddenException('Không tìm thấy HTX');
      qb.andWhere('so.coopId = :coopId', { coopId: coop.id });
    } else if (user.role !== Role.ADMIN)
      throw new ForbiddenException('Không có quyền đọc ảnh');
    if (!(await qb.getExists()))
      throw new ForbiddenException('Ảnh không thuộc hồ sơ bạn được xem');
  }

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
      .addOrderBy('dispute.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [rows, total] = await qb.getManyAndCount();
    // Chỉ lấy phiếu của các đơn đã qua kiểm tra quyền trên trang hiện tại.
    const ids = rows
      .filter((d) => refundReason(d.decision) !== null)
      .map((d) => d.subOrderId);
    const refunds = ids.length
      ? await this.disputeRepo.manager.find(Refund, {
          select: {
            id: true,
            status: true,
            subOrderId: true,
            reasonType: true,
          },
          where: {
            subOrderId: In(ids),
            reasonType: In([
              RefundReasonType.DISPUTE_REFUND,
              RefundReasonType.DISPUTE_PARTIAL_REFUND,
            ]),
          },
        })
      : [];
    return {
      items: rows.map((d) =>
        mapDisputeToResponse(
          d,
          refunds.find(
            (r) =>
              r.subOrderId === d.subOrderId &&
              r.reasonType === refundReason(d.decision),
          ),
        ),
      ),
      total,
    };
  }

  /**
   * Xem chi tiết 1 khiếu nại ODR, chặn 403 nếu không phải chủ đơn / HTX liên quan / Admin.
   */
  async getDisputeDetailByUser(
    user: Pick<User, 'id' | 'role'>,
    disputeId: string,
  ): Promise<DisputeDetailResponse> {
    const dispute = await this.disputeRepo.findOne({
      where: { id: disputeId },
      relations: {
        subOrder: {
          order: true,
          cooperative: true,
          items: { batch: true },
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

    const reasonType = refundReason(dispute.decision);
    const refund = reasonType
      ? await this.disputeRepo.manager.findOne(Refund, {
          select: { id: true, status: true },
          where: {
            subOrderId: dispute.subOrderId,
            reasonType,
          },
        })
      : null;
    const ledger =
      user.role === Role.ADMIN
        ? await this.disputeRepo.manager.findOne(SplitLedger, {
            where: { subOrderId: dispute.subOrderId },
          })
        : null;
    return mapDisputeDetail(dispute, refund, ledger);
  }
}
