import { BadRequestException } from '@nestjs/common';
import type { OpenDisputeDto } from '../dto/open-dispute.dto.js';
import type { OpenDisputeInput } from '../interfaces/dispute.interface.js';

// Chỉ nhận đường dẫn nội bộ, không dùng địa chỉ do client cung cấp để tải tệp.
const prefix = '/api/v1/disputes/images/';

// Đường dẫn ổn định, quyền đọc được kiểm tra lại ở từng yêu cầu GET.
export function imageUrl(asset: string): string {
  return prefix + asset.slice('ocop/disputes/'.length);
}

// Giới hạn tên tệp và thư mục theo định danh của Buyer.
export function readImageId(raw: string, buyerId: string): string {
  const start = prefix + buyerId + '/';
  const filename = raw.slice(start.length);
  if (
    !raw.startsWith(start) ||
    !/^[a-f0-9]{64}[.](jpg|png|webp|gif)$/.test(filename)
  ) {
    throw new BadRequestException(
      'Đường dẫn ảnh không hợp lệ hoặc không thuộc người mua.',
    );
  }
  return 'ocop/disputes/' + buyerId + '/' + filename;
}

// Chỉ lưu mã ảnh. Cùng một tệp tải lên nhiều lần có cùng định danh nội dung.
export function verifyDisputeImages(
  dto: OpenDisputeDto,
  buyerId: string,
): OpenDisputeInput {
  const evidenceImageIds = dto.evidenceImageUrls.map((url) =>
    readImageId(url, buyerId),
  );
  const chatScreenshotIds = dto.chatScreenshotUrls.map((url) =>
    readImageId(url, buyerId),
  );
  const all = [...evidenceImageIds, ...chatScreenshotIds];
  if (new Set(all).size !== all.length)
    throw new BadRequestException('Không dùng lại cùng một ảnh minh chứng.');
  return {
    reason: dto.reason,
    batchCode: dto.batchCode,
    evidenceImageIds,
    chatScreenshotIds,
  };
}
