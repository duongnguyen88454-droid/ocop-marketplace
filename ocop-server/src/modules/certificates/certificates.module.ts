import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OcopCertificate } from './entities/ocop-certificate.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([OcopCertificate])],
  exports: [TypeOrmModule],
})
export class CertificatesModule {}

