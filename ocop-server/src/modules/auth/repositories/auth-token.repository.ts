import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthToken } from '../entities/auth-token.entity.js';

export interface CreateAuthTokenInput {
  userId: string;
  accessToken: string;
  refreshTokenHash: string;
  accessTokenExpiresAt: Date;
  refreshTokenExpiresAt: Date;
  userAgent: string | null;
  ipAddress: string | null;
}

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
    return this.repo.save(entity);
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
  ): Promise<AuthToken> {
    tokenRecord.accessToken = accessToken;
    tokenRecord.accessTokenExpiresAt = accessTokenExpiresAt;
    return this.repo.save(tokenRecord);
  }

  async revoke(tokenRecord: AuthToken): Promise<void> {
    tokenRecord.isRevoked = true;
    await this.repo.save(tokenRecord);
  }

  async revokeAllByUserId(userId: string): Promise<void> {
    await this.repo.update({ userId, isRevoked: false }, { isRevoked: true });
  }
}

