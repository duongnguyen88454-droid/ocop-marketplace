import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { DeletedEmailCampaignResult } from '../interfaces/email-campaign.interface.js';
import { EmailCampaignsCommandRepository } from '../repositories/email-campaigns-command.repository.js';
import { EmailCampaignsQueryRepository } from '../repositories/email-campaigns-query.repository.js';

/**
 * Use-case xóa cứng chiến dịch email đang ở trạng thái Nháp (`DRAFT`).
 * Chặn xóa (`400`) đối với mọi trạng thái khác nhằm giữ nguyên lịch sử vận hành.
 */
@Injectable()
export class DeleteEmailCampaignUseCase {
  constructor(
    private readonly queryRepository: EmailCampaignsQueryRepository,
    private readonly commandRepository: EmailCampaignsCommandRepository,
  ) {}

  async execute(campaignId: string): Promise<DeletedEmailCampaignResult> {
    const existing = await this.queryRepository.findEntityById(campaignId);
    if (!existing) {
      throw new NotFoundException({
        code: 'EMAIL_CAMPAIGN_NOT_FOUND',
        message: 'Không tìm thấy chiến dịch email.',
      });
    }

    if (existing.status !== 'DRAFT') {
      throw new BadRequestException({
        code: 'ONLY_DRAFT_CAN_BE_DELETED',
        message: `Chỉ được xóa chiến dịch ở trạng thái DRAFT (hiện tại: ${existing.status}).`,
      });
    }

    await this.commandRepository.deleteById(campaignId);
    return { id: campaignId, deleted: true };
  }
}

