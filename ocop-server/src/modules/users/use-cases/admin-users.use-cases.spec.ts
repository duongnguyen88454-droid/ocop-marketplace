import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { AccountStatus, Role } from '../../../common/enums/index.js';
import { UsersCommandRepository } from '../repositories/users-command.repository.js';
import { UsersQueryRepository } from '../repositories/users-query.repository.js';
import { ListAdminUsersUseCase } from './list-admin-users.use-case.js';
import { UpdateUserStatusUseCase } from './update-user-status.use-case.js';

/**
 * Unit test cho các Use Case quản lý người dùng (Admin).
 * Mock `UsersRepository` bằng `vi.fn()` để test nhanh logic nghiệp vụ mà không cần chạm DB thật.
 */
describe('Admin Users UseCases', () => {
  let listAdminUsersUseCase: ListAdminUsersUseCase;
  let updateUserStatusUseCase: UpdateUserStatusUseCase;

  const mockUsersRepo = {
    findAdminUsers: vi.fn(),
    findById: vi.fn(),
    updateStatusAndRevokeTokens: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListAdminUsersUseCase,
        UpdateUserStatusUseCase,
        { provide: UsersQueryRepository, useValue: mockUsersRepo },
        { provide: UsersCommandRepository, useValue: mockUsersRepo },
      ],
    }).compile();

    listAdminUsersUseCase = module.get(ListAdminUsersUseCase);
    updateUserStatusUseCase = module.get(UpdateUserStatusUseCase);
  });

  describe('ListAdminUsersUseCase', () => {
    it('trả về danh sách AdminUserSummary đã phân trang', async () => {
      const now = new Date('2026-12-17T00:00:00.000Z');
      mockUsersRepo.findAdminUsers.mockResolvedValueOnce({
        items: [
          {
            id: 'u-1',
            email: 'buyer@test.vn',
            fullName: 'Buyer One',
            phone: '0901234567',
            role: Role.BUYER,
            accountStatus: AccountStatus.ACTIVE,
            createdAt: now,
          },
        ],
        total: 1,
      });

      const res = await listAdminUsersUseCase.execute({
        keyword: 'buyer',
        page: 1,
        limit: 10,
      });

      expect(mockUsersRepo.findAdminUsers).toHaveBeenCalledWith({
        keyword: 'buyer',
        role: undefined,
        status: undefined,
        page: 1,
        limit: 10,
      });
      expect(res).toEqual({
        items: [
          {
            id: 'u-1',
            email: 'buyer@test.vn',
            fullName: 'Buyer One',
            phone: '0901234567',
            role: Role.BUYER,
            accountStatus: AccountStatus.ACTIVE,
            createdAt: now,
          },
        ],
        page: 1,
        total: 1,
      });
    });
  });

  describe('UpdateUserStatusUseCase', () => {
    const adminId = 'admin-1';

    it('chặn Admin tự khóa chính mình (400)', async () => {
      await expect(
        updateUserStatusUseCase.execute(
          adminId,
          { status: AccountStatus.SUSPENDED },
          adminId,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('trả 404 khi không tìm thấy user', async () => {
      mockUsersRepo.findById.mockResolvedValueOnce(null);
      await expect(
        updateUserStatusUseCase.execute(
          'missing-user',
          { status: AccountStatus.SUSPENDED },
          adminId,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('chặn khóa tài khoản ADMIN khác (403)', async () => {
      mockUsersRepo.findById.mockResolvedValueOnce({
        id: 'admin-2',
        role: Role.ADMIN,
        accountStatus: AccountStatus.ACTIVE,
      });

      await expect(
        updateUserStatusUseCase.execute(
          'admin-2',
          { status: AccountStatus.SUSPENDED },
          adminId,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('trả 409 khi trạng thái mới trùng với trạng thái hiện tại', async () => {
      mockUsersRepo.findById.mockResolvedValueOnce({
        id: 'u-1',
        role: Role.BUYER,
        accountStatus: AccountStatus.SUSPENDED,
      });

      await expect(
        updateUserStatusUseCase.execute(
          'u-1',
          { status: AccountStatus.SUSPENDED },
          adminId,
        ),
      ).rejects.toThrow(ConflictException);
    });

    it('trả 409 khi cố bật ACTIVE trực tiếp cho HTX đang INACTIVE', async () => {
      mockUsersRepo.findById.mockResolvedValueOnce({
        id: 'u-htx-1',
        role: Role.HTX,
        accountStatus: AccountStatus.INACTIVE,
      });

      await expect(
        updateUserStatusUseCase.execute(
          'u-htx-1',
          { status: AccountStatus.ACTIVE },
          adminId,
        ),
      ).rejects.toThrow(ConflictException);
    });

    it('khóa user đang ACTIVE thành SUSPENDED và thu hồi token', async () => {
      mockUsersRepo.findById.mockResolvedValueOnce({
        id: 'u-1',
        role: Role.BUYER,
        accountStatus: AccountStatus.ACTIVE,
      });
      mockUsersRepo.updateStatusAndRevokeTokens.mockResolvedValueOnce({
        id: 'u-1',
        accountStatus: AccountStatus.SUSPENDED,
      });

      const res = await updateUserStatusUseCase.execute(
        'u-1',
        { status: AccountStatus.SUSPENDED },
        adminId,
      );

      expect(mockUsersRepo.updateStatusAndRevokeTokens).toHaveBeenCalledWith(
        'u-1',
        AccountStatus.SUSPENDED,
      );
      expect(res).toEqual({
        id: 'u-1',
        accountStatus: AccountStatus.SUSPENDED,
      });
    });
  });
});

