import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { EntityManager } from 'typeorm';
import { DataSource, Repository } from 'typeorm';
import { AccountStatus, ApprovalStatus } from '../../../common/enums/index.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { User } from '../../users/entities/user.entity.js';
import type {
  ApproveCooperativeResponse,
  RejectCooperativeResponse,
} from '../interfaces/cooperative-admin.interface.js';

export interface FindCooperativesParams {
  status?: ApprovalStatus;
  page: number;
  limit: number;
}

/**
 * Repository chuyên trách truy vấn & Transaction cho bảng `cooperatives`.
 */
@Injectable()
export class CooperativesRepository {
  constructor(
    @InjectRepository(Cooperative)
    private readonly coopRepo: Repository<Cooperative>,
    private readonly dataSource: DataSource,
  ) {}

  // Dùng cho các module khác (vd: Certificates / Products) tìm HTX theo `userId` đang đăng nhập
  findByUserId(userId: string): Promise<Cooperative | null> {
    return this.coopRepo.findOne({ where: { userId } });
  }

  /**
   * Lấy danh sách hồ sơ HTX (bản nhẹ).
   * Dùng `.select([...])` chỉ lấy 4 cột chữ, bỏ qua `businessLicenseUrl` (ảnh Base64)
   * để tránh payload API phình to hàng MB khi phân trang.
   */
  async findApplications(
    params: FindCooperativesParams,
  ): Promise<{ items: Cooperative[]; total: number }> {
    const qb = this.coopRepo
      .createQueryBuilder('coop')
      .select([
        'coop.id',
        'coop.cooperativeName',
        'coop.approvalStatus',
        'coop.createdAt',
      ]);

    if (params.status) {
      qb.where('coop.approvalStatus = :status', { status: params.status });
    }

    qb.orderBy('coop.createdAt', 'DESC')
      .skip((params.page - 1) * params.limit)
      .take(params.limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  /**
   * Lấy chi tiết 1 hồ sơ HTX kèm thông tin tài khoản người đại diện (`relations: { user: true }`)
   * và ảnh giấy phép kinh doanh Base64.
   */
  findDetailById(coopId: string): Promise<Cooperative | null> {
    return this.coopRepo.findOne({
      where: { id: coopId },
      relations: { user: true },
    });
  }

  /**
   * Helper dùng chung bên trong Transaction cho cả `approve` và `reject`.
   *
   * Điểm quan trọng: `.setLock('pessimistic_write')` sinh câu SQL `SELECT ... FOR UPDATE`
   * trên PostgreSQL -> khóa dòng HTX lại trong suốt Transaction.
   * Nếu 2 Admin bấm duyệt/từ chối cùng lúc, người thứ 2 phải chờ Transaction đầu commit xong,
   * sau đó đọc thấy `approvalStatus` không còn là `PENDING` nữa -> nhận ngay `409 Conflict`.
   */
  private async lockPendingCooperative(
    manager: EntityManager,
    coopId: string,
  ): Promise<Cooperative> {
    const cooperative = await manager
      .getRepository(Cooperative)
      .createQueryBuilder('coop')
      .setLock('pessimistic_write')
      .where('coop.id = :coopId', { coopId })
      .getOne();

    if (!cooperative) {
      throw new NotFoundException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ HTX',
      });
    }

    if (cooperative.approvalStatus !== ApprovalStatus.PENDING) {
      throw new ConflictException({
        code: 'COOPERATIVE_ALREADY_PROCESSED',
        message: 'Hồ sơ HTX đã được xử lý trước đó',
      });
    }

    return cooperative;
  }

  /**
   * Duyệt hồ sơ HTX trong 1 Transaction ACID:
   * 1. Khóa dòng hồ sơ HTX đang `PENDING`.
   * 2. Đổi `cooperatives.approval_status` -> `APPROVED`, xóa `reject_reason = null`.
   * 3. Kích hoạt `users.account_status` từ `INACTIVE` -> `ACTIVE` để HTX đăng nhập được.
   */
  approveWithLock(coopId: string): Promise<ApproveCooperativeResponse> {
    return this.dataSource.transaction(async (manager) => {
      const cooperative = await this.lockPendingCooperative(manager, coopId);

      cooperative.approvalStatus = ApprovalStatus.APPROVED;
      cooperative.rejectReason = null;
      await manager.save(Cooperative, cooperative);

      await manager.update(
        User,
        { id: cooperative.userId },
        { accountStatus: AccountStatus.ACTIVE },
      );

      return {
        coopId: cooperative.id,
        userId: cooperative.userId,
        cooperativeName: cooperative.cooperativeName,
        approvalStatus: ApprovalStatus.APPROVED,
        accountStatus: AccountStatus.ACTIVE,
      };
    });
  }

  /**
   * Từ chối hồ sơ HTX trong 1 Transaction ACID:
   * 1. Khóa dòng hồ sơ HTX đang `PENDING`.
   * 2. Đổi `cooperatives.approval_status` -> `REJECTED` và lưu `reject_reason`.
   *    (Tài khoản `User` vẫn giữ nguyên `INACTIVE`, không gửi email theo đặc tả).
   */
  rejectWithLock(
    coopId: string,
    reason: string,
  ): Promise<RejectCooperativeResponse> {
    return this.dataSource.transaction(async (manager) => {
      const cooperative = await this.lockPendingCooperative(manager, coopId);

      const trimmedReason = reason.trim();
      cooperative.approvalStatus = ApprovalStatus.REJECTED;
      cooperative.rejectReason = trimmedReason;
      await manager.save(Cooperative, cooperative);

      return {
        coopId: cooperative.id,
        userId: cooperative.userId,
        cooperativeName: cooperative.cooperativeName,
        approvalStatus: ApprovalStatus.REJECTED,
        rejectReason: trimmedReason,
      };
    });
  }
}
