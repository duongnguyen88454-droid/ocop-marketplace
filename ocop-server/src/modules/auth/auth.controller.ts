import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterBuyerDto } from './dto/register-buyer.dto.js';
import { RegisterHtxDto } from './dto/register-htx.dto.js';
import type {
  AuthUserResponse,
  TokenResponse,
} from './interfaces/auth.interface.js';
import { TokenService } from './services/token.service.js';
import { GetMeUseCase } from './use-cases/get-me.use-case.js';
import { LoginUseCase } from './use-cases/login.use-case.js';
import { LogoutUseCase } from './use-cases/logout.use-case.js';
import { RefreshTokenUseCase } from './use-cases/refresh-token.use-case.js';
import { RegisterBuyerUseCase } from './use-cases/register-buyer.use-case.js';
import { RegisterHtxUseCase } from './use-cases/register-htx.use-case.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerBuyerUseCase: RegisterBuyerUseCase,
    private readonly registerHtxUseCase: RegisterHtxUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly getMeUseCase: GetMeUseCase,
    private readonly tokenService: TokenService,
  ) { }

  @Post('register/buyer')
  @HttpCode(HttpStatus.CREATED)
  registerBuyer(@Body() dto: RegisterBuyerDto): Promise<AuthUserResponse> {
    return this.registerBuyerUseCase.execute(dto);
  }

  @Post('register/htx')
  @HttpCode(HttpStatus.CREATED)
  registerHtx(@Body() dto: RegisterHtxDto): Promise<AuthUserResponse> {
    return this.registerHtxUseCase.execute(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<TokenResponse> {
    const userAgentHeader = req.headers['user-agent'];
    const userAgent =
      typeof userAgentHeader === 'string' ? userAgentHeader : null;

    const { tokenResponse, refreshToken } = await this.loginUseCase.execute(
      dto,
      {
        userAgent,
        ipAddress: req.ip ?? null,
      },
    );

    res.cookie(
      this.tokenService.getRefreshCookieName(),
      refreshToken,
      this.tokenService.getRefreshCookieOptions(),
    );

    return tokenResponse;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<TokenResponse> {
    const cookieName = this.tokenService.getRefreshCookieName();
    const refreshToken = this.extractRefreshCookie(req, cookieName);

    try {
      return await this.refreshTokenUseCase.execute(refreshToken);
    } catch (error: unknown) {
      if (error instanceof UnauthorizedException) {
        res.clearCookie(cookieName, this.tokenService.getClearCookieOptions());
      }
      throw error;
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const cookieName = this.tokenService.getRefreshCookieName();
    const refreshToken = this.extractRefreshCookie(req, cookieName);

    try {
      await this.logoutUseCase.execute(refreshToken);
    } finally {
      res.clearCookie(cookieName, this.tokenService.getClearCookieOptions());
    }
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser() user: User): AuthUserResponse {
    return this.getMeUseCase.execute(user);
  }

  private extractRefreshCookie(
    req: Request,
    cookieName: string,
  ): string | undefined {
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const rawToken = cookies?.[cookieName];
    return typeof rawToken === 'string' ? rawToken : undefined;
  }
}
