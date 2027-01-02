import {
  Controller,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  UploadsService,
  type UploadedImageFile,
  type UploadImageResult,
} from './uploads.service.js';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Controller upload ảnh lên Cloudinary dùng chung cho sản phẩm, chứng nhận OCOP, giấy phép HTX và bài viết.
 */
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('image')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
    }),
  )
  uploadImage(
    @UploadedFile() file: UploadedImageFile | undefined,
    @Query('folder') folder?: string,
  ): Promise<UploadImageResult> {
    return this.uploadsService.uploadImage(file, folder);
  }
}
