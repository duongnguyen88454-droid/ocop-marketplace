import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import {
  AccountStatus,
  ApprovalStatus,
  Role,
} from '../../../common/enums/index.js';
import { AuthToken } from '../../auth/entities/auth-token.entity.js';
import { BuyerBusiness } from '../entities/buyer-business.entity.js';
import { Cooperative } from '../entities/cooperative.entity.js';
import { User } from '../entities/user.entity.js';

export interface FindAdminUsersParams {
  keyword?: string;
  role?: Role.BUYER | Role.HTX;
  status?: AccountStatus;
  page: number;
  limit: number;
}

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
  ) { }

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

  /**
   * Truy vấn danh sách người dùng cho trang Admin (phân trang + lọc + tìm kiếm đa bảng).
   *
   * Luồng hoạt động:
   * 1. Tạo QueryBuilder trên bảng `users`, LEFT JOIN sang `buyer_businesses` và `cooperatives`
   *    để tìm kiếm được cả tên hộ kinh doanh, mã số thuế và tên HTX dù chỉ trả thông tin của `User`.
   * 2. Luôn giới hạn `role IN ('BUYER', 'HTX')` để không bao giờ lộ tài khoản ADMIN trong danh sách.
   * 3. Nếu có `status`, lọc thêm theo `account_status`.
   * 4. Nếu có `keyword`, tìm gần đúng không phân biệt hoa/thường (`ILIKE` của PostgreSQL) trên 6 trường.
   * 5. Sắp xếp người mới nhất lên đầu (`createdAt DESC`) và phân trang bằng `skip` / `take`.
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

    // Mặc định loại trừ ADMIN; nếu truyền ?role=BUYER hoặc ?role=HTX thì chỉ lọc đúng vai trò đó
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

    // getManyAndCount() chạy query lấy danh sách + query COUNT(*) tổng số bản ghi khớp điều kiện
    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  /**
   * Cập nhật trạng thái tài khoản trong 1 Transaction ACID.
   *
   * Luồng hoạt động:
   * 1. Cập nhật `account_status` của `users` sang trạng thái mới (`ACTIVE` hoặc `SUSPENDED`).
   * 2. Nếu trạng thái mới là `SUSPENDED` (cấm/khóa): thu hồi toàn bộ refresh token đang hoạt động
   *    (`is_revoked = true`) trong bảng `auth_tokens` để buộc phiên đăng nhập hiện tại bị đăng xuất ngay
   *    khi refresh hoặc bị chặn ở `JwtAuthGuard`.
   * 3. Đọc lại bản ghi `User` mới nhất và trả về.
   */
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

