import { Injectable } from '@nestjs/common';
import type { CreateEmailCampaignDto } from '../dto/create-email-campaign.dto.js';
import type { AdminEmailCampaignItem } from '../interfaces/email-campaign.interface.js';
import { EmailCampaignsCommandRepository } from '../repositories/email-campaigns-command.repository.js';
import { EmailCampaignsQueryRepository } from '../repositories/email-campaigns-query.repository.js';
import { assertCollectionAttachableForDraft } from './validate-campaign-collection.helper.js';

// Nhãn nút CTA mặc định nếu Admin không nhập tùy chỉnh
const DEFAULT_CTA_LABEL = 'Khám phá Bộ sưu tập ngay';

/**
 * Use-case tạo mới chiến dịch email giới thiệu đặc sản theo mùa ở trạng thái Nháp (`DRAFT`).
 */
@Injectable()
export class CreateEmailCampaignUseCase {
  constructor(
    private readonly queryRepository: EmailCampaignsQueryRepository,
    private readonly commandRepository: EmailCampaignsCommandRepository,
  ) {}

  async execute(
    adminUserId: string,
    dto: CreateEmailCampaignDto,
  ): Promise<AdminEmailCampaignItem> {
    // Bước 1: Nếu có gắn Bộ sưu tập mùa vụ, kiểm tra tồn tại (404) và chưa ENDED (400)
    const collectionId = dto.collectionId ?? null;
    if (collectionId) {
      const collection =
        await this.queryRepository.findCollectionSummaryById(collectionId);
      assertCollectionAttachableForDraft(collection);
    }

    // Bước 2: Lưu bản ghi chiến dịch ở trạng thái DRAFT
    const created = await this.commandRepository.createDraft({
      collectionId,
      createdBy: adminUserId,
      subject: dto.subject,
      headline: dto.headline,
      bodyText: dto.bodyText,
      bannerUrl: dto.bannerUrl ?? null,
      ctaLabel: dto.ctaLabel?.trim() || DEFAULT_CTA_LABEL,
      ctaUrl: dto.ctaUrl,
    });

    // Bước 3: Trả về bản chi tiết đầy đủ kèm tóm tắt Bộ sưu tập
    const detail = await this.queryRepository.findAdminDetailById(created.id);
    if (!detail) {
      throw new Error('Không thể đọc lại chiến dịch email vừa tạo.');
    }
    return detail;
  }
}

