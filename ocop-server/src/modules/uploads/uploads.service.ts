import { createHash } from 'node:crypto';
import {
  BadRequestException,
  BadGatewayException,
  NotFoundException,
  StreamableFile,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import cloudinaryConfig from '../../config/cloudinary.config.js';

// 1. KHAI BÁO DANH SÁCH THƯ MỤC & ĐỊNH DẠNG ẢNH ĐƯỢC PHÉP (WHITELIST BẢO MẬT)
// Chỉ cho phép upload vào đúng 6 thư mục định sẵn để tránh client truyền đường dẫn lạ (path traversal).
export type UploadFolder =
  | 'products'
  | 'certificates'
  | 'licenses'
  | 'stories'
  | 'collections'
  | 'general';

const ALLOWED_FOLDERS = new Set<UploadFolder>([
  'products',
  'certificates',
  'licenses',
  'stories',
  'collections',
  'general',
]);

// Chỉ chấp nhận 4 định dạng ảnh phổ biến; chặn file thực thi, HTML, SVG chứa mã độc...
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

// 2. INTERFACE ĐẦU VÀO (FILE TỪ MULTER) VÀ ĐẦU RA TRẢ VỀ CHO FRONTEND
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
  // 3. KHỞI TẠO CẤU HÌNH CLOUDINARY SDK KHI MODULE ĐƯỢC NẠP
  // Đọc cloud_name / api_key / api_secret từ biến môi trường (.env) và ép trả URL HTTPS (secure: true).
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

  // POST /api/v1/disputes/images: không dùng thư mục công khai hoặc biến đổi ảnh gốc.
  async uploadDisputeImage(
    file: UploadedImageFile | undefined,
    buyerId: string,
  ): Promise<string> {
    if (!file || !ALLOWED_MIME_TYPES.has(file.mimetype) || !file.buffer.length)
      throw new BadRequestException('Chọn ảnh JPEG, PNG, WebP hoặc GIF.');
    if (!this.config.cloudName || !this.config.apiKey || !this.config.apiSecret)
      throw new InternalServerErrorException('Chưa cấu hình kho ảnh.');
    const digest = createHash('sha256').update(file.buffer).digest('hex');
    const publicId = 'ocop/disputes/' + buyerId + '/' + digest;
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'image',
          type: 'authenticated',
          public_id: publicId,
          overwrite: false,
          allowed_formats: ['jpg', 'png', 'webp', 'gif'],
        },
        (error, result) => {
          if (
            error ||
            !result ||
            result.public_id !== publicId ||
            !['jpg', 'png', 'webp', 'gif'].includes(result.format)
          ) {
            reject(
              new BadRequestException(
                'Không thể lưu ảnh bằng chứng. Vui lòng kiểm tra tệp và thử lại.',
              ),
            );
            return;
          }
          resolve(publicId + '.' + result.format);
        },
      );
      stream.end(file.buffer);
    });
  }

  // Đối chiếu mã ảnh với kho riêng theo lô, chặn 400 nếu người gửi tự dựng đường dẫn.
  async checkDisputeImages(assets: string[]): Promise<void> {
    const ids = assets.map((asset) => asset.slice(0, asset.lastIndexOf('.')));
    const { resources } = await cloudinary.api
      .resources_by_ids(ids, { resource_type: 'image', type: 'authenticated' })
      .catch(() => {
        throw new BadGatewayException('Không thể kiểm tra kho bằng chứng');
      });
    const found = new Set(resources.map((r) => r.public_id + '.' + r.format));
    if (assets.some((asset) => !found.has(asset)))
      throw new BadRequestException('Ảnh chưa được tải lên kho bằng chứng.');
  }

  // Đọc ảnh bằng thông tin xác thực của server. Không trả liên kết Cloudinary cho client.
  async readDisputeImage(asset: string): Promise<StreamableFile> {
    const url = cloudinary.url(asset, {
      resource_type: 'image',
      type: 'authenticated',
      secure: true,
      sign_url: true,
    });
    const response = await fetch(url, {
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    }).catch(() => {
      throw new BadGatewayException('Không thể kết nối kho bằng chứng');
    });
    if (response.status === 404)
      throw new NotFoundException('Không tìm thấy ảnh');
    const type = response.headers.get('content-type') ?? '';
    if (!response.ok || !ALLOWED_MIME_TYPES.has(type))
      throw new BadGatewayException('Không đọc được ảnh');
    return new StreamableFile(Buffer.from(await response.arrayBuffer()), {
      type,
    });
  }

  // 4. HÀM CHÍNH: KIỂM TRA HỢP LỆ & STREAM ẢNH LÊN CLOUDINARY
  async uploadImage(
    file: UploadedImageFile | undefined,
    folderInput?: string,
  ): Promise<UploadImageResult> {
    // 4a. Kiểm tra file đầu vào và định dạng MIME hợp lệ (trả 400 nếu sai)
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file ảnh để tải lên');
    }

    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      throw new BadRequestException(
        'Chỉ hỗ trợ ảnh định dạng PNG, JPG, WEBP hoặc GIF',
      );
    }

    // 4b. Kiểm tra đã cấu hình đủ key Cloudinary trên server chưa (trả 500 nếu thiếu .env)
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

    // 4c. Kiểm tra tên thư mục đích theo nguyên tắc Fail-Fast:
    // - Không truyền folder -> mặc định 'general'
    // - Truyền sai tên thư mục (gõ nhầm, ký tự lạ) -> báo lỗi 400 ngay để FE/Dev phát hiện và sửa, không âm thầm giấu lỗi
    let safeFolder: UploadFolder = 'general';
    if (folderInput !== undefined && folderInput.trim() !== '') {
      const normalizedFolder = folderInput.trim() as UploadFolder;
      if (!ALLOWED_FOLDERS.has(normalizedFolder)) {
        throw new BadRequestException(
          `Thư mục upload "${folderInput}" không hợp lệ. Chỉ chấp nhận: ${Array.from(ALLOWED_FOLDERS).join(', ')}`,
        );
      }
      safeFolder = normalizedFolder;
    }

    // 4d. Cấu hình tối ưu ảnh theo từng loại:
    // - Ảnh bài viết ('stories'): giới hạn chiều rộng tối đa 1600px
    // - Ảnh bộ sưu tập ('collections'): giới hạn chiều rộng tối đa 1920px cho Hero Banner sắc nét
    // - Tất cả ảnh: tự nén dung lượng (quality: 'auto') và tự chuyển sang WebP/AVIF (fetch_format: 'auto')
    const transformation =
      safeFolder === 'stories'
        ? [
            {
              width: 1600,
              crop: 'limit',
              quality: 'auto',
              fetch_format: 'auto',
            },
          ]
        : safeFolder === 'collections'
          ? [
              {
                width: 1920,
                crop: 'limit',
                quality: 'auto',
                fetch_format: 'auto',
              },
            ]
          : [{ quality: 'auto', fetch_format: 'auto' }];

    // 4e. Đẩy buffer ảnh trực tiếp lên Cloudinary qua upload_stream (không cần ghi file tạm ra ổ cứng server)
    // Bọc callback của Cloudinary SDK vào Promise để dùng được với async/await.
    return new Promise<UploadImageResult>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `ocop/${safeFolder}`,
          resource_type: 'image',
          transformation,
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

          // Trả về URL HTTPS (secure_url) + metadata ảnh để FE lưu vào DB hoặc chèn vào bài viết
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height,
            bytes: result.bytes,
          });
        },
      );

      // Ghi toàn bộ dữ liệu nhị phân của ảnh vào stream và kết thúc luồng tải lên
      stream.end(file.buffer);
    });
  }
}
