import { Injectable, NotFoundException } from '@nestjs/common';
import type { ListEmailCampaignRecipientsQueryDto } from '../dto/list-email-campaign-recipients.query.dto.js';
import type { EmailCampaignRecipientsResult } from '../interfaces/email-campaign.interface.js';
import { EmailCampaignsQueryRepository } from '../repositories/email-campaigns-query.repository.js';

/**
 * Use-case xem danh sách phân trang lịch sử & trạng thái gửi email từng Buyer của 1 chiến dịch.
 */
@Injectable()
export class ListEmailCampaignRecipientsUseCase {
  constructor(private readonly queryRepository: EmailCampaignsQueryRepository) {}

  async execute(
    campaignId: string,
    query: ListEmailCampaignRecipientsQueryDto,
  ): Promise<EmailCampaignRecipientsResult> {
    const existing = await this.queryRepository.findEntityById(campaignId);
    if (!existing) {
      throw new NotFoundException({
        code: 'EMAIL_CAMPAIGN_NOT_FOUND',
        message: 'Không tìm thấy chiến dịch email.',
      });
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const { items, total } =
      await this.queryRepository.findRecipientsByCampaign({
        campaignId,
        status: query.status,
        search: query.search,
        page,
        limit,
      });

    return {
      items,
      page,
      limit,
      total,
    };
  }
}

