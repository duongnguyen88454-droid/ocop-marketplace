import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { UpdateEmailCampaignDto } from '../dto/update-email-campaign.dto.js';
import type { AdminEmailCampaignItem } from '../interfaces/email-campaign.interface.js';
import { EmailCampaignSchedulerService } from '../jobs/email-campaign-scheduler.service.js';
import { EmailCampaignsCommandRepository } from '../repositories/email-campaigns-command.repository.js';
import { EmailCampaignsQueryRepository } from '../repositories/email-campaigns-query.repository.js';
import {
  assertCollectionAttachableForDraft,
  assertValidScheduleTime,
} from './validate-campaign-collection.helper.js';

/**
 * Use-case cập nhật chiến dịch email đang ở trạng thái `DRAFT` hoặc `SCHEDULED`.
 * Chặn sửa (`400`) khi chiến dịch đang `SENDING`, đã `COMPLETED` hoặc `CANCELLED`.
 */
@Injectable()
export class UpdateEmailCampaignUseCase {
  constructor(
    private readonly queryRepository: EmailCampaignsQueryRepository,
    private readonly commandRepository: EmailCampaignsCommandRepository,
    private readonly schedulerService: EmailCampaignSchedulerService,
  ) {}

  async execute(
    campaignId: string,
    dto: UpdateEmailCampaignDto,
  ): Promise<AdminEmailCampaignItem> {
    // Bước 1: Tải chiến dịch hiện tại và kiểm tra trạng thái được phép chỉnh sửa
    const existing = await this.queryRepository.findEntityById(campaignId);
    if (!existing) {
      throw new NotFoundException({
        code: 'EMAIL_CAMPAIGN_NOT_FOUND',
        message: 'Không tìm thấy chiến dịch email.',
      });
    }

    if (existing.status !== 'DRAFT' && existing.status !== 'SCHEDULED') {
      throw new BadRequestException({
        code: 'EMAIL_CAMPAIGN_NOT_EDITABLE',
        message: `Chỉ được chỉnh sửa chiến dịch ở trạng thái DRAFT hoặc SCHEDULED (hiện tại: ${existing.status}).`,
      });
    }

    // Bước 2: Xác định Bộ sưu tập đích sau khi cập nhật và kiểm tra tính hợp lệ
    const nextCollectionId =
      dto.collectionId !== undefined ? dto.collectionId : existing.collectionId;
    const nextCollection = nextCollectionId
      ? await this.queryRepository.findCollectionSummaryById(nextCollectionId)
      : null;

    if (nextCollectionId) {
      assertCollectionAttachableForDraft(nextCollection);
    }

    // Bước 3: Kiểm tra ràng buộc lịch hẹn nếu đang SCHEDULED hoặc Admin truyền scheduledAt mới
    let nextScheduledAt: Date | undefined;
    if (dto.scheduledAt !== undefined) {
      if (existing.status !== 'SCHEDULED') {
        throw new BadRequestException({
          code: 'SCHEDULE_UPDATE_ONLY_FOR_SCHEDULED',
          message:
            'Chỉ được dời giờ hẹn trực tiếp trên chiến dịch đang ở trạng thái SCHEDULED. Với bản Nháp, vui lòng dùng API launch.',
        });
      }
      nextScheduledAt = new Date(dto.scheduledAt);
      assertValidScheduleTime(nextScheduledAt, nextCollection);
    } else if (existing.status === 'SCHEDULED' && existing.scheduledAt) {
      // Nếu đổi Bộ sưu tập trên chiến dịch SCHEDULED, đảm bảo giờ hẹn cũ vẫn nằm trong khung mở bán mới
      assertValidScheduleTime(existing.scheduledAt, nextCollection);
    }

    // Bước 4: Ghi cập nhật xuống DB
    await this.commandRepository.updateFields(campaignId, {
      collectionId: dto.collectionId,
      subject: dto.subject,
      headline: dto.headline,
      bodyText: dto.bodyText,
      bannerUrl: dto.bannerUrl,
      ctaLabel: dto.ctaLabel,
      ctaUrl: dto.ctaUrl,
      scheduledAt: nextScheduledAt,
    });

    // Bước 5: Nếu chiến dịch đang SCHEDULED và có thay đổi giờ hẹn -> làm mới bộ hẹn giờ động
    if (existing.status === 'SCHEDULED' && nextScheduledAt !== undefined) {
      await this.schedulerService.refreshSchedule();
    }

    const detail = await this.queryRepository.findAdminDetailById(campaignId);
    if (!detail) {
      throw new NotFoundException({
        code: 'EMAIL_CAMPAIGN_NOT_FOUND',
        message: 'Không tìm thấy chiến dịch email.',
      });
    }
    return detail;
  }
}

