import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import {
  AccountStatus,
  ApprovalStatus,
  Role,
} from '../../../common/enums/index.js';
import { BuyerBusiness } from '../entities/buyer-business.entity.js';
import { Cooperative } from '../entities/cooperative.entity.js';
import { User } from '../entities/user.entity.js';

export interface CreateBuyerInput {
  email: string;
  passwordHash: string;
  fullName: string;
  phone: string;
  businessName: string;
  taxCode: string;
  address: string;
  destLat: number;
  destLng: number;
}

export interface CreateHtxInput {
  email: string;
  passwordHash: string;
  fullName: string;
  phone: string;
  cooperativeName: string;
  provinceCode: string;
  address: string;
  destLat: number;
  destLng: number;
  businessLicenseUrl: string;
}

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(BuyerBusiness)
    private readonly buyerBusinessRepo: Repository<BuyerBusiness>,
    private readonly dataSource: DataSource,
  ) {}

  findById(id: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { id } });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({
      where: { email: email.trim().toLowerCase() },
    });
  }

  findByEmailWithCooperative(email: string): Promise<User | null> {
    return this.userRepo.findOne({
      where: { email: email.trim().toLowerCase() },
      relations: { cooperative: true },
    });
  }

  async existsByEmail(email: string): Promise<boolean> {
    const existing = await this.findByEmail(email);
    return existing !== null;
  }

  async existsByTaxCode(taxCode: string): Promise<boolean> {
    const existing = await this.buyerBusinessRepo.findOne({
      where: { taxCode: taxCode.trim() },
    });
    return existing !== null;
  }

  createBuyerWithBusiness(input: CreateBuyerInput): Promise<User> {
    return this.dataSource.transaction(async (manager) => {
      const user = manager.create(User, {
        email: input.email.trim().toLowerCase(),
        passwordHash: input.passwordHash,
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
        role: Role.BUYER,
        accountStatus: AccountStatus.ACTIVE,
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

  createHtxWithCooperative(input: CreateHtxInput): Promise<User> {
    return this.dataSource.transaction(async (manager) => {
      const user = manager.create(User, {
        email: input.email.trim().toLowerCase(),
        passwordHash: input.passwordHash,
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
        role: Role.HTX,
        accountStatus: AccountStatus.INACTIVE,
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
}

