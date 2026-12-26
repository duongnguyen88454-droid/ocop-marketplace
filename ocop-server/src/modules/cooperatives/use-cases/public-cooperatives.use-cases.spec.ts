import { NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  AccountStatus,
  ApprovalStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import { SubOrderItem } from '../../orders/entities/sub-order-item.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { CooperativesQueryRepository } from '../repositories/cooperatives-query.repository.js';
import { GetPublicCooperativeProfileUseCase } from './get-public-cooperative-profile.use-case.js';

/**
 * File Unit Test cho Cụm 1 — API #9: Hồ sơ gian hàng công khai Hợp tác xã (`GET /api/v1/cooperatives/:coopId`).
 *
 * Script này làm gì?
 * - Kiểm tra `GetPublicCooperativeProfileUseCase` (trả hồ sơ khi hợp lệ, ném 404 khi bị khóa/chưa duyệt/không tồn tại).
 * - Kiểm tra `CooperativesQueryRepository.findPublicProfileById`: xác nhận chỉ cho qua HTX `APPROVED` + user `ACTIVE`,
 *   đếm `totalProducts` theo chứng nhận OCOP còn hạn UTC+7, tính `totalSoldCount` từ đơn `CONFIRMED`/`SHIPPING`/`DELIVERED`,
 *   và cố định `avgRating = null`, `storySlug = null` ở Tuần 1.
 */
// Hàm helper tạo QueryBuilder giả cho các hàm truy vấn đếm sản phẩm và tổng đã bán
function createMockQb(overrides: Record<string, unknown> = {}) {
  const qb: Record<string, ReturnType<typeof vi.fn>> = {
    innerJoin: vi.fn(),
    select: vi.fn(),
    where: vi.fn(),
    andWhere: vi.fn(),
    getOne: vi.fn(),
    getCount: vi.fn(),
    getRawOne: vi.fn(),
  };
  for (const fn of Object.values(qb)) {
    fn.mockReturnValue(qb);
  }
  Object.assign(qb, overrides);
  return qb;
}

describe('PublicCooperatives UseCase & QueryRepository', () => {
  let useCase: GetPublicCooperativeProfileUseCase;
  const mockCoopQueryRepo = {
    findPublicProfileById: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicCooperativeProfileUseCase,
        {
          provide: CooperativesQueryRepository,
          useValue: mockCoopQueryRepo,
        },
      ],
    }).compile();

    useCase = module.get(GetPublicCooperativeProfileUseCase);
  });

  it('API #9: trả về hồ sơ công khai HTX với avgRating = null và storySlug = null', async () => {
    const profile = {
      id: 'coop-1',
      cooperativeName: 'HTX Trà Tân Cương',
      provinceCode: '19',
      address: 'Xã Tân Cương, TP Thái Nguyên',
      totalProducts: 6,
      totalSoldCount: 420,
      avgRating: null,
      storySlug: null,
      createdAt: new Date('2026-12-01T00:00:00.000Z'),
    };
    mockCoopQueryRepo.findPublicProfileById.mockResolvedValueOnce(profile);

    const res = await useCase.execute('coop-1');

    expect(res).toEqual(profile);
    expect(res.avgRating).toBeNull();
    expect(res.storySlug).toBeNull();
  });

  it('API #9: ném NotFoundException (404) khi HTX chưa duyệt, bị khóa hoặc không tồn tại', async () => {
    mockCoopQueryRepo.findPublicProfileById.mockResolvedValueOnce(null);

    await expect(useCase.execute('coop-blocked')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('Repository #9: đếm totalProducts hợp lệ theo UTC+7 và tính totalSoldCount từ đơn CONFIRMED/SHIPPING/DELIVERED', async () => {
    const createdAt = new Date('2026-12-10T00:00:00.000Z');
    const coopQb = createMockQb({
      getOne: vi.fn().mockResolvedValueOnce({
        id: 'coop-1',
        cooperativeName: 'HTX Cà Phê Cầu Đất',
        provinceCode: '68',
        address: 'Đà Lạt, Lâm Đồng',
        createdAt,
      }),
    });
    const productQb = createMockQb({
      getCount: vi.fn().mockResolvedValueOnce(4),
    });
    const soldQb = createMockQb({
      getRawOne: vi.fn().mockResolvedValueOnce({ totalSoldCount: '150' }),
    });

    const getRepository = vi.fn((entity: unknown) => {
      if (entity === Product) {
        return { createQueryBuilder: vi.fn().mockReturnValue(productQb) };
      }
      if (entity === SubOrderItem) {
        return { createQueryBuilder: vi.fn().mockReturnValue(soldQb) };
      }
      throw new Error('Unexpected entity');
    });

    const repoModule: TestingModule = await Test.createTestingModule({
      providers: [
        CooperativesQueryRepository,
        {
          provide: getRepositoryToken(Cooperative),
          useValue: {
            createQueryBuilder: vi.fn().mockReturnValue(coopQb),
            manager: { getRepository },
          },
        },
      ],
    }).compile();

    const repo = repoModule.get(CooperativesQueryRepository);
    const todayVn = getTodayVnDateString();
    const res = await repo.findPublicProfileById('coop-1');

    expect(coopQb.andWhere).toHaveBeenCalledWith(
      'coop.approvalStatus = :coopApproved',
      { coopApproved: ApprovalStatus.APPROVED },
    );
    expect(coopQb.andWhere).toHaveBeenCalledWith(
      'coopUser.accountStatus = :userActive',
      { userActive: AccountStatus.ACTIVE },
    );
    expect(productQb.andWhere).toHaveBeenCalledWith(
      expect.stringContaining('cert.expiry_date >= :todayVn'),
      { certApproved: ApprovalStatus.APPROVED, todayVn },
    );
    expect(soldQb.andWhere).toHaveBeenCalledWith(
      'so.orderStatus IN (:...statuses)',
      {
        statuses: [
          SubOrderStatus.CONFIRMED,
          SubOrderStatus.SHIPPING,
          SubOrderStatus.DELIVERED,
        ],
      },
    );
    expect(res).toEqual({
      id: 'coop-1',
      cooperativeName: 'HTX Cà Phê Cầu Đất',
      provinceCode: '68',
      address: 'Đà Lạt, Lâm Đồng',
      totalProducts: 4,
      totalSoldCount: 150,
      avgRating: null,
      storySlug: null,
      createdAt,
    });
  });
});
