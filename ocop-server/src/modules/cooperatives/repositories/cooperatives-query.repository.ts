import { Injectable } from '@nestjs/common';
import {
  AccountStatus,
  ApprovalStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import { SubOrderItem } from '../../orders/entities/sub-order-item.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import type { PublicCooperativeProfile } from '../interfaces/cooperative-public.interface.js';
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

  // Dùng cho Guard & các module HTX tìm hồ sơ theo `userId` (chỉ lấy cột nhẹ, bỏ qua `businessLicenseUrl` Base64)
  findByUserId(userId: string): Promise<Cooperative | null> {
    return this.coopRepo.findOne({
      where: { userId },
      select: {
        id: true,
        userId: true,
        cooperativeName: true,
        provinceCode: true,
        address: true,
        destLat: true,
        destLng: true,
        approvalStatus: true,
        rejectReason: true,
        createdAt: true,
        updatedAt: true,
      },
    });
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

  /**
   * API #9: Lấy hồ sơ gian hàng công khai của HTX.
   * - Chỉ trả kết quả khi `approvalStatus = APPROVED` và tài khoản đại diện `ACTIVE`.
   * - `totalProducts`: đếm sản phẩm thỏa đủ 3 điều kiện mở bán công khai (active + HTX duyệt + OCOP còn hạn UTC+7).
   * - `totalSoldCount`: tổng số lượng đã bán từ các đơn con ở trạng thái CONFIRMED / SHIPPING / DELIVERED.
   * - `avgRating`, `storySlug`: tạm trả `null` ở Tuần 1 (chưa có bảng `reviews` và `stories`).
   */
  async findPublicProfileById(
    coopId: string,
  ): Promise<PublicCooperativeProfile | null> {
    const cooperative = await this.coopRepo
      .createQueryBuilder('coop')
      .innerJoin('coop.user', 'coopUser')
      .where('coop.id = :coopId', { coopId })
      .andWhere('coop.approvalStatus = :coopApproved', {
        coopApproved: ApprovalStatus.APPROVED,
      })
      .andWhere('coopUser.accountStatus = :userActive', {
        userActive: AccountStatus.ACTIVE,
      })
      .getOne();

    if (!cooperative) {
      return null;
    }

    const todayVn = getTodayVnDateString();
    const productRepo = this.coopRepo.manager.getRepository(Product);
    const subOrderItemRepo = this.coopRepo.manager.getRepository(SubOrderItem);

    const [totalProducts, soldRaw] = await Promise.all([
      productRepo
        .createQueryBuilder('product')
        .where('product.coopId = :coopId', { coopId })
        .andWhere('product.isActive = :isActive', { isActive: true })
        .andWhere(
          `EXISTS (
            SELECT 1
            FROM ocop_certificates cert
            WHERE cert.product_id = product.id
              AND cert.status = :certApproved
              AND cert.expiry_date >= :todayVn
          )`,
          {
            certApproved: ApprovalStatus.APPROVED,
            todayVn,
          },
        )
        .getCount(),
      subOrderItemRepo
        .createQueryBuilder('soi')
        .innerJoin('soi.subOrder', 'so')
        .select('COALESCE(SUM(soi.quantity), 0)', 'totalSoldCount')
        .where('so.coopId = :coopId', { coopId })
        .andWhere('so.orderStatus IN (:...statuses)', {
          statuses: [
            SubOrderStatus.CONFIRMED,
            SubOrderStatus.SHIPPING,
            SubOrderStatus.DELIVERED,
          ],
        })
        .getRawOne<{ totalSoldCount: string | number }>(),
    ]);

    return {
      id: cooperative.id,
      cooperativeName: cooperative.cooperativeName,
      provinceCode: cooperative.provinceCode,
      address: cooperative.address,
      totalProducts,
      totalSoldCount: Math.round(Number(soldRaw?.totalSoldCount ?? 0)),
      avgRating: null,
      storySlug: null,
      createdAt: cooperative.createdAt,
    };
  }
}

