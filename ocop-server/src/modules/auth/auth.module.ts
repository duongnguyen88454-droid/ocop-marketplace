import { MailModule } from '../../common/mail/mail.module.js';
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

import { PasswordResetController } from './password-reset.controller.js';
import { PasswordResetRateGuard } from './guards/password-reset-rate.guard.js';
import { ForgotPasswordUseCase } from './use-cases/forgot-password.use-case.js';
import { VerifyResetOtpUseCase } from './use-cases/verify-reset-otp.use-case.js';
import { ResetPasswordUseCase } from './use-cases/reset-password.use-case.js';
import { PasswordResetCommandRepository } from './repositories/password-reset-command.repository.js';
import { PasswordResetService } from './services/password-reset.service.js';
import { PasswordResetMailService } from './services/password-reset-mail.service.js';

/** Đăng ký các API xác thực và khôi phục mật khẩu tại /api/v1/auth. */
@Module({
  imports: [
    MailModule,
    JwtModule.register({}),
    TypeOrmModule.forFeature([AuthToken]),
    forwardRef(() => AnalyticsModule),
    // Khớp forwardRef với UsersModule để tránh vòng phụ thuộc khi inject JwtAuthGuard ở AdminUsersController
    forwardRef(() => UsersModule),
  ],
  controllers: [AuthController, PasswordResetController],
  providers: [
    PasswordResetRateGuard,
    ForgotPasswordUseCase,
    VerifyResetOtpUseCase,
    ResetPasswordUseCase,
    PasswordResetCommandRepository,
    PasswordResetService,
    PasswordResetMailService,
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
export class AuthModule {}
