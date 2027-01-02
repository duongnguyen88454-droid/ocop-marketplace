import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { DataSource } from 'typeorm';
import { AccountStatus, ApprovalStatus } from '../../../common/enums/index.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { User } from '../../users/entities/user.entity.js';
import type {
  ApproveCooperativeResponse,
  RejectCooperativeResponse,
} from '../interfaces/cooperative-admin.interface.js';
import type { ResubmitCooperativeInput } from '../interfaces/cooperatives-repository.interface.js';

/**
 * Repository chuyên trách thao tác GHI & Transaction (Command) cho bảng `cooperatives`.
 */
@Injectable()
export class CooperativesCommandRepository {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * Khóa dòng hồ sơ HTX bằng `SELECT ... FOR UPDATE` (`pessimistic_write`)
   * để chống 2 Admin duyệt/từ chối trùng cùng một hồ sơ.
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

  // Duyệt hồ sơ HTX trong 1 Transaction ACID và kích hoạt tài khoản User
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

  // Từ chối hồ sơ HTX trong 1 Transaction ACID và lưu lý do từ chối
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

  // HTX nộp lại hồ sơ sau khi bị từ chối (chỉ cho phép khi đang REJECTED) trong 1 Transaction ACID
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
          message:
            'Chỉ có thể nộp lại hồ sơ khi trạng thái đang là REJECTED',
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

