import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { CooperativesRepository } from '../../cooperatives/repositories/cooperatives.repository.js';
import { CertificatesRepository } from '../repositories/certificates.repository.js';
import { ApproveCertificateUseCase } from './approve-certificate.use-case.js';
import { GetCertificateDetailUseCase } from './get-certificate-detail.use-case.js';
import { ListCertificatesUseCase } from './list-certificates.use-case.js';
import { RejectCertificateUseCase } from './reject-certificate.use-case.js';
import { SubmitOcopCertificateUseCase } from './submit-ocop-certificate.use-case.js';

/**
 * Unit test cho các Use Case quản lý & duyệt chứng nhận OCOP.
 */
describe('Certificates UseCases', () => {
  let listCertificatesUseCase: ListCertificatesUseCase;
  let getCertificateDetailUseCase: GetCertificateDetailUseCase;
  let submitOcopCertificateUseCase: SubmitOcopCertificateUseCase;
  let approveCertificateUseCase: ApproveCertificateUseCase;
  let rejectCertificateUseCase: RejectCertificateUseCase;

  const mockCertRepo = {
    findAdminCertificates: vi.fn(),
    findDetailById: vi.fn(),
    findProductById: vi.fn(),
    hasPendingCertificate: vi.fn(),
    createPendingCertificate: vi.fn(),
    approveWithLock: vi.fn(),
    rejectWithLock: vi.fn(),
  };

  const mockCoopRepo = {
    findByUserId: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListCertificatesUseCase,
        GetCertificateDetailUseCase,
        SubmitOcopCertificateUseCase,
        ApproveCertificateUseCase,
        RejectCertificateUseCase,
        { provide: CertificatesRepository, useValue: mockCertRepo },
        { provide: CooperativesRepository, useValue: mockCoopRepo },
      ],
    }).compile();

    listCertificatesUseCase = module.get(ListCertificatesUseCase);
    getCertificateDetailUseCase = module.get(GetCertificateDetailUseCase);
    submitOcopCertificateUseCase = module.get(SubmitOcopCertificateUseCase);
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

  it('trả chi tiết chứng nhận OCOP hoặc ném 404 nếu không tồn tại', async () => {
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
        cooperative: { cooperativeName: 'HTX Tan Cuong' },
      },
      reviewer: { fullName: 'System Admin' },
    });

    const detail = await getCertificateDetailUseCase.execute('cert-1');
    expect(detail.starRating).toBe('5');
    expect(detail.reviewedByName).toBe('System Admin');
  });

  describe('SubmitOcopCertificateUseCase', () => {
    const validDto = {
      starRating: '4' as const,
      decisionNumber: '123/QD-UBND',
      issueDate: '2026-01-01',
      expiryDate: '2029-12-31',
      certFileUrl: 'data:image/png;base64,AAA',
    };

    it('chặn HTX chưa được duyệt nộp chứng nhận (403)', async () => {
      mockCoopRepo.findByUserId.mockResolvedValueOnce({
        id: 'coop-1',
        approvalStatus: ApprovalStatus.PENDING,
      });

      await expect(
        submitOcopCertificateUseCase.execute('prod-1', validDto, 'user-1'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('trả 404 khi không thấy sản phẩm và 403 khi sản phẩm thuộc HTX khác', async () => {
      mockCoopRepo.findByUserId.mockResolvedValue({
        id: 'coop-1',
        approvalStatus: ApprovalStatus.APPROVED,
      });

      mockCertRepo.findProductById.mockResolvedValueOnce(null);
      await expect(
        submitOcopCertificateUseCase.execute('prod-1', validDto, 'user-1'),
      ).rejects.toThrow(NotFoundException);

      mockCertRepo.findProductById.mockResolvedValueOnce({
        id: 'prod-1',
        coopId: 'coop-other',
      });
      await expect(
        submitOcopCertificateUseCase.execute('prod-1', validDto, 'user-1'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('chặn ngày hết hạn không hợp lệ (400) và trùng chứng nhận PENDING (409)', async () => {
      mockCoopRepo.findByUserId.mockResolvedValue({
        id: 'coop-1',
        approvalStatus: ApprovalStatus.APPROVED,
      });
      mockCertRepo.findProductById.mockResolvedValue({
        id: 'prod-1',
        coopId: 'coop-1',
      });

      await expect(
        submitOcopCertificateUseCase.execute(
          'prod-1',
          { ...validDto, expiryDate: '2025-01-01' },
          'user-1',
        ),
      ).rejects.toThrow(BadRequestException);

      mockCertRepo.hasPendingCertificate.mockResolvedValueOnce(true);
      await expect(
        submitOcopCertificateUseCase.execute('prod-1', validDto, 'user-1'),
      ).rejects.toThrow(ConflictException);
    });

    it('tạo chứng nhận PENDING mới cho sản phẩm thuộc quyền sở hữu của HTX', async () => {
      mockCoopRepo.findByUserId.mockResolvedValueOnce({
        id: 'coop-1',
        approvalStatus: ApprovalStatus.APPROVED,
      });
      mockCertRepo.findProductById.mockResolvedValueOnce({
        id: 'prod-1',
        coopId: 'coop-1',
      });
      mockCertRepo.hasPendingCertificate.mockResolvedValueOnce(false);
      mockCertRepo.createPendingCertificate.mockResolvedValueOnce({
        id: 'cert-new',
        status: ApprovalStatus.PENDING,
      });

      const res = await submitOcopCertificateUseCase.execute(
        'prod-1',
        validDto,
        'user-1',
      );

      expect(mockCertRepo.createPendingCertificate).toHaveBeenCalledWith({
        productId: 'prod-1',
        starRating: 4,
        decisionNumber: '123/QD-UBND',
        issueDate: '2026-01-01',
        expiryDate: '2029-12-31',
        certFileUrl: 'data:image/png;base64,AAA',
      });
      expect(res).toEqual({
        id: 'cert-new',
        status: ApprovalStatus.PENDING,
      });
    });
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
