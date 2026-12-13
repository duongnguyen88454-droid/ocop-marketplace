import { createHash, randomUUID } from 'node:crypto';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { CookieOptions } from 'express';
import jwtConfig, { type JwtAuthConfig } from '../../../config/jwt.config.js';
import type { User } from '../../users/entities/user.entity.js';
import type { JwtPayload } from '../interfaces/auth.interface.js';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtSettings: JwtAuthConfig,
  ) { }

  signAccessToken(user: Pick<User, 'id' | 'email' | 'role'>): Promise<string> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      jti: randomUUID(),
    };
    return this.jwtService.signAsync(payload, {
      secret: this.jwtSettings.accessSecret,
      expiresIn: this.jwtSettings.accessExpiresInSeconds,
    });
  }

  signRefreshToken(user: Pick<User, 'id' | 'email' | 'role'>): Promise<string> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      jti: randomUUID(),
    };
    return this.jwtService.signAsync(payload, {
      secret: this.jwtSettings.refreshSecret,
      expiresIn: this.jwtSettings.refreshExpiresInSeconds,
    });
  }

  async verifyAccessTokenJwt(accessToken: string): Promise<JwtPayload> {
    try {
      return await this.jwtService.verifyAsync<JwtPayload>(accessToken, {
        secret: this.jwtSettings.accessSecret,
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'TokenExpiredError') {
        throw new UnauthorizedException({
          code: 'ACCESS_TOKEN_EXPIRED',
          message: 'Access token hết hạn cấp lại access token mới',
        });
      }
      throw new UnauthorizedException({
        code: 'ACCESS_TOKEN_INVALID',
        message: 'Thiếu hoặc sai token vui lòng đăng nhập lại',
      });
    }
  }

  async verifyRefreshTokenJwt(refreshToken: string): Promise<JwtPayload> {
    try {
      return await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.jwtSettings.refreshSecret,
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'TokenExpiredError') {
        throw new UnauthorizedException({
          code: 'REFRESH_TOKEN_EXPIRED',
          message: 'Phiên đăng nhập đã hết hạn vui lòng đăng nhập lại',
        });
      }
      throw new UnauthorizedException({
        code: 'REFRESH_TOKEN_INVALID',
        message: 'Thiếu, sai hoặc đã bị thu hồi vui lòng đăng nhập lại',
      });
    }
  }

  hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  getAccessExpiresInSeconds(): number {
    return this.jwtSettings.accessExpiresInSeconds;
  }

  getRefreshExpiresInSeconds(): number {
    return this.jwtSettings.refreshExpiresInSeconds;
  }

  getRefreshCookieName(): string {
    return this.jwtSettings.cookieName;
  }

  getRefreshCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.jwtSettings.cookieSecure,
      sameSite: this.jwtSettings.cookieSameSite,
      path: this.jwtSettings.cookiePath,
      maxAge: this.jwtSettings.refreshExpiresInSeconds * 1000,
    };
  }

  getClearCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.jwtSettings.cookieSecure,
      sameSite: this.jwtSettings.cookieSameSite,
      path: this.jwtSettings.cookiePath,
    };
  }
}
