import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AccountStatus } from '../../../common/enums/index.js';
import { toAuthUserResponse } from '../../users/mappers/user.mapper.js';
import { UsersQueryRepository } from '../../users/repositories/users-query.repository.js';
import type { TokenResponse } from '../interfaces/auth.interface.js';
import { AuthTokenRepository } from '../repositories/auth-token.repository.js';
import { TokenService } from '../services/token.service.js';

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    private readonly usersQueryRepository: UsersQueryRepository,
    private readonly authTokenRepository: AuthTokenRepository,
    private readonly tokenService: TokenService,
  ) {}

  async execute(refreshToken?: string): Promise<TokenResponse> {
    if (!refreshToken) {
      throw new UnauthorizedException({
        code: 'REFRESH_TOKEN_INVALID',
        message: 'Thiếu, sai hoặc đã thu hồi: đăng nhập lại',
      });
    }

    await this.tokenService.verifyRefreshTokenJwt(refreshToken);

    const tokenHash = this.tokenService.hashToken(refreshToken);
    const tokenRecord =
      await this.authTokenRepository.findByRefreshTokenHash(tokenHash);

    if (!tokenRecord || tokenRecord.isRevoked) {
      throw new UnauthorizedException({
        code: 'REFRESH_TOKEN_INVALID',
        message: 'Thiếu, sai hoặc đã thu hồi: đăng nhập lại',
      });
    }

    if (tokenRecord.refreshTokenExpiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException({
        code: 'REFRESH_TOKEN_EXPIRED',
        message: 'Phiên đăng nhập hết hạn: đăng nhập lại',
      });
    }

    const user = await this.usersQueryRepository.findById(tokenRecord.userId);
    if (!user) {
      throw new UnauthorizedException({
        code: 'REFRESH_TOKEN_INVALID',
        message: 'Thiếu, sai hoặc đã thu hồi: đăng nhập lại',
      });
    }

    if (user.accountStatus === AccountStatus.INACTIVE) {
      throw new ForbiddenException({
        code: 'ACCOUNT_INACTIVE',
        message: 'Tài khoản chưa được kích hoạt hoặc đang chờ xét duyệt',
      });
    }

    if (user.accountStatus !== AccountStatus.ACTIVE) {
      throw new ForbiddenException({
        code: 'ACCOUNT_SUSPENDED',
        message: 'Tài khoản đã bị khóa',
      });
    }

    const accessToken = await this.tokenService.signAccessToken(user);
    const accessExpiresIn = this.tokenService.getAccessExpiresInSeconds();
    const accessTokenExpiresAt = new Date(Date.now() + accessExpiresIn * 1000);

    await this.authTokenRepository.updateAccessToken(
      tokenRecord,
      accessToken,
      accessTokenExpiresAt,
    );

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: accessExpiresIn,
      user: toAuthUserResponse(user),
    };
  }
}

