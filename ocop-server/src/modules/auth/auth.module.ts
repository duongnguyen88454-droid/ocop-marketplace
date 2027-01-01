import { forwardRef, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { AnalyticsModule } from '../analytics/analytics.module.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthToken } from './entities/auth-token.entity.js';
import { AuthTokenRepository } from './repositories/auth-token.repository.js';
import { TokenService } from './services/token.service.js';
import { GetMeUseCase } from './use-cases/get-me.use-case.js';
import { LoginUseCase } from './use-cases/login.use-case.js';
import { LogoutUseCase } from './use-cases/logout.use-case.js';
import { RefreshTokenUseCase } from './use-cases/refresh-token.use-case.js';
import { RegisterBuyerUseCase } from './use-cases/register-buyer.use-case.js';
import { RegisterHtxUseCase } from './use-cases/register-htx.use-case.js';

@Module({
  imports: [
    JwtModule.register({}),
    TypeOrmModule.forFeature([AuthToken]),
    forwardRef(() => AnalyticsModule),
    // Khớp forwardRef với UsersModule để tránh vòng phụ thuộc khi inject JwtAuthGuard ở AdminUsersController
    forwardRef(() => UsersModule),
  ],
  controllers: [AuthController],
  providers: [
    AuthTokenRepository,
    TokenService,
    JwtAuthGuard,
    RolesGuard,
    RegisterBuyerUseCase,
    RegisterHtxUseCase,
    LoginUseCase,
    RefreshTokenUseCase,
    LogoutUseCase,
    GetMeUseCase,
  ],
  exports: [
    TypeOrmModule,
    AuthTokenRepository,
    TokenService,
    JwtAuthGuard,
    RolesGuard,
    JwtModule,
  ],
})
export class AuthModule { }
