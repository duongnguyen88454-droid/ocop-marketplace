import { UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { AccountStatus, Role } from '../../../common/enums/index.js';
import type { AuthTokenRepository } from '../../auth/repositories/auth-token.repository.js';
import type { TokenService } from '../../auth/services/token.service.js';
import { LoginUseCase } from '../../auth/use-cases/login.use-case.js';
import type { User } from '../../users/entities/user.entity.js';
import type { UsersQueryRepository } from '../../users/repositories/users-query.repository.js';
import type { AnalyticsRepository } from '../repositories/analytics.repository.js';
import { AnalyticsBufferService } from './analytics-buffer.service.js';

describe('Chặng 1 Dashboard: Log bảo mật LOGIN_FAILED / LOGIN_SUCCESS vào ocop_analytics', () => {
  it('AnalyticsBufferService.trackSecurityEvent & LoginUseCase ghi nhận đúng LOGIN_FAILED và LOGIN_SUCCESS', async () => {
    const bulkInsertEvents = vi.fn().mockResolvedValue(undefined);
    const buffer = new AnalyticsBufferService({
      bulkInsertEvents,
    } as unknown as AnalyticsRepository);

    const passwordHash = await bcrypt.hash('secret123', 4);
    const activeUser = {
      id: 'user-1',
      email: 'admin@ocop.vn',
      passwordHash,
      fullName: 'Admin OCOP',
      phone: null,
      role: Role.ADMIN,
      accountStatus: AccountStatus.ACTIVE,
    } as User;

    const loginUseCase = new LoginUseCase(
      {
        findByEmail: vi
          .fn()
          .mockResolvedValueOnce(activeUser)
          .mockResolvedValueOnce(activeUser),
      } as unknown as UsersQueryRepository,
      {
        createAndSave: vi.fn().mockResolvedValue(undefined),
      } as unknown as AuthTokenRepository,
      {
        signAccessToken: vi.fn().mockResolvedValue('acc'),
        signRefreshToken: vi.fn().mockResolvedValue('ref'),
        hashToken: vi.fn(() => 'hashed'),
        getAccessExpiresInSeconds: vi.fn(() => 900),
        getRefreshExpiresInSeconds: vi.fn(() => 3600),
      } as unknown as TokenService,
      buffer,
    );

    // 1. Sai mật khẩu -> ghi LOGIN_FAILED với reason INVALID_CREDENTIALS
    await expect(
      loginUseCase.execute(
        { email: 'Admin@ocop.vn', password: 'wrong-password' },
        { ipAddress: '203.113.10.5', userAgent: 'Mozilla/5.0' },
      ),
    ).rejects.toThrow(UnauthorizedException);

    // 2. Đúng mật khẩu -> ghi LOGIN_SUCCESS
    await loginUseCase.execute(
      { email: 'admin@ocop.vn', password: 'secret123' },
      { ipAddress: '203.113.10.5', userAgent: 'Mozilla/5.0 Mobile' },
    );

    await buffer.flush(true);

    expect(bulkInsertEvents).toHaveBeenCalledTimes(1);
    const flushedEvents = bulkInsertEvents.mock.calls[0][0] as Array<
      Record<string, unknown>
    >;
    expect(flushedEvents).toHaveLength(2);
    expect(flushedEvents[0]).toMatchObject({
      eventType: 'LOGIN_FAILED',
      userId: 'user-1',
      utmSource: 'auth',
      utmMedium: 'failed',
      utmCampaign: 'INVALID_CREDENTIALS',
      deviceType: 'DESKTOP',
      metadata: {
        email: 'admin@ocop.vn',
        ipAddress: '203.113.10.5',
        userAgent: 'Mozilla/5.0',
        reason: 'INVALID_CREDENTIALS',
      },
    });
    expect(flushedEvents[1]).toMatchObject({
      eventType: 'LOGIN_SUCCESS',
      userId: 'user-1',
      utmMedium: 'success',
      deviceType: 'MOBILE',
    });
  });
});
