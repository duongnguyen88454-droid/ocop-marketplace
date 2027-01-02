import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { EmailCampaignCollectionSummary } from '../interfaces/email-campaign.interface.js';

/**
 * Kiểm tra Bộ sưu tập mùa vụ có hợp lệ để gắn vào bản nháp chiến dịch email hay không.
 * Quy tắc: Bộ sưu tập phải tồn tại (`404`) và chưa kết thúc mùa (`ENDED` -> `400`).
 */
export function assertCollectionAttachableForDraft(
  collection: EmailCampaignCollectionSummary | null,
): asserts collection is EmailCampaignCollectionSummary {
  if (!collection) {
    throw new NotFoundException({
      code: 'COLLECTION_NOT_FOUND',
      message: 'Không tìm thấy Bộ sưu tập mùa vụ đã chọn.',
    });
  }
  if (collection.computedStatus === 'ENDED') {
    throw new BadRequestException({
      code: 'COLLECTION_ALREADY_ENDED',
      message:
        'Không thể gắn chiến dịch email với Bộ sưu tập mùa vụ đã kết thúc.',
    });
  }
}

/**
 * Kiểm tra Bộ sưu tập mùa vụ có đủ điều kiện để GỬI NGAY tới Buyer hay không.
 * Trả về chuỗi lỗi nếu vi phạm, hoặc `null` nếu hợp lệ (dùng chung cho API Launch và Pre-flight Guard của Scheduler).
 */
export function getCollectionSendNowViolation(
  collection: EmailCampaignCollectionSummary | null,
): string | null {
  if (!collection) {
    return 'Bộ sưu tập mùa vụ gắn kèm không còn tồn tại trên hệ thống.';
  }
  if (collection.computedStatus !== 'LIVE') {
    return `Bộ sưu tập "${collection.title}" hiện đang ở trạng thái ${collection.computedStatus} (chưa mở bán LIVE), nên không thể gửi email quảng bá ngay.`;
  }
  if (collection.approvedCount < 1) {
    return `Bộ sưu tập "${collection.title}" chưa có sản phẩm OCOP nào được duyệt, vui lòng duyệt ít nhất 1 sản phẩm trước khi gửi email.`;
  }
  return null;
}

/**
 * Kiểm tra thời điểm hẹn giờ (`scheduledAt`) có hợp lệ theo vòng đời Bộ sưu tập mùa vụ hay không.
 * Quy tắc:
 * - `scheduledAt` phải lớn hơn thời điểm hiện tại.
 * - Nếu có gắn Bộ sưu tập: bộ sưu tập không được `ENDED`/`DISABLED`, và `startDate <= scheduledAt < endDate`.
 */
export function assertValidScheduleTime(
  scheduledAt: Date,
  collection: EmailCampaignCollectionSummary | null,
  now: Date = new Date(),
): void {
  if (Number.isNaN(scheduledAt.getTime())) {
    throw new BadRequestException({
      code: 'INVALID_SCHEDULED_AT',
      message: 'Thời điểm hẹn giờ gửi email không hợp lệ.',
    });
  }

  if (scheduledAt <= now) {
    throw new BadRequestException({
      code: 'SCHEDULED_AT_IN_PAST',
      message: 'Thời điểm hẹn giờ gửi email phải nằm trong tương lai.',
    });
  }

  if (!collection) return;

  if (
    collection.computedStatus === 'ENDED' ||
    collection.computedStatus === 'DISABLED'
  ) {
    throw new BadRequestException({
      code: 'COLLECTION_NOT_SCHEDULABLE',
      message: `Không thể hẹn giờ gửi cho Bộ sưu tập đang ở trạng thái ${collection.computedStatus}.`,
    });
  }

  const startDate = new Date(collection.startDate);
  const endDate = new Date(collection.endDate);
  if (scheduledAt < startDate || scheduledAt >= endDate) {
    throw new BadRequestException({
      code: 'SCHEDULE_OUTSIDE_COLLECTION_WINDOW',
      message:
        'Thời điểm hẹn giờ gửi email phải nằm trong khung thời gian mở bán (startDate đến trước endDate) của Bộ sưu tập mùa vụ.',
    });
  }
}

