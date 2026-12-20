import { NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { AccountStatus, ApprovalStatus } from '../../../common/enums/index.js';
import { CooperativesCommandRepository } from '../repositories/cooperatives-command.repository.js';
import { CooperativesQueryRepository } from '../repositories/cooperatives-query.repository.js';
import { ApproveCooperativeUseCase } from './approve-cooperative.use-case.js';
import { GetCooperativeDetailUseCase } from './get-cooperative-detail.use-case.js';
import { ListCooperativesUseCase } from './list-cooperatives.use-case.js';
import { RejectCooperativeUseCase } from './reject-cooperative.use-case.js';

/**
 * Unit test cho các Use Case duyệt hồ sơ HTX (Admin).
 */
describe('Cooperatives UseCases', () => {
  let listCooperativesUseCase: ListCooperativesUseCase;
  let getCooperativeDetailUseCase: GetCooperativeDetailUseCase;
  let approveCooperativeUseCase: ApproveCooperativeUseCase;
  let rejectCooperativeUseCase: RejectCooperativeUseCase;

  const mockCoopRepo = {
    findApplications: vi.fn(),
    findDetailById: vi.fn(),
    approveWithLock: vi.fn(),
    rejectWithLock: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListCooperativesUseCase,
        GetCooperativeDetailUseCase,
        ApproveCooperativeUseCase,
        RejectCooperativeUseCase,
        { provide: CooperativesQueryRepository, useValue: mockCoopRepo },
        { provide: CooperativesCommandRepository, useValue: mockCoopRepo },
      ],
    }).compile();

    listCooperativesUseCase = module.get(ListCooperativesUseCase);
    getCooperativeDetailUseCase = module.get(GetCooperativeDetailUseCase);
    approveCooperativeUseCase = module.get(ApproveCooperativeUseCase);
    rejectCooperativeUseCase = module.get(RejectCooperativeUseCase);
  });

  it('trả danh sách hồ sơ HTX dạng tóm tắt nhẹ (không kèm Base64)', async () => {
    const now = new Date('2026-12-17T00:00:00.000Z');
    mockCoopRepo.findApplications.mockResolvedValueOnce({
      items: [
        {
          id: 'coop-1',
          cooperativeName: 'HTX Tra Tan Cuong',
          approvalStatus: ApprovalStatus.PENDING,
          createdAt: now,
        },
      ],
      total: 1,
    });

    const res = await listCooperativesUseCase.execute({
      status: ApprovalStatus.PENDING,
      page: 1,
      limit: 10,
    });

    expect(res).toEqual({
      items: [
        {
          coopId: 'coop-1',
          cooperativeName: 'HTX Tra Tan Cuong',
          approvalStatus: ApprovalStatus.PENDING,
          createdAt: now,
        },
      ],
      page: 1,
      total: 1,
    });
  });

  it('trả chi tiết hồ sơ HTX kèm thông tin người đại diện và ảnh giấy phép Base64', async () => {
    const now = new Date('2026-12-17T00:00:00.000Z');
    mockCoopRepo.findDetailById.mockResolvedValueOnce({
      id: 'coop-1',
      userId: 'user-htx-1',
      cooperativeName: 'HTX Tra Tan Cuong',
      provinceCode: 'VN-69',
      address: 'Thai Nguyen',
      businessLicenseUrl: 'data:image/png;base64,AAA',
      approvalStatus: ApprovalStatus.PENDING,
      rejectReason: null,
      createdAt: now,
      user: {
        fullName: 'Tran Thi B',
        email: 'htx@coop.vn',
        phone: '0912345678',
      },
    });

    const detail = await getCooperativeDetailUseCase.execute('coop-1');
    expect(detail.businessLicenseUrl).toBe('data:image/png;base64,AAA');
    expect(detail.fullName).toBe('Tran Thi B');
  });

  it('trả 404 khi không tìm thấy hồ sơ HTX', async () => {
    mockCoopRepo.findDetailById.mockResolvedValueOnce(null);
    await expect(
      getCooperativeDetailUseCase.execute('missing-coop'),
    ).rejects.toThrow(NotFoundException);
  });

  it('gọi approveWithLock và rejectWithLock đúng tham số', async () => {
    mockCoopRepo.approveWithLock.mockResolvedValueOnce({
      coopId: 'coop-1',
      userId: 'user-htx-1',
      cooperativeName: 'HTX Tra Tan Cuong',
      approvalStatus: ApprovalStatus.APPROVED,
      accountStatus: AccountStatus.ACTIVE,
    });

    const approved = await approveCooperativeUseCase.execute('coop-1');
    expect(approved.approvalStatus).toBe(ApprovalStatus.APPROVED);
    expect(approved.accountStatus).toBe(AccountStatus.ACTIVE);

    mockCoopRepo.rejectWithLock.mockResolvedValueOnce({
      coopId: 'coop-1',
      userId: 'user-htx-1',
      cooperativeName: 'HTX Tra Tan Cuong',
      approvalStatus: ApprovalStatus.REJECTED,
      rejectReason: 'Anh giay phep bi mo',
    });

    const rejected = await rejectCooperativeUseCase.execute('coop-1', {
      reason: 'Anh giay phep bi mo',
    });
    expect(rejected.approvalStatus).toBe(ApprovalStatus.REJECTED);
    expect(rejected.rejectReason).toBe('Anh giay phep bi mo');
  });
});
