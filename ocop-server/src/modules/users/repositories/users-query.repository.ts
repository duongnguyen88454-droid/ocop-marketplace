import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../../common/enums/index.js';
import { BuyerBusiness } from '../entities/buyer-business.entity.js';
import { User } from '../entities/user.entity.js';
import type { FindAdminUsersParams } from '../interfaces/users-repository.interface.js';

/**
 * Repository chuyên trách truy vấn ĐỌC (Query) cho người dùng (`users`, `buyer_businesses`).
 */
@Injectable()
export class UsersQueryRepository {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(BuyerBusiness)
    private readonly buyerBusinessRepo: Repository<BuyerBusiness>,
  ) {}

  // Chỉ chấp nhận JWT còn gắn với phiên chưa bị thu hồi.
  findByActiveSession(id: string, accessToken: string): Promise<User | null> {
    return this.userRepo.createQueryBuilder('u')
      .innerJoin('u.authTokens', 'session')
      .where('u.id = :id', { id })
      .andWhere('session.accessToken = :accessToken', { accessToken })
      .andWhere('session.isRevoked = false')
      .getOne();
  }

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

  /**
   * Truy vấn danh sách người dùng cho trang Admin (phân trang + lọc + tìm kiếm đa bảng).
   */
  async findAdminUsers(
    params: FindAdminUsersParams,
  ): Promise<{ items: User[]; total: number }> {
    const qb = this.userRepo
      .createQueryBuilder('user')
      .leftJoin('user.buyerBusiness', 'buyerBusiness')
      .leftJoin('user.cooperative', 'cooperative')
      .select([
        'user.id',
        'user.email',
        'user.fullName',
        'user.phone',
        'user.role',
        'user.accountStatus',
        'user.createdAt',
      ]);

    const allowedRoles = params.role ? [params.role] : [Role.BUYER, Role.HTX];
    qb.where('user.role IN (:...allowedRoles)', { allowedRoles });

    if (params.status) {
      qb.andWhere('user.accountStatus = :status', { status: params.status });
    }

    const trimmedKeyword = params.keyword?.trim();
    if (trimmedKeyword) {
      qb.andWhere(
        '(user.email ILIKE :kw OR user.fullName ILIKE :kw OR user.phone ILIKE :kw OR buyerBusiness.businessName ILIKE :kw OR buyerBusiness.taxCode ILIKE :kw OR cooperative.cooperativeName ILIKE :kw)',
        { kw: `%${trimmedKeyword}%` },
      );
    }

    qb.orderBy('user.createdAt', 'DESC')
      .skip((params.page - 1) * params.limit)
      .take(params.limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }
}

