import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CancelEmailCampaignDto } from '../dto/cancel-email-campaign.dto.js';
import type { AdminEmailCampaignItem } from '../interfaces/email-campaign.interface.js';
import { EmailCampaignSchedulerService } from '../jobs/email-campaign-scheduler.service.js';
import { EmailCampaignsCommandRepository } from '../repositories/email-campaigns-command.repository.js';
import { EmailCampaignsQueryRepository } from '../repositories/email-campaigns-query.repository.js';

const DEFAULT_CANCEL_REASON = 'Quản trị viên hủy lịch gửi trước giờ phát hành.';

/**
 * Use-case hủy chiến dịch email đang ở trạng thái hẹn giờ (`SCHEDULED`) và cập nhật lại bộ hẹn giờ động.
 */
@Injectable()
export class CancelEmailCampaignUseCase {
  constructor(
    private readonly queryRepository: EmailCampaignsQueryRepository,
    private readonly commandRepository: EmailCampaignsCommandRepository,
    private readonly schedulerService: EmailCampaignSchedulerService,
  ) {}

  async execute(
    campaignId: string,
    dto: CancelEmailCampaignDto,
  ): Promise<AdminEmailCampaignItem> {
    const existing = await this.queryRepository.findEntityById(campaignId);
    if (!existing) {
      throw new NotFoundException({
        code: 'EMAIL_CAMPAIGN_NOT_FOUND',
        message: 'Không tìm thấy chiến dịch email.',
      });
    }

    if (existing.status !== 'SCHEDULED') {
      throw new BadRequestException({
        code: 'ONLY_SCHEDULED_CAN_BE_CANCELLED',
        message: `Chỉ được hủy chiến dịch đang ở trạng thái SCHEDULED (hiện tại: ${existing.status}).`,
      });
    }

    const reason = dto.reason?.trim() || DEFAULT_CANCEL_REASON;
    await this.commandRepository.markCancelled(campaignId, reason);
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

