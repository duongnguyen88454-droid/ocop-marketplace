import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import {
  type PaginatedResult,
  RejectReasonDto,
} from '../../common/dto/index.js';
import { Role } from '../../common/enums/index.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { ListCertificatesQueryDto } from './dto/list-certificates.query.dto.js';
import type {
  ApproveCertificateResponse,
  OcopCertificateDetail,
  OcopCertificateSummary,
  RejectCertificateResponse,
} from './interfaces/certificate.interface.js';
import { ApproveCertificateUseCase } from './use-cases/approve-certificate.use-case.js';
import { GetCertificateDetailUseCase } from './use-cases/get-certificate-detail.use-case.js';
import { ListCertificatesUseCase } from './use-cases/list-certificates.use-case.js';
import { RejectCertificateUseCase } from './use-cases/reject-certificate.use-case.js';

/**
 * Controller quản trị & duyệt chứng nhận OCOP dành riêng cho `ADMIN` (`/api/v1/admin/certificates`).
 * Toàn bộ 4 route đều được bảo vệ bởi `JwtAuthGuard` + `RolesGuard` + `@Roles(Role.ADMIN)`.
 */
@Controller('admin/certificates')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminCertificatesController {
  constructor(
    private readonly listCertificatesUseCase: ListCertificatesUseCase,
    private readonly getCertificateDetailUseCase: GetCertificateDetailUseCase,
    private readonly approveCertificateUseCase: ApproveCertificateUseCase,
    private readonly rejectCertificateUseCase: RejectCertificateUseCase,
  ) {}

  // GET /api/v1/admin/certificates?status=PENDING&page=1&limit=10
  @Get()
  listCertificates(
    @Query() query: ListCertificatesQueryDto,
  ): Promise<PaginatedResult<OcopCertificateSummary>> {
    return this.listCertificatesUseCase.execute(query);
  }

  // GET /api/v1/admin/certificates/:certificateId
  @Get(':certificateId')
  getCertificateDetail(
    @Param('certificateId', ParseUUIDPipe) certificateId: string,
  ): Promise<OcopCertificateDetail> {
    return this.getCertificateDetailUseCase.execute(certificateId);
  }

  // POST /api/v1/admin/certificates/:certificateId/approve  (trả 200 OK theo OpenAPI)
  @Post(':certificateId/approve')
  @HttpCode(HttpStatus.OK)
  approveCertificate(
    @Param('certificateId', ParseUUIDPipe) certificateId: string,
    @CurrentUser() admin: User,
  ): Promise<ApproveCertificateResponse> {
    return this.approveCertificateUseCase.execute(certificateId, admin.id);
  }

  // POST /api/v1/admin/certificates/:certificateId/reject  (Body: { "reason": "..." })
  @Post(':certificateId/reject')
  @HttpCode(HttpStatus.OK)
  rejectCertificate(
    @Param('certificateId', ParseUUIDPipe) certificateId: string,
    @Body() dto: RejectReasonDto,
    @CurrentUser() admin: User,
  ): Promise<RejectCertificateResponse> {
    return this.rejectCertificateUseCase.execute(certificateId, dto, admin.id);
  }
}
