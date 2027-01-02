import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { LaunchEmailCampaignDto } from '../dto/launch-email-campaign.dto.js';
import type { AdminEmailCampaignItem } from '../interfaces/email-campaign.interface.js';
import { EmailCampaignSchedulerService } from '../jobs/email-campaign-scheduler.service.js';
import { EmailCampaignsCommandRepository } from '../repositories/email-campaigns-command.repository.js';
import { EmailCampaignsQueryRepository } from '../repositories/email-campaigns-query.repository.js';
import {
  assertValidScheduleTime,
  getCollectionSendNowViolation,
} from './validate-campaign-collection.helper.js';

/**
 * Use-case phát hành chiến dịch email theo 2 chế độ:
 * 1. Không truyền `scheduledAt`: Gửi ngay — xác minh Bộ sưu tập `LIVE` & `approvedCount >= 1`,
 *    chốt danh sách Buyer hợp lệ (Lazy Snapshot) trong Transaction và kích hoạt gửi nền theo lô.
 * 2. Truyền `scheduledAt`: Hẹn giờ tự động — xác minh `startDate <= scheduledAt < endDate`
 *    và cập nhật bộ hẹn giờ động (`SchedulerRegistry`) không cần quét định kỳ mỗi phút.
 */
@Injectable()
export class LaunchEmailCampaignUseCase {
  constructor(
    private readonly queryRepository: EmailCampaignsQueryRepository,
    private readonly commandRepository: EmailCampaignsCommandRepository,
    private readonly schedulerService: EmailCampaignSchedulerService,
  ) {}

  async execute(
    campaignId: string,
    dto: LaunchEmailCampaignDto,
  ): Promise<AdminEmailCampaignItem> {
    // Bước 1: Tải chiến dịch và kiểm tra chỉ cho phép phát hành từ DRAFT hoặc SCHEDULED
    const campaign = await this.queryRepository.findEntityById(campaignId);
    if (!campaign) {
      throw new NotFoundException({
        code: 'EMAIL_CAMPAIGN_NOT_FOUND',
        message: 'Không tìm thấy chiến dịch email.',
      });
    }

    if (campaign.status !== 'DRAFT' && campaign.status !== 'SCHEDULED') {
      throw new BadRequestException({
        code: 'EMAIL_CAMPAIGN_NOT_LAUNCHABLE',
        message: `Chỉ được phát hành chiến dịch ở trạng thái DRAFT hoặc SCHEDULED (hiện tại: ${campaign.status}).`,
      });
    }

    const collectionSummary = campaign.collectionId
      ? await this.queryRepository.findCollectionSummaryById(
          campaign.collectionId,
        )
      : null;

    // Bước 2A: Nhánh Hẹn giờ tự động (SCHEDULED)
    if (dto.scheduledAt) {
      const scheduledAt = new Date(dto.scheduledAt);
      if (campaign.collectionId && !collectionSummary) {
        throw new NotFoundException({
          code: 'COLLECTION_NOT_FOUND',
          message: 'Bộ sưu tập mùa vụ gắn kèm không còn tồn tại.',
        });
      }

      assertValidScheduleTime(scheduledAt, collectionSummary);
      await this.commandRepository.markScheduled(campaignId, scheduledAt);
      await this.schedulerService.refreshSchedule();

      const detail = await this.queryRepository.findAdminDetailById(campaignId);
      if (!detail) {
        throw new NotFoundException({
          code: 'EMAIL_CAMPAIGN_NOT_FOUND',
          message: 'Không tìm thấy chiến dịch email.',
        });
      }
      return detail;
    }

    // Bước 2B: Nhánh Gửi ngay (SENDING) — bắt buộc Bộ sưu tập đang LIVE và có >= 1 SP duyệt
    if (campaign.collectionId) {
      const violation = getCollectionSendNowViolation(collectionSummary);
      if (violation) {
        throw new BadRequestException({
          code: 'COLLECTION_NOT_READY_FOR_EMAIL',
          message: violation,
        });
      }
    }

    // Bước 3: Chốt danh sách toàn bộ Buyer hợp lệ trong Transaction có khóa bi quan (pessimistic_write)
    const snapshot = await this.commandRepository.snapshotAndStartSending(
      campaignId,
      ['DRAFT', 'SCHEDULED'],
    );

    if (!snapshot.started) {
      if (snapshot.totalRecipients === 0) {
        throw new BadRequestException({
          code: 'NO_ELIGIBLE_BUYERS',
          message:
            'Hiện không có Buyer nào đủ điều kiện nhận email (ACTIVE & đồng ý nhận tin mùa vụ).',
        });
      }
      throw new BadRequestException({
        code: 'EMAIL_CAMPAIGN_ALREADY_LAUNCHED',
        message: 'Chiến dịch email đã được phát hành trước đó.',
      });
    }

    // Bước 4: Kích hoạt gửi nền theo từng lô 20 email ngay lập tức và làm mới mốc hẹn kế tiếp
    this.schedulerService.triggerBatchProcessing();
    await this.schedulerService.refreshSchedule();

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

