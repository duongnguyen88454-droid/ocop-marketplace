import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthTokenRepository } from '../repositories/auth-token.repository.js';
import { TokenService } from '../services/token.service.js';

@Injectable()
export class LogoutUseCase {
  constructor(
    private readonly authTokenRepository: AuthTokenRepository,
    private readonly tokenService: TokenService,
  ) {}

  async execute(refreshToken?: string): Promise<void> {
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

    await this.authTokenRepository.revoke(tokenRecord);
  }
}

