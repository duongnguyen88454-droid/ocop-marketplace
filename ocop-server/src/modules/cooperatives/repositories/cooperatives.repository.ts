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
  keyword?: string;
  status?: ApprovalStatus;
  page: number;
  limit: number;
}

export interface ResubmitCooperativeInput {
  fullName: string;
  phone: string;
  cooperativeName: string;
  provinceCode: string;
  address: string;
  destLat: number;
  destLng: number;
  businessLicenseUrl: string;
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
  ) { }

  // Dùng cho các module khác (vd: Certificates / Products) tìm HTX theo `userId` đang đăng nhập
  findByUserId(userId: string): Promise<Cooperative | null> {
    return this.coopRepo.findOne({ where: { userId } });
  }

  // Lấy chi tiết hồ sơ HTX kèm thông tin tài khoản người đại diện theo `userId`
  findDetailByUserId(userId: string): Promise<Cooperative | null> {
    return this.coopRepo.findOne({
      where: { userId },
      relations: { user: true },
    });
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
      .leftJoin('coop.user', 'user')
      .select([
        'coop.id',
        'coop.cooperativeName',
        'coop.approvalStatus',
        'coop.createdAt',
      ]);

    if (params.status) {
      qb.andWhere('coop.approvalStatus = :status', { status: params.status });
    }
    //Tìm kiếm từ tương tự trên 3 cột fullName, email , cooperativeName
    if (params.keyword) {
      qb.andWhere(
        '(coop.cooperativeName ILIKE :kw OR user.fullName ILIKE :kw OR user.email ILIKE :kw)',
        { kw: `%${params.keyword}%` },
      );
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

  /**
   * HTX nộp lại hồ sơ sau khi bị từ chối trong 1 Transaction ACID:
   * 1. Khóa dòng hồ sơ theo `userId` (`pessimistic_write`).
   * 2. Chỉ cho phép nộp lại khi `approvalStatus === REJECTED` (ngược lại trả 409 Conflict).
   * 3. Cập nhật thông tin người đại diện (`users`) và hồ sơ HTX (`cooperatives`),
   *    chuyển `approvalStatus` về `PENDING` và xóa `rejectReason = null`.
   */
  resubmitWithLock(
    userId: string,
    input: ResubmitCooperativeInput,
  ): Promise<Cooperative> {
    return this.dataSource.transaction(async (manager) => {
      const cooperative = await manager
        .getRepository(Cooperative)
        .createQueryBuilder('coop')
        .setLock('pessimistic_write')
        .where('coop.userId = :userId', { userId })
        .getOne();

      if (!cooperative) {
        throw new NotFoundException({
          code: 'COOPERATIVE_NOT_FOUND',
          message: 'Không tìm thấy hồ sơ hợp tác xã',
        });
      }

      if (cooperative.approvalStatus !== ApprovalStatus.REJECTED) {
        throw new ConflictException({
          code: 'COOPERATIVE_NOT_REJECTED',
          message: 'Chỉ có thể nộp lại hồ sơ khi trạng thái đang là REJECTED',
        });
      }

      await manager.update(
        User,
        { id: userId },
        {
          fullName: input.fullName.trim(),
          phone: input.phone.trim(),
        },
      );

      cooperative.cooperativeName = input.cooperativeName.trim();
      cooperative.provinceCode = input.provinceCode.trim();
      cooperative.address = input.address.trim();
      cooperative.destLat = input.destLat;
      cooperative.destLng = input.destLng;
      cooperative.businessLicenseUrl = input.businessLicenseUrl.trim();
      cooperative.approvalStatus = ApprovalStatus.PENDING;
      cooperative.rejectReason = null;

      await manager.save(Cooperative, cooperative);

      return manager.findOneOrFail(Cooperative, {
        where: { id: cooperative.id },
        relations: { user: true },
      });
    });
  }
}
