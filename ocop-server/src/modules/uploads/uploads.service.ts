import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import cloudinaryConfig from '../../config/cloudinary.config.js';

export type UploadFolder =
  | 'products'
  | 'certificates'
  | 'licenses'
  | 'stories'
  | 'general';

const ALLOWED_FOLDERS = new Set<UploadFolder>([
  'products',
  'certificates',
  'licenses',
  'stories',
  'general',
]);

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export interface UploadedImageFile {
  mimetype: string;
  buffer: Buffer;
  originalname: string;
  size: number;
}

export interface UploadImageResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
  bytes: number;
}

/**
 * Dịch vụ tải ảnh trực tiếp từ buffer lên Cloudinary (tự nén chất lượng và đổi định dạng tối ưu).
 */
@Injectable()
export class UploadsService {
  constructor(
    @Inject(cloudinaryConfig.KEY)
    private readonly config: ConfigType<typeof cloudinaryConfig>,
  ) {
    if (config.cloudName && config.apiKey && config.apiSecret) {
      cloudinary.config({
        cloud_name: config.cloudName,
        api_key: config.apiKey,
        api_secret: config.apiSecret,
        secure: true,
      });
    }
  }

  async uploadImage(
    file: UploadedImageFile | undefined,
    folderInput?: string,
  ): Promise<UploadImageResult> {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file ảnh để tải lên');
    }

    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      throw new BadRequestException(
        'Chỉ hỗ trợ ảnh định dạng PNG, JPG, WEBP hoặc GIF',
      );
    }

    if (
      !this.config.cloudName ||
      !this.config.apiKey ||
      !this.config.apiSecret ||
      this.config.apiSecret === 'DAN_API_SECRET_CUA_BAN_VAO_DAY'
    ) {
      throw new InternalServerErrorException(
        'Chưa cấu hình đầy đủ CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET trong .env',
      );
    }

    const safeFolder: UploadFolder =
      folderInput && ALLOWED_FOLDERS.has(folderInput as UploadFolder)
        ? (folderInput as UploadFolder)
        : 'general';

    return new Promise<UploadImageResult>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `ocop/${safeFolder}`,
          resource_type: 'image',
          transformation: [{ quality: 'auto', fetch_format: 'auto' }],
        },
        (error, result) => {
          if (error || !result) {
            reject(
              new InternalServerErrorException(
                error?.message ?? 'Tải ảnh lên Cloudinary thất bại',
              ),
            );
            return;
          }

          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height,
            bytes: result.bytes,
          });
        },
      );

      stream.end(file.buffer);
    });
  }
}
