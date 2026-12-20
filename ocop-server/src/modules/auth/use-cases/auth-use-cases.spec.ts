import {
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import bcrypt from 'bcryptjs';
import { AccountStatus, Role } from '../../../common/enums/index.js';
import type { User } from '../../users/entities/user.entity.js';
import { UsersCommandRepository } from '../../users/repositories/users-command.repository.js';
import { UsersQueryRepository } from '../../users/repositories/users-query.repository.js';
import { AuthTokenRepository } from '../repositories/auth-token.repository.js';
import { TokenService } from '../services/token.service.js';
import { GetMeUseCase } from './get-me.use-case.js';
import { LoginUseCase } from './login.use-case.js';
import { LogoutUseCase } from './logout.use-case.js';
import { RefreshTokenUseCase } from './refresh-token.use-case.js';
import { RegisterBuyerUseCase } from './register-buyer.use-case.js';
import { RegisterHtxUseCase } from './register-htx.use-case.js';

describe('Auth UseCases', () => {
  let registerBuyerUseCase: RegisterBuyerUseCase;
  let registerHtxUseCase: RegisterHtxUseCase;
  let loginUseCase: LoginUseCase;
  let refreshTokenUseCase: RefreshTokenUseCase;
  let logoutUseCase: LogoutUseCase;
  let getMeUseCase: GetMeUseCase;

  const mockUsersRepo = {
    existsByEmail: vi.fn(),
    existsByTaxCode: vi.fn(),
    createBuyerWithBusiness: vi.fn(),
    createHtxWithCooperative: vi.fn(),
    findByEmail: vi.fn(),
    findById: vi.fn(),
  };

  const mockAuthTokenRepo = {
    createAndSave: vi.fn(),
    findByRefreshTokenHash: vi.fn(),
    updateAccessToken: vi.fn(),
    revoke: vi.fn(),
  };

  const mockTokenService = {
    signAccessToken: vi.fn(),
    signRefreshToken: vi.fn(),
    verifyRefreshTokenJwt: vi.fn(),
    hashToken: vi.fn((t: string) => `hash:${t}`),
    getAccessExpiresInSeconds: vi.fn(() => 600),
    getRefreshExpiresInSeconds: vi.fn(() => 3600),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegisterBuyerUseCase,
        RegisterHtxUseCase,
        LoginUseCase,
        RefreshTokenUseCase,
        LogoutUseCase,
        GetMeUseCase,
        { provide: UsersQueryRepository, useValue: mockUsersRepo },
        { provide: UsersCommandRepository, useValue: mockUsersRepo },
        { provide: AuthTokenRepository, useValue: mockAuthTokenRepo },
        { provide: TokenService, useValue: mockTokenService },
      ],
    }).compile();

    registerBuyerUseCase = module.get(RegisterBuyerUseCase);
    registerHtxUseCase = module.get(RegisterHtxUseCase);
    loginUseCase = module.get(LoginUseCase);
    refreshTokenUseCase = module.get(RefreshTokenUseCase);
    logoutUseCase = module.get(LogoutUseCase);
    getMeUseCase = module.get(GetMeUseCase);
  });

  describe('RegisterBuyerUseCase', () => {
    const buyerDto = {
      email: 'Buyer@Example.com',
      password: 'Password123',
      fullName: 'Nguyen Van A',
      phone: '0901234567',
      businessName: 'Cua hang Dac san A',
      taxCode: '0312345678',
      address: '123 Le Loi, Q1, TP.HCM',
      destLat: 10.7769,
      destLng: 106.7009,
    };

    it('should register buyer and hash password', async () => {
      mockUsersRepo.existsByEmail.mockResolvedValueOnce(false);
      mockUsersRepo.existsByTaxCode.mockResolvedValueOnce(false);
      mockUsersRepo.createBuyerWithBusiness.mockResolvedValueOnce({
        id: 'u-buyer-1',
        email: 'buyer@example.com',
        fullName: 'Nguyen Van A',
        role: Role.BUYER,
        accountStatus: AccountStatus.ACTIVE,
      });

      const res = await registerBuyerUseCase.execute(buyerDto);
      expect(res.role).toBe(Role.BUYER);
      const savedInput = mockUsersRepo.createBuyerWithBusiness.mock
        .calls[0][0] as { passwordHash: string };
      expect(await bcrypt.compare(buyerDto.password, savedInput.passwordHash)).toBe(
        true,
      );
    });

    it('should throw 409 on duplicate email or taxCode', async () => {
      mockUsersRepo.existsByEmail.mockResolvedValueOnce(true);
      await expect(registerBuyerUseCase.execute(buyerDto)).rejects.toThrow(
        ConflictException,
      );

      mockUsersRepo.existsByEmail.mockResolvedValueOnce(false);
      mockUsersRepo.existsByTaxCode.mockResolvedValueOnce(true);
      await expect(registerBuyerUseCase.execute(buyerDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('RegisterHtxUseCase', () => {
    const htxDto = {
      email: 'htx@example.com',
      password: 'Password123',
      fullName: 'Tran Thi B',
      phone: '0912345678',
      cooperativeName: 'HTX Da Lat',
      provinceCode: '68',
      address: '45 Hung Vuong',
      destLat: 11.94,
      destLng: 108.45,
      businessLicenseUrl: 'https://example.com/license.pdf',
    };

    it('should register HTX and reject duplicate email', async () => {
      mockUsersRepo.existsByEmail.mockResolvedValueOnce(false);
      mockUsersRepo.createHtxWithCooperative.mockResolvedValueOnce({
        id: 'u-htx-1',
        email: 'htx@example.com',
        fullName: 'Tran Thi B',
        role: Role.HTX,
        accountStatus: AccountStatus.INACTIVE,
      });

      const res = await registerHtxUseCase.execute(htxDto);
      expect(res.role).toBe(Role.HTX);
      expect(res.accountStatus).toBe(AccountStatus.INACTIVE);

      mockUsersRepo.existsByEmail.mockResolvedValueOnce(true);
      await expect(registerHtxUseCase.execute(htxDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('LoginUseCase', () => {
    const loginDto = { email: 'buyer@example.com', password: 'Password123' };

    it('should issue tokens and persist hashed refresh token', async () => {
      const passwordHash = await bcrypt.hash(loginDto.password, 4);
      mockUsersRepo.findByEmail.mockResolvedValueOnce({
        id: 'u-1',
        email: 'buyer@example.com',
        passwordHash,
        fullName: 'Nguyen Van A',
        role: Role.BUYER,
        accountStatus: AccountStatus.ACTIVE,
      });
      mockTokenService.signAccessToken.mockResolvedValueOnce('at-1');
      mockTokenService.signRefreshToken.mockResolvedValueOnce('rt-1');

      const result = await loginUseCase.execute(loginDto, {
        userAgent: 'Vitest',
        ipAddress: '127.0.0.1',
      });

      expect(result.refreshToken).toBe('rt-1');
      expect(result.tokenResponse.accessToken).toBe('at-1');
      expect(result.tokenResponse.expiresIn).toBe(600);
      expect(mockAuthTokenRepo.createAndSave).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'u-1',
          accessToken: 'at-1',
          refreshTokenHash: 'hash:rt-1',
          userAgent: 'Vitest',
          ipAddress: '127.0.0.1',
        }),
      );
    });

    it('should block wrong password, SUSPENDED user, and INACTIVE account', async () => {
      const passwordHash = await bcrypt.hash(loginDto.password, 4);

      mockUsersRepo.findByEmail.mockResolvedValueOnce(null);
      await expect(loginUseCase.execute(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );

      mockUsersRepo.findByEmail.mockResolvedValueOnce({
        id: 'u-1',
        passwordHash,
        role: Role.BUYER,
        accountStatus: AccountStatus.SUSPENDED,
      });
      await expect(loginUseCase.execute(loginDto)).rejects.toThrow(
        ForbiddenException,
      );

      mockUsersRepo.findByEmail.mockResolvedValueOnce({
        id: 'u-htx',
        passwordHash,
        role: Role.HTX,
        accountStatus: AccountStatus.INACTIVE,
      });
      await expect(loginUseCase.execute(loginDto)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('LogoutUseCase', () => {
    it('should verify and revoke valid refresh token', async () => {
      const tokenRecord = {
        id: 't-1',
        isRevoked: false,
        refreshTokenExpiresAt: new Date(Date.now() + 60_000),
      };
      mockTokenService.verifyRefreshTokenJwt.mockResolvedValueOnce({
        sub: 'u-1',
      });
      mockAuthTokenRepo.findByRefreshTokenHash.mockResolvedValueOnce(
        tokenRecord,
      );

      await logoutUseCase.execute('rt-1');
      expect(mockAuthTokenRepo.revoke).toHaveBeenCalledWith(tokenRecord);
    });

    it('should throw 401 when missing or already revoked', async () => {
      await expect(logoutUseCase.execute(undefined)).rejects.toThrow(
        UnauthorizedException,
      );

      mockTokenService.verifyRefreshTokenJwt.mockResolvedValueOnce({
        sub: 'u-1',
      });
      mockAuthTokenRepo.findByRefreshTokenHash.mockResolvedValueOnce({
        id: 't-1',
        isRevoked: true,
        refreshTokenExpiresAt: new Date(Date.now() + 60_000),
      });
      await expect(logoutUseCase.execute('rt-revoked')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('RefreshTokenUseCase', () => {
    it('should issue a new access token without rotating refresh token', async () => {
      const tokenRecord = {
        id: 't-1',
        userId: 'u-1',
        isRevoked: false,
        refreshTokenExpiresAt: new Date(Date.now() + 60_000),
      };
      const user = {
        id: 'u-1',
        email: 'buyer@example.com',
        fullName: 'Nguyen Van A',
        role: Role.BUYER,
        accountStatus: AccountStatus.ACTIVE,
      };
      mockTokenService.verifyRefreshTokenJwt.mockResolvedValueOnce({
        sub: 'u-1',
      });
      mockAuthTokenRepo.findByRefreshTokenHash.mockResolvedValueOnce(
        tokenRecord,
      );
      mockUsersRepo.findById.mockResolvedValueOnce(user);
      mockTokenService.signAccessToken.mockResolvedValueOnce('new-at-1');

      const result = await refreshTokenUseCase.execute('rt-1');

      expect(result).toEqual({
        accessToken: 'new-at-1',
        tokenType: 'Bearer',
        expiresIn: 600,
        user,
      });
      expect(mockAuthTokenRepo.updateAccessToken).toHaveBeenCalledWith(
        tokenRecord,
        'new-at-1',
        expect.any(Date),
      );
    });

    it('should throw 401 when refresh token is missing or revoked, and 403 when user is SUSPENDED', async () => {
      await expect(refreshTokenUseCase.execute(undefined)).rejects.toThrow(
        UnauthorizedException,
      );

      mockTokenService.verifyRefreshTokenJwt.mockResolvedValueOnce({
        sub: 'u-1',
      });
      mockAuthTokenRepo.findByRefreshTokenHash.mockResolvedValueOnce({
        id: 't-1',
        userId: 'u-1',
        isRevoked: false,
        refreshTokenExpiresAt: new Date(Date.now() + 60_000),
      });
      mockUsersRepo.findById.mockResolvedValueOnce({
        id: 'u-1',
        accountStatus: AccountStatus.SUSPENDED,
      });
      await expect(refreshTokenUseCase.execute('rt-1')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('GetMeUseCase', () => {
    it('should return safe AuthUserResponse without passwordHash', () => {
      const user = {
        id: 'u-1',
        email: 'admin@ocop.vn',
        passwordHash: 'secret-hash',
        fullName: 'System Admin',
        role: Role.ADMIN,
        accountStatus: AccountStatus.ACTIVE,
      } as User;

      expect(getMeUseCase.execute(user)).toEqual({
        id: 'u-1',
        email: 'admin@ocop.vn',
        fullName: 'System Admin',
        role: Role.ADMIN,
        accountStatus: AccountStatus.ACTIVE,
      });
    });
  });
});

