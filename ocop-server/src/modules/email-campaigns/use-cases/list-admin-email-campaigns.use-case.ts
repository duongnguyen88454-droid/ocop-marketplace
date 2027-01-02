import { Injectable } from '@nestjs/common';
import type { ListAdminEmailCampaignsQueryDto } from '../dto/list-admin-email-campaigns.query.dto.js';
import type { AdminEmailCampaignListResult } from '../interfaces/email-campaign.interface.js';
import { EmailCampaignsQueryRepository } from '../repositories/email-campaigns-query.repository.js';

/**
 * Use-case lấy danh sách phân trang chiến dịch email kèm thống kê trạng thái cho Admin.
 */
@Injectable()
export class ListAdminEmailCampaignsUseCase {
  constructor(private readonly queryRepository: EmailCampaignsQueryRepository) {}

  async execute(
    query: ListAdminEmailCampaignsQueryDto,
  ): Promise<AdminEmailCampaignListResult> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    // Chạy song song truy vấn danh sách và bộ đếm thống kê tổng quan
    const [{ items, total }, stats] = await Promise.all([
      this.queryRepository.findAdminList({
        status: query.status,
        search: query.search,
        collectionId: query.collectionId,
        page,
        limit,
      }),
      this.queryRepository.getStatsSummary(),
    ]);

    return {
      items,
      page,
      limit,
      total,
      stats,
    };
  }
}

