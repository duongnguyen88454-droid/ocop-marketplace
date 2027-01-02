import {
  ForbiddenException,
  Injectable,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { AccountStatus } from '../../../common/enums/index.js';
import { AnalyticsBufferService } from '../../analytics/services/analytics-buffer.service.js';
import type { User } from '../../users/entities/user.entity.js';
import { toAuthUserResponse } from '../../users/mappers/user.mapper.js';
import { UsersQueryRepository } from '../../users/repositories/users-query.repository.js';
import { LoginDto } from '../dto/login.dto.js';
import type { LoginMeta, LoginResult } from '../interfaces/auth.interface.js';
import { AuthTokenRepository } from '../repositories/auth-token.repository.js';
import { TokenService } from '../services/token.service.js';

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly usersQueryRepository: UsersQueryRepository,
    private readonly authTokenRepository: AuthTokenRepository,
    private readonly tokenService: TokenService,
    @Optional()
    private readonly analyticsBuffer?: AnalyticsBufferService,
  ) {}

  async execute(dto: LoginDto, meta: LoginMeta = {}): Promise<LoginResult> {
    const foundUser = await this.usersQueryRepository.findByEmail(dto.email);
    const user = await this.validateCredentialsAndStatus(
      foundUser,
      dto.password,
      dto.email,
      meta,
    );

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.signAccessToken(user),
      this.tokenService.signRefreshToken(user),
    ]);

    const now = Date.now();
    const accessExpiresIn = this.tokenService.getAccessExpiresInSeconds();
    const refreshExpiresIn = this.tokenService.getRefreshExpiresInSeconds();

    await this.authTokenRepository.createAndSave({
      userId: user.id,
      passwordHash: user.passwordHash,
      accessToken,
      refreshTokenHash: this.tokenService.hashToken(refreshToken),
      accessTokenExpiresAt: new Date(now + accessExpiresIn * 1000),
      refreshTokenExpiresAt: new Date(now + refreshExpiresIn * 1000),
      userAgent: meta.userAgent ?? null,
      ipAddress: meta.ipAddress ?? null,
    });

    this.analyticsBuffer?.trackSecurityEvent({
      eventType: 'LOGIN_SUCCESS',
      email: user.email,
      userId: user.id,
      ipAddress: meta.ipAddress ?? null,
      userAgent: meta.userAgent ?? null,
      reason: 'OK',
    });

    return {
      refreshToken,
      tokenResponse: {
        accessToken,
        tokenType: 'Bearer',
        expiresIn: accessExpiresIn,
        user: toAuthUserResponse(user),
      },
    };
  }

  private async validateCredentialsAndStatus(
    user: User | null,
    plainPassword: string,
    attemptEmail: string,
    meta: LoginMeta,
  ): Promise<User> {
    if (!user || !(await bcrypt.compare(plainPassword, user.passwordHash))) {
      this.analyticsBuffer?.trackSecurityEvent({
        eventType: 'LOGIN_FAILED',
        email: attemptEmail,
        userId: user?.id ?? null,
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
        reason: 'INVALID_CREDENTIALS',
      });
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Email hoặc mật khẩu không đúng',
      });
    }

    if (user.accountStatus === AccountStatus.INACTIVE) {
      this.analyticsBuffer?.trackSecurityEvent({
        eventType: 'LOGIN_FAILED',
        email: user.email,
        userId: user.id,
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
        reason: 'ACCOUNT_INACTIVE',
      });
      throw new ForbiddenException({
        code: 'ACCOUNT_INACTIVE',
        message: 'Tài khoản chưa được kích hoạt hoặc đang chờ xét duyệt',
      });
    }

    if (user.accountStatus !== AccountStatus.ACTIVE) {
      this.analyticsBuffer?.trackSecurityEvent({
        eventType: 'LOGIN_FAILED',
        email: user.email,
        userId: user.id,
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
        reason: 'ACCOUNT_SUSPENDED',
      });
      throw new ForbiddenException({
        code: 'ACCOUNT_SUSPENDED',
        message: 'Tài khoản đã bị khóa',
      });
    }

    return user;
  }
}
