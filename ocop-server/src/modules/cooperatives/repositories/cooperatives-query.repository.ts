import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import type { FindCooperativesParams } from '../interfaces/cooperatives-repository.interface.js';

/**
 * Repository chuyên trách truy vấn ĐỌC (Query) cho bảng `cooperatives`.
 */
@Injectable()
export class CooperativesQueryRepository {
  constructor(
    @InjectRepository(Cooperative)
    private readonly coopRepo: Repository<Cooperative>,
  ) {}

  // Dùng cho các module khác (vd: Products, Guard) tìm HTX theo `userId` đang đăng nhập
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
   * Lấy danh sách hồ sơ HTX bản nhẹ (bỏ qua `businessLicenseUrl` Base64).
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

  // Lấy chi tiết 1 hồ sơ HTX kèm thông tin tài khoản người đại diện và ảnh giấy phép kinh doanh Base64
  findDetailById(coopId: string): Promise<Cooperative | null> {
    return this.coopRepo.findOne({
      where: { id: coopId },
      relations: { user: true },
    });
  }
}

