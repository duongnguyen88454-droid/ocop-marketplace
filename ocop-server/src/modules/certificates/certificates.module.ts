import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { CooperativesModule } from '../cooperatives/cooperatives.module.js';
import { Product } from '../products/entities/product.entity.js';
import { UsersModule } from '../users/users.module.js';
import { AdminCertificatesController } from './admin-certificates.controller.js';
import { OcopCertificate } from './entities/ocop-certificate.entity.js';
import { HtxCertificatesController } from './htx-certificates.controller.js';
import { CertificatesRepository } from './repositories/certificates.repository.js';
import { ApproveCertificateUseCase } from './use-cases/approve-certificate.use-case.js';
import { GetCertificateDetailUseCase } from './use-cases/get-certificate-detail.use-case.js';
import { ListCertificatesUseCase } from './use-cases/list-certificates.use-case.js';
import { RejectCertificateUseCase } from './use-cases/reject-certificate.use-case.js';
import { SubmitOcopCertificateUseCase } from './use-cases/submit-ocop-certificate.use-case.js';

/**
 * Module quản lý chứng nhận OCOP (`ocop_certificates`).
 * - Import `AuthModule` & `UsersModule` để chạy `JwtAuthGuard` + `RolesGuard`.
 * - Import `CooperativesModule` để lấy `CooperativesRepository` kiểm tra HTX sở hữu sản phẩm.
 * - Export `CertificatesRepository` để sau này module `Products` gọi tạo chứng nhận đầu tiên khi đăng sản phẩm.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([OcopCertificate, Product]),
    AuthModule,
    UsersModule,
    CooperativesModule,
  ],
  controllers: [AdminCertificatesController, HtxCertificatesController],
  providers: [
    CertificatesRepository,
    ListCertificatesUseCase,
    GetCertificateDetailUseCase,
    SubmitOcopCertificateUseCase,
    ApproveCertificateUseCase,
    RejectCertificateUseCase,
  ],
  exports: [TypeOrmModule, CertificatesRepository],
})
export class CertificatesModule { }

