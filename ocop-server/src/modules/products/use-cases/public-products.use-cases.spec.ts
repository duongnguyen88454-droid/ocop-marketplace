import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  AccountStatus,
  ApprovalStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import { ProductBatch } from '../../batches/entities/product-batch.entity.js';
import { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import { SubOrderItem } from '../../orders/entities/sub-order-item.entity.js';
import { ProductImage } from '../entities/product-image.entity.js';
import { Product } from '../entities/product.entity.js';
import { WholesaleTier } from '../entities/wholesale-tier.entity.js';
import { PublicProductsQueryRepository } from '../repositories/public-products-query.repository.js';
import { GetPublicProductDetailUseCase } from './get-public-product-detail.use-case.js';
import { ListPublicProductsUseCase } from './list-public-products.use-case.js';

/**
 * File Unit Test cho Cụm 1 — API công khai Sản phẩm OCOP (#7 và #8).
 *
 * Script này làm gì?
 * - Kiểm tra tầng Use Case (`ListPublicProductsUseCase`, `GetPublicProductDetailUseCase`) bằng mock repository.
 * - Kiểm tra logic tạo câu query TypeORM trong `PublicProductsQueryRepository` bằng mock QueryBuilder/Repository
 *   (không cần kết nối DB thật khi chạy unit test).
 *
 * Luồng test chính:
 * 1. API #7: kiểm tra giá trị mặc định (page=1, limit=12, sortBy='newest'), truyền bộ lọc và chặn `minPrice > maxPrice` (400).
 * 2. API #8: trả đúng chi tiết sản phẩm khi hợp lệ, ném 404 khi sản phẩm ẩn/HTX khóa/OCOP hết hạn.
 * 3. Repository: xác nhận áp đủ 3 điều kiện công khai theo ngày UTC+7, lấy đúng ảnh đầu tiên làm thumbnail
 *    và chỉ tính `soldCount` từ các đơn con ở trạng thái `CONFIRMED`, `SHIPPING`, `DELIVERED`.
 */
// Hàm helper tạo QueryBuilder giả (chainable) để giả lập các bước `.where().andWhere().orderBy()...` của TypeORM
function createMockQueryBuilder(overrides: Record<string, unknown> = {}) {
  const qb: Record<string, ReturnType<typeof vi.fn>> = {
    innerJoin: vi.fn(),
    innerJoinAndSelect: vi.fn(),
    where: vi.fn(),
    andWhere: vi.fn(),
    select: vi.fn(),
    addSelect: vi.fn(),
    orderBy: vi.fn(),
    addOrderBy: vi.fn(),
    offset: vi.fn(),
    limit: vi.fn(),
    clone: vi.fn(),
    getCount: vi.fn(),
    getRawMany: vi.fn(),
    getOne: vi.fn(),
    getRawOne: vi.fn(),
  };

  for (const fn of Object.values(qb)) {
    fn.mockReturnValue(qb);
  }
  qb.clone.mockImplementation(() => qb);
  Object.assign(qb, overrides);
  return qb;
}

describe('PublicProducts UseCases & QueryRepository', () => {
  let listUseCase: ListPublicProductsUseCase;
  let getDetailUseCase: GetPublicProductDetailUseCase;

  const mockPublicProductsRepo = {
    findPublicProducts: vi.fn(),
    findPublicProductDetailById: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListPublicProductsUseCase,
        GetPublicProductDetailUseCase,
        {
          provide: PublicProductsQueryRepository,
          useValue: mockPublicProductsRepo,
        },
      ],
    }).compile();

    listUseCase = module.get(ListPublicProductsUseCase);
    getDetailUseCase = module.get(GetPublicProductDetailUseCase);
  });

  it('API #7: dùng giá trị mặc định (page=1, limit=12, sortBy=newest) và truyền đúng các bộ lọc', async () => {
    const sampleCard = {
      id: 'prod-1',
      name: 'Trà Shan Tuyết',
      thumbnailUrl: 'https://cdn.example/tra.jpg',
      coopId: 'coop-1',
      cooperativeName: 'HTX Suối Giàng',
      provinceCode: '15',
      ocopStar: 5,
      ratingAvg: 4.8,
      soldCount: 120,
      isPerishable: false,
      minUnitPrice: 185000,
      moq: 10,
      availableStock: 300,
    };
    mockPublicProductsRepo.findPublicProducts.mockResolvedValueOnce({
      items: [sampleCard],
      total: 1,
    });

    const result = await listUseCase.execute({
      keyword: 'Trà',
      ocopStar: '5',
      provinceCode: '15',
      isPerishable: false,
      minPrice: 100000,
      maxPrice: 250000,
    });

    expect(mockPublicProductsRepo.findPublicProducts).toHaveBeenCalledWith({
      keyword: 'Trà',
      ocopStar: 5,
      provinceCode: '15',
      coopId: undefined,
      isPerishable: false,
      minPrice: 100000,
      maxPrice: 250000,
      sortBy: 'newest',
      page: 1,
      limit: 12,
    });
    expect(result).toEqual({
      items: [sampleCard],
      page: 1,
      total: 1,
    });
  });

  it('API #7: ném BadRequestException khi minPrice > maxPrice', async () => {
    await expect(
      listUseCase.execute({
        minPrice: 300000,
        maxPrice: 100000,
      }),
    ).rejects.toThrow(BadRequestException);
    expect(mockPublicProductsRepo.findPublicProducts).not.toHaveBeenCalled();
  });

  it('API #8: trả về chi tiết sản phẩm công khai khi hợp lệ', async () => {
    const detail = {
      id: 'prod-1',
      name: 'Trà Shan Tuyết',
      description: 'Đặc sản Yên Bái',
      images: [{ id: 'img-1', imageUrl: 'https://cdn.example/1.jpg', sortOrder: 0 }],
      weightKg: 0.5,
      isPerishable: false,
      ocopStar: 5,
      ratingAvg: 4.9,
      soldCount: 80,
      tiers: [{ minQuantity: 10, unitPrice: 185000 }],
      availableStock: 200,
      cooperative: {
        id: 'coop-1',
        cooperativeName: 'HTX Suối Giàng',
        provinceCode: '15',
        address: 'Văn Chấn, Yên Bái',
      },
      certificate: {
        starRating: '5' as const,
        decisionNumber: '123/QĐ-UBND',
        issueDate: '2025-01-01',
        expiryDate: '2028-01-01',
      },
    };
    mockPublicProductsRepo.findPublicProductDetailById.mockResolvedValueOnce(detail);

    const res = await getDetailUseCase.execute('prod-1');
    expect(res).toEqual(detail);
  });

  it('API #8: ném NotFoundException (404) khi sản phẩm ẩn, HTX bị khóa hoặc hết hạn OCOP', async () => {
    mockPublicProductsRepo.findPublicProductDetailById.mockResolvedValueOnce(null);

    await expect(getDetailUseCase.execute('prod-expired')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('Repository #7: lọc đủ 3 điều kiện công khai theo UTC+7 và gắn thumbnail có sortOrder nhỏ nhất', async () => {
    const qb = createMockQueryBuilder({
      getCount: vi.fn().mockResolvedValueOnce(1),
      getRawMany: vi.fn().mockResolvedValueOnce([
        {
          id: 'prod-1',
          name: 'Cà phê Arabica',
          coopId: 'coop-1',
          cooperativeName: 'HTX Cầu Đất',
          provinceCode: '68',
          ocopStar: 4,
          ratingAvg: 4.5,
          isPerishable: false,
          weightKg: '0.5',
          soldCount: '45',
          minUnitPrice: '150000',
          moq: '5',
          availableStock: '120',
        },
      ]),
    });

    const imageRepo = {
      find: vi.fn().mockResolvedValueOnce([
        { productId: 'prod-1', imageUrl: 'https://img/first.jpg', sortOrder: 0 },
        { productId: 'prod-1', imageUrl: 'https://img/second.jpg', sortOrder: 1 },
      ]),
    };

    const repoModule: TestingModule = await Test.createTestingModule({
      providers: [
        PublicProductsQueryRepository,
        {
          provide: getRepositoryToken(Product),
          useValue: { createQueryBuilder: vi.fn().mockReturnValue(qb) },
        },
        { provide: getRepositoryToken(ProductImage), useValue: imageRepo },
        { provide: getRepositoryToken(WholesaleTier), useValue: {} },
        { provide: getRepositoryToken(OcopCertificate), useValue: {} },
        { provide: getRepositoryToken(ProductBatch), useValue: {} },
        { provide: getRepositoryToken(SubOrderItem), useValue: {} },
      ],
    }).compile();

    const repo = repoModule.get(PublicProductsQueryRepository);
    const todayVn = getTodayVnDateString();
    const res = await repo.findPublicProducts({
      sortBy: 'price_asc',
      page: 1,
      limit: 12,
    });

    expect(qb.where).toHaveBeenCalledWith('product.isActive = :isActive', {
      isActive: true,
    });
    expect(qb.andWhere).toHaveBeenCalledWith(
      'coop.approvalStatus = :coopApproved',
      { coopApproved: ApprovalStatus.APPROVED },
    );
    expect(qb.andWhere).toHaveBeenCalledWith(
      'coopUser.accountStatus = :userActive',
      { userActive: AccountStatus.ACTIVE },
    );
    expect(qb.andWhere).toHaveBeenCalledWith(
      expect.stringContaining('cert.expiry_date >= :todayVn'),
      { certApproved: ApprovalStatus.APPROVED, todayVn },
    );
    expect(res).toEqual({
      total: 1,
      items: [
        {
          id: 'prod-1',
          name: 'Cà phê Arabica',
          thumbnailUrl: 'https://img/first.jpg',
          coopId: 'coop-1',
          cooperativeName: 'HTX Cầu Đất',
          provinceCode: '68',
          ocopStar: 4,
          ratingAvg: 4.5,
          soldCount: 45,
          isPerishable: false,
          weightKg: 0.5,
          minUnitPrice: 150000,
          moq: 5,
          availableStock: 120,
        },
      ],
    });
  });

  it('Repository #8: trả null nếu không tìm thấy chứng nhận OCOP còn hiệu lực', async () => {
    const productQb = createMockQueryBuilder({
      getOne: vi.fn().mockResolvedValueOnce({
        id: 'prod-1',
        cooperative: { id: 'coop-1' },
      }),
    });
    const certQb = createMockQueryBuilder({
      getOne: vi.fn().mockResolvedValueOnce(null),
    });
    const batchQb = createMockQueryBuilder({
      getRawOne: vi.fn().mockResolvedValueOnce({ availableStock: '100' }),
    });
    const soldQb = createMockQueryBuilder({
      getRawOne: vi.fn().mockResolvedValueOnce({ soldCount: '25' }),
    });

    const repoModule: TestingModule = await Test.createTestingModule({
      providers: [
        PublicProductsQueryRepository,
        {
          provide: getRepositoryToken(Product),
          useValue: { createQueryBuilder: vi.fn().mockReturnValue(productQb) },
        },
        {
          provide: getRepositoryToken(ProductImage),
          useValue: { find: vi.fn().mockResolvedValueOnce([]) },
        },
        {
          provide: getRepositoryToken(WholesaleTier),
          useValue: { find: vi.fn().mockResolvedValueOnce([]) },
        },
        {
          provide: getRepositoryToken(OcopCertificate),
          useValue: { createQueryBuilder: vi.fn().mockReturnValue(certQb) },
        },
        {
          provide: getRepositoryToken(ProductBatch),
          useValue: { createQueryBuilder: vi.fn().mockReturnValue(batchQb) },
        },
        {
          provide: getRepositoryToken(SubOrderItem),
          useValue: { createQueryBuilder: vi.fn().mockReturnValue(soldQb) },
        },
      ],
    }).compile();

    const repo = repoModule.get(PublicProductsQueryRepository);
    const detail = await repo.findPublicProductDetailById('prod-1');

    expect(detail).toBeNull();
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
  });
});
