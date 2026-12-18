import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { UsersModule } from '../users/users.module.js';
import { AdminCooperativesController } from './admin-cooperatives.controller.js';
import { CooperativesRepository } from './repositories/cooperatives.repository.js';
import { ApproveCooperativeUseCase } from './use-cases/approve-cooperative.use-case.js';
import { GetCooperativeDetailUseCase } from './use-cases/get-cooperative-detail.use-case.js';
import { ListCooperativesUseCase } from './use-cases/list-cooperatives.use-case.js';
import { RejectCooperativeUseCase } from './use-cases/reject-cooperative.use-case.js';

/**
 * Module quản lý hồ sơ Hợp tác xã (HTX).
 * Import UsersModule (để lấy Entity Cooperative/User đã đăng ký với TypeORM)
 * và AuthModule (để dùng JwtAuthGuard / RolesGuard).
 * Export CooperativesRepository để các module sau (Certificates, Products) dùng tìm HTX theo userId.
 */
@Module({
  imports: [UsersModule, AuthModule],
  controllers: [AdminCooperativesController],
  providers: [
    CooperativesRepository,
    ListCooperativesUseCase,
    GetCooperativeDetailUseCase,
    ApproveCooperativeUseCase,
    RejectCooperativeUseCase,
  ],
  exports: [CooperativesRepository],
})
export class CooperativesModule {}
