import { createHash } from 'node:crypto';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { Role } from '../../../common/enums/index.js';
import jwtConfig, { type JwtAuthConfig } from '../../../config/jwt.config.js';
import { TokenService } from './token.service.js';

describe('TokenService', () => {
  let service: TokenService;

  const mockJwtSettings: JwtAuthConfig = {
    accessSecret: 'test-access-secret',
    refreshSecret: 'test-refresh-secret',
    accessExpiresInSeconds: 600,
    refreshExpiresInSeconds: 3600,
    cookieName: 'refreshToken',
    cookiePath: '/api/v1/auth',
    cookieSecure: false,
    cookieSameSite: 'lax',
  };

  const mockJwtService = {
    signAsync: vi.fn(),
    verifyAsync: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TokenService,
        { provide: JwtService, useValue: mockJwtService },
        { provide: jwtConfig.KEY, useValue: mockJwtSettings },
      ],
    }).compile();

    service = module.get<TokenService>(TokenService);
  });

  it('should sign access and refresh tokens with configured secrets and TTL', async () => {
    mockJwtService.signAsync
      .mockResolvedValueOnce('signed-at')
      .mockResolvedValueOnce('signed-rt');

    const user = { id: 'u1', email: 'a@b.com', role: Role.BUYER };
    const at = await service.signAccessToken(user);
    const rt = await service.signRefreshToken(user);

    expect(at).toBe('signed-at');
    expect(rt).toBe('signed-rt');
    expect(mockJwtService.signAsync).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ sub: 'u1', email: 'a@b.com', role: Role.BUYER }),
      { secret: 'test-access-secret', expiresIn: 600 },
    );
    expect(mockJwtService.signAsync).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ sub: 'u1', email: 'a@b.com', role: Role.BUYER }),
      { secret: 'test-refresh-secret', expiresIn: 3600 },
    );
  });

  it('should hash token with SHA-256', () => {
    const raw = 'my-refresh-token';
    const expected = createHash('sha256').update(raw).digest('hex');
    expect(service.hashToken(raw)).toBe(expected);
  });

  it('should throw 401 ACCESS_TOKEN_EXPIRED when access JWT is expired', async () => {
    const expiredError = new Error('jwt expired');
    expiredError.name = 'TokenExpiredError';
    mockJwtService.verifyAsync.mockRejectedValueOnce(expiredError);

    await expect(service.verifyAccessTokenJwt('expired')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw 401 REFRESH_TOKEN_EXPIRED when JWT is expired', async () => {
    const expiredError = new Error('jwt expired');
    expiredError.name = 'TokenExpiredError';
    mockJwtService.verifyAsync.mockRejectedValueOnce(expiredError);

    await expect(service.verifyRefreshTokenJwt('expired')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should return configured cookie options', () => {
    expect(service.getRefreshCookieName()).toBe('refreshToken');
    expect(service.getRefreshCookieOptions()).toEqual({
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/api/v1/auth',
      maxAge: 3600_000,
    });
  });
});
