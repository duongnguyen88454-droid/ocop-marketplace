import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '../../common/enums/index.js';
import { ApprovedHtxGuard } from '../../common/guards/approved-htx.guard.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { SubmitOcopCertificateDto } from './dto/submit-ocop-certificate.dto.js';
import type { SubmitCertificateResponse } from './interfaces/certificate.interface.js';
import { SubmitOcopCertificateUseCase } from './use-cases/submit-ocop-certificate.use-case.js';

/**
 * Controller dành cho `HTX` nộp lại hoặc gia hạn chứng nhận OCOP của sản phẩm
 * (`/api/v1/htx/products/:productId/certificates`).
 * Tách riêng controller so với `AdminCertificatesController` để phân biệt rõ vai trò `@Roles(Role.HTX)`.
 */
@Controller('htx/products')
@UseGuards(JwtAuthGuard, RolesGuard, ApprovedHtxGuard)
@Roles(Role.HTX)
export class HtxCertificatesController {
  constructor(
    private readonly submitOcopCertificateUseCase: SubmitOcopCertificateUseCase,
  ) {}

  // POST /api/v1/htx/products/:productId/certificates (trả 201 Created)
  @Post(':productId/certificates')
  @HttpCode(HttpStatus.CREATED)
  submitCertificate(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: SubmitOcopCertificateDto,
    @CurrentUser() user: User,
  ): Promise<SubmitCertificateResponse> {
    return this.submitOcopCertificateUseCase.execute(productId, dto, user.id);
  }
}
