import { Injectable, NotFoundException } from '@nestjs/common';
import type { AdminEmailCampaignItem } from '../interfaces/email-campaign.interface.js';
import { EmailCampaignsQueryRepository } from '../repositories/email-campaigns-query.repository.js';

/**
 * Use-case xem chi tiết 1 chiến dịch email kèm tóm tắt Bộ sưu tập mùa vụ gắn kèm.
 */
@Injectable()
export class GetAdminEmailCampaignDetailUseCase {
  constructor(private readonly queryRepository: EmailCampaignsQueryRepository) {}

  async execute(campaignId: string): Promise<AdminEmailCampaignItem> {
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

