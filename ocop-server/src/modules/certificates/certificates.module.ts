import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Product } from '../products/entities/product.entity.js';
import { UsersModule } from '../users/users.module.js';
import { AdminCertificatesController } from './admin-certificates.controller.js';
import { OcopCertificate } from './entities/ocop-certificate.entity.js';
import { CertificatesCommandRepository } from './repositories/certificates-command.repository.js';
import { CertificatesQueryRepository } from './repositories/certificates-query.repository.js';
import { ApproveCertificateUseCase } from './use-cases/approve-certificate.use-case.js';
import { GetCertificateDetailUseCase } from './use-cases/get-certificate-detail.use-case.js';
import { ListCertificatesUseCase } from './use-cases/list-certificates.use-case.js';
import { RejectCertificateUseCase } from './use-cases/reject-certificate.use-case.js';

/**
 * Module quản lý và xét duyệt chứng nhận OCOP (`ocop_certificates`) cho Admin.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([OcopCertificate, Product]),
    AuthModule,
    UsersModule,
  ],
  controllers: [AdminCertificatesController],
  providers: [
    CertificatesQueryRepository,
    CertificatesCommandRepository,
    ListCertificatesUseCase,
    GetCertificateDetailUseCase,
    ApproveCertificateUseCase,
    RejectCertificateUseCase,
  ],
  exports: [
    TypeOrmModule,
    CertificatesQueryRepository,
    CertificatesCommandRepository,
  ],
})
export class CertificatesModule {}

