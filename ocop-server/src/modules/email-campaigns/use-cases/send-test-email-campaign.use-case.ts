import { Injectable, NotFoundException } from '@nestjs/common';
import type { SendTestEmailCampaignDto } from '../dto/send-test-email-campaign.dto.js';
import type { SendTestEmailResult } from '../interfaces/email-campaign.interface.js';
import { buildSeasonalCampaignEmailContent } from '../mappers/email-campaign.mapper.js';
import { EmailCampaignsQueryRepository } from '../repositories/email-campaigns-query.repository.js';
import { CampaignMailService } from '../services/campaign-mail.service.js';

/**
 * Use-case gửi 1 email thử nghiệm (`[TEST]`) tới địa chỉ Admin chỉ định.
 * Không ghi vào bảng `email_campaign_recipients` và không làm sai lệch thống kê chiến dịch thật.
 */
@Injectable()
export class SendTestEmailCampaignUseCase {
  constructor(
    private readonly queryRepository: EmailCampaignsQueryRepository,
    private readonly mailService: CampaignMailService,
  ) {}

  async execute(
    campaignId: string,
    dto: SendTestEmailCampaignDto,
    testerName: string,
  ): Promise<SendTestEmailResult> {
    const campaign = await this.queryRepository.findEntityById(campaignId);
    if (!campaign) {
      throw new NotFoundException({
        code: 'EMAIL_CAMPAIGN_NOT_FOUND',
        message: 'Không tìm thấy chiến dịch email.',
      });
    }

    const toEmail = dto.toEmail.trim().toLowerCase();
    const content = buildSeasonalCampaignEmailContent({
      campaign,
      recipientName: testerName || 'Quản trị viên',
      seasonTag: campaign.collection?.seasonTag ?? null,
      isTest: true,
    });

    const sent = await this.mailService.sendMail({
      to: toEmail,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });

    return {
      toEmail,
      subject: content.subject,
      provider: sent.provider,
      messageId: sent.messageId,
    };
  }
}

