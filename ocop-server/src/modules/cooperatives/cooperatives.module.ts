import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApprovedHtxGuard } from '../../common/guards/approved-htx.guard.js';
import { AuthModule } from '../auth/auth.module.js';
import { OcopCertificate } from '../certificates/entities/ocop-certificate.entity.js';
import { SubOrderItem } from '../orders/entities/sub-order-item.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { UsersModule } from '../users/users.module.js';
import { AdminCooperativesController } from './admin-cooperatives.controller.js';
import { HtxCooperativesController } from './htx-cooperatives.controller.js';
import { PublicCooperativesController } from './public-cooperatives.controller.js';
import { CooperativesCommandRepository } from './repositories/cooperatives-command.repository.js';
import { CooperativesQueryRepository } from './repositories/cooperatives-query.repository.js';
import { ApproveCooperativeUseCase } from './use-cases/approve-cooperative.use-case.js';
import { GetCooperativeDetailUseCase } from './use-cases/get-cooperative-detail.use-case.js';
import { GetMyCooperativeApplicationUseCase } from './use-cases/get-my-cooperative-application.use-case.js';
import { GetPublicCooperativeProfileUseCase } from './use-cases/get-public-cooperative-profile.use-case.js';
import { ListCooperativesUseCase } from './use-cases/list-cooperatives.use-case.js';
import { RejectCooperativeUseCase } from './use-cases/reject-cooperative.use-case.js';
import { ResubmitCooperativeUseCase } from './use-cases/resubmit-cooperative.use-case.js';

/**
 * Module quản lý hồ sơ Hợp tác xã (HTX).
 * Import UsersModule (để lấy Entity Cooperative/User đã đăng ký với TypeORM)
 * và AuthModule (để dùng JwtAuthGuard / RolesGuard).
 * Export CooperativesRepository & ApprovedHtxGuard để các module sau (Certificates, Products, Orders) dùng.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Product, OcopCertificate, SubOrderItem]),
    UsersModule,
    AuthModule,
  ],
  controllers: [
    AdminCooperativesController,
    HtxCooperativesController,
    PublicCooperativesController,
  ],
  providers: [
    CooperativesQueryRepository,
    CooperativesCommandRepository,
    ApprovedHtxGuard,
    ListCooperativesUseCase,
    GetCooperativeDetailUseCase,
    ApproveCooperativeUseCase,
    RejectCooperativeUseCase,
    GetMyCooperativeApplicationUseCase,
    ResubmitCooperativeUseCase,
    GetPublicCooperativeProfileUseCase,
  ],
  exports: [
    CooperativesQueryRepository,
    CooperativesCommandRepository,
    ApprovedHtxGuard,
  ],
})
export class CooperativesModule {}
