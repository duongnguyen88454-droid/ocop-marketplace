import { NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { CertificatesCommandRepository } from '../repositories/certificates-command.repository.js';
import { CertificatesQueryRepository } from '../repositories/certificates-query.repository.js';
import { ApproveCertificateUseCase } from './approve-certificate.use-case.js';
import { GetCertificateDetailUseCase } from './get-certificate-detail.use-case.js';
import { ListCertificatesUseCase } from './list-certificates.use-case.js';
import { RejectCertificateUseCase } from './reject-certificate.use-case.js';

/**
 * Unit test cho các Use Case quản lý & duyệt chứng nhận OCOP (Admin).
 */
describe('Certificates UseCases', () => {
  let listCertificatesUseCase: ListCertificatesUseCase;
  let getCertificateDetailUseCase: GetCertificateDetailUseCase;
  let approveCertificateUseCase: ApproveCertificateUseCase;
  let rejectCertificateUseCase: RejectCertificateUseCase;

  const mockCertRepo = {
    findAdminCertificates: vi.fn(),
    findDetailById: vi.fn(),
    approveWithLock: vi.fn(),
    rejectWithLock: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListCertificatesUseCase,
        GetCertificateDetailUseCase,
        ApproveCertificateUseCase,
        RejectCertificateUseCase,
        { provide: CertificatesQueryRepository, useValue: mockCertRepo },
        { provide: CertificatesCommandRepository, useValue: mockCertRepo },
      ],
    }).compile();

    listCertificatesUseCase = module.get(ListCertificatesUseCase);
    getCertificateDetailUseCase = module.get(GetCertificateDetailUseCase);
    approveCertificateUseCase = module.get(ApproveCertificateUseCase);
    rejectCertificateUseCase = module.get(RejectCertificateUseCase);
  });

  it('trả danh sách chứng nhận OCOP dạng tóm tắt với starRating kiểu chuỗi', async () => {
    const now = new Date('2026-12-17T00:00:00.000Z');
    mockCertRepo.findAdminCertificates.mockResolvedValueOnce({
      items: [
        {
          id: 'cert-1',
          starRating: 4,
          status: ApprovalStatus.PENDING,
          createdAt: now,
          product: {
            name: 'Tra Tan Cuong',
            cooperative: { cooperativeName: 'HTX Tan Cuong' },
          },
        },
      ],
      total: 1,
    });

    const res = await listCertificatesUseCase.execute({ page: 1, limit: 10 });
    expect(res.items[0]).toEqual({
      id: 'cert-1',
      productName: 'Tra Tan Cuong',
      cooperativeName: 'HTX Tan Cuong',
      starRating: '4',
      status: ApprovalStatus.PENDING,
      createdAt: now,
    });
  });

  it('trả chi tiết chứng nhận OCOP kèm thông tin sản phẩm hoặc ném 404 nếu không tồn tại', async () => {
    mockCertRepo.findDetailById.mockResolvedValueOnce(null);
    await expect(
      getCertificateDetailUseCase.execute('missing-cert'),
    ).rejects.toThrow(NotFoundException);

    const now = new Date('2026-12-17T00:00:00.000Z');
    mockCertRepo.findDetailById.mockResolvedValueOnce({
      id: 'cert-1',
      productId: 'prod-1',
      starRating: 5,
      decisionNumber: '123/QD-UBND',
      issueDate: '2026-01-01',
      expiryDate: '2028-01-01',
      certFileUrl: 'data:image/png;base64,AAA',
      status: ApprovalStatus.APPROVED,
      rejectReason: null,
      reviewedAt: now,
      createdAt: now,
      product: {
        coopId: 'coop-1',
        name: 'Tra Tan Cuong',
        description: 'Tra Thai Nguyen chinh goc',
        weightKg: 0.5,
        isPerishable: false,
        cooperative: { cooperativeName: 'HTX Tan Cuong' },
        images: [
          { id: 'img-2', imageUrl: 'data:image/png;base64,2', sortOrder: 1 },
          { id: 'img-1', imageUrl: 'data:image/png;base64,1', sortOrder: 0 },
        ],
        tiers: [
          { minQuantity: 50, unitPrice: 150000 },
          { minQuantity: 10, unitPrice: 180000 },
        ],
      },
      reviewer: { fullName: 'System Admin' },
    });

    const detail = await getCertificateDetailUseCase.execute('cert-1');
    expect(detail.starRating).toBe('5');
    expect(detail.reviewedByName).toBe('System Admin');
    expect(detail.productDescription).toBe('Tra Thai Nguyen chinh goc');
    expect(detail.productImages.map((i) => i.id)).toEqual(['img-1', 'img-2']);
    expect(detail.productTiers.map((t) => t.minQuantity)).toEqual([10, 50]);
  });

  it('gọi approveWithLock và rejectWithLock kèm adminId', async () => {
    mockCertRepo.approveWithLock.mockResolvedValueOnce({
      id: 'cert-1',
      productId: 'prod-1',
      status: ApprovalStatus.APPROVED,
    });
    const approved = await approveCertificateUseCase.execute(
      'cert-1',
      'admin-1',
    );
    expect(approved.status).toBe(ApprovalStatus.APPROVED);

    mockCertRepo.rejectWithLock.mockResolvedValueOnce({
      id: 'cert-1',
      productId: 'prod-1',
      status: ApprovalStatus.REJECTED,
      rejectReason: 'Het han chung nhan',
    });
    const rejected = await rejectCertificateUseCase.execute(
      'cert-1',
      { reason: 'Het han chung nhan' },
      'admin-1',
    );
    expect(rejected.status).toBe(ApprovalStatus.REJECTED);
  });
});
