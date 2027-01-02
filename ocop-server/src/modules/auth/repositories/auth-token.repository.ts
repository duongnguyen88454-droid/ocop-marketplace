import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthToken } from '../entities/auth-token.entity.js';

import { User } from '../../users/entities/user.entity.js';
import type { CreateAuthTokenInput } from '../interfaces/auth-token-repository.interface.js';

/** Quản lý phiên /api/v1/auth/login, /api/v1/auth/refresh và /api/v1/auth/logout. */
@Injectable()
export class AuthTokenRepository {
  constructor(
    @InjectRepository(AuthToken)
    private readonly repo: Repository<AuthToken>,
  ) {}

  createAndSave(input: CreateAuthTokenInput): Promise<AuthToken> {
    const entity = this.repo.create({
      userId: input.userId,
      accessToken: input.accessToken,
      refreshToken: input.refreshTokenHash,
      accessTokenExpiresAt: input.accessTokenExpiresAt,
      refreshTokenExpiresAt: input.refreshTokenExpiresAt,
      isRevoked: false,
      userAgent: input.userAgent,
      ipAddress: input.ipAddress,
    });
    // Khóa đọc để không tạo phiên từ mật khẩu cũ trong lúc đặt lại mật khẩu.
    return this.repo.manager.transaction(async (manager) => {
      const user = await manager.findOne(User, {
        select: { id: true },
        where: { id: input.userId, passwordHash: input.passwordHash },
        lock: { mode: 'pessimistic_read' },
      });
      if (!user)
        throw new UnauthorizedException({
          code: 'INVALID_CREDENTIALS',
          message: 'Email hoặc mật khẩu không đúng',
        });
      return manager.save(entity);
    });
  }

  findByRefreshTokenHash(refreshTokenHash: string): Promise<AuthToken | null> {
    return this.repo.findOne({
      where: { refreshToken: refreshTokenHash },
    });
  }

  async updateAccessToken(
    tokenRecord: AuthToken,
    accessToken: string,
    accessTokenExpiresAt: Date,
  ): Promise<void> {
    // Không ghi đè trạng thái thu hồi nếu đổi mật khẩu trong lúc refresh.
    const result = await this.repo.update(
      { id: tokenRecord.id, isRevoked: false },
      { accessToken, accessTokenExpiresAt },
    );
    if (!result.affected)
      throw new UnauthorizedException({
        code: 'REFRESH_TOKEN_INVALID',
        message: 'Phiên đã bị thu hồi, vui lòng đăng nhập lại',
      });
  }

  async revoke(tokenRecord: AuthToken): Promise<void> {
    tokenRecord.isRevoked = true;
    await this.repo.save(tokenRecord);
  }

  async revokeAllByUserId(userId: string): Promise<void> {
    await this.repo.update({ userId, isRevoked: false }, { isRevoked: true });
  }
}
