import { DisputesQueryRepository } from '../repositories/disputes-query.repository.js';
import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Header,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { Role } from '../../../common/enums/index.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../common/guards/roles.guard.js';
import {
  UploadsService,
  type UploadedImageFile,
} from '../../uploads/uploads.service.js';
import type { User } from '../../users/entities/user.entity.js';
import { imageUrl, readImageId } from '../utils/dispute-images.js';

// Giới hạn dung lượng 5 MiB trước khi đưa ảnh vào bộ nhớ.
const IMAGE_LIMIT = 5 * 1024 * 1024;

/** POST /api/v1/disputes/images và GET /api/v1/disputes/images/:buyerId/:file — JwtAuthGuard -> RolesGuard. Buyer tải ảnh, bên liên quan đọc ảnh. */
@Controller('disputes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DisputeImagesController {
  constructor(
    private readonly uploads: UploadsService,
    private readonly disputes: DisputesQueryRepository,
  ) {}

  // GET /api/v1/disputes/images/:buyerId/:file (403 nếu không có quyền xem ảnh)
  @Get('images/:buyerId/:file')
  @Roles(Role.BUYER, Role.HTX, Role.ADMIN)
  @Header('Cache-Control', 'private, no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async read(
    @CurrentUser() user: User,
    @Param('buyerId', ParseUUIDPipe) buyerId: string,
    @Param('file') file: string,
  ) {
    const asset = readImageId(
      '/api/v1/disputes/images/' + buyerId + '/' + file,
      buyerId,
    );
    await this.disputes.assertImageAccess(user, buyerId, asset);
    return this.uploads.readDisputeImage(asset);
  }

  @Roles(Role.BUYER)
  // POST /api/v1/disputes/images (201, mỗi lần một ảnh riêng tư)
  @Post('images')
  @Header('Cache-Control', 'private, no-store')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: IMAGE_LIMIT, files: 1 } }),
  )
  async upload(
    @CurrentUser() user: User,
    @UploadedFile() file: UploadedImageFile | undefined,
  ) {
    const asset = await this.uploads.uploadDisputeImage(file, user.id);
    return { url: imageUrl(asset) };
  }
}
