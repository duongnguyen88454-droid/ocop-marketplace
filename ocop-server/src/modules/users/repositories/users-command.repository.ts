import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  AccountStatus,
  ApprovalStatus,
  Role,
} from '../../../common/enums/index.js';
import { AuthToken } from '../../auth/entities/auth-token.entity.js';
import { BuyerBusiness } from '../entities/buyer-business.entity.js';
import { Cooperative } from '../entities/cooperative.entity.js';
import { User } from '../entities/user.entity.js';
import type {
  CreateBuyerInput,
  CreateHtxInput,
} from '../interfaces/users-repository.interface.js';

/**
 * Repository chuyên trách thao tác GHI & Transaction (Command) cho người dùng (`users`).
 */
@Injectable()
export class UsersCommandRepository {
  constructor(private readonly dataSource: DataSource) {}

  // Tạo tài khoản Buyer kèm hồ sơ doanh nghiệp trong 1 Transaction ACID
  createBuyerWithBusiness(input: CreateBuyerInput): Promise<User> {
    return this.dataSource.transaction(async (manager) => {
      const user = manager.create(User, {
        email: input.email.trim().toLowerCase(),
        passwordHash: input.passwordHash,
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
        role: Role.BUYER,
        accountStatus: AccountStatus.ACTIVE,
        marketingEmailOptIn: input.marketingEmailOptIn,
      });
      const createdUser = await manager.save(User, user);

      const buyerBusiness = manager.create(BuyerBusiness, {
        userId: createdUser.id,
        businessName: input.businessName.trim(),
        taxCode: input.taxCode.trim(),
        address: input.address.trim(),
        destLat: input.destLat,
        destLng: input.destLng,
      });
      await manager.save(BuyerBusiness, buyerBusiness);

      return createdUser;
    });
  }

  // Tạo tài khoản HTX (ACTIVE) kèm hồ sơ hợp tác xã (PENDING) trong 1 Transaction ACID
  createHtxWithCooperative(input: CreateHtxInput): Promise<User> {
    return this.dataSource.transaction(async (manager) => {
      const user = manager.create(User, {
        email: input.email.trim().toLowerCase(),
        passwordHash: input.passwordHash,
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
        role: Role.HTX,
        accountStatus: AccountStatus.ACTIVE,
      });
      const createdUser = await manager.save(User, user);

      const cooperative = manager.create(Cooperative, {
        userId: createdUser.id,
        cooperativeName: input.cooperativeName.trim(),
        provinceCode: input.provinceCode.trim(),
        address: input.address.trim(),
        destLat: input.destLat,
        destLng: input.destLng,
        businessLicenseUrl: input.businessLicenseUrl.trim(),
        approvalStatus: ApprovalStatus.PENDING,
      });
      await manager.save(Cooperative, cooperative);

      return createdUser;
    });
  }

  // Cập nhật trạng thái tài khoản và thu hồi toàn bộ refresh token nếu chuyển sang SUSPENDED
  async updateStatusAndRevokeTokens(
    userId: string,
    status: AccountStatus.ACTIVE | AccountStatus.SUSPENDED,
  ): Promise<User> {
    return this.dataSource.transaction(async (manager) => {
      await manager.update(User, { id: userId }, { accountStatus: status });

      if (status === AccountStatus.SUSPENDED) {
        await manager.update(
          AuthToken,
          { userId, isRevoked: false },
          { isRevoked: true },
        );
      }

      return manager.findOneByOrFail(User, { id: userId });
    });
  }
}

