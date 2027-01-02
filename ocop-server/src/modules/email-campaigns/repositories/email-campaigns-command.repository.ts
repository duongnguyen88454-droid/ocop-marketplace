import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AccountStatus, Role } from '../../../common/enums/index.js';
import { EmailCampaignRecipient } from '../entities/email-campaign-recipient.entity.js';
import { EmailCampaign } from '../entities/email-campaign.entity.js';
import type {
  CreateEmailCampaignInput,
  EligibleBuyerRawRow,
  UpdateEmailCampaignInput,
} from '../interfaces/email-campaigns-repository.interface.js';

/**
 * Repository chuyên trách các thao tác GHI & Transaction (Command) cho phân hệ Chiến dịch Email.
 */
@Injectable()
export class EmailCampaignsCommandRepository {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(EmailCampaign)
    private readonly campaignRepo: Repository<EmailCampaign>,
    @InjectRepository(EmailCampaignRecipient)
    private readonly recipientRepo: Repository<EmailCampaignRecipient>,
  ) {}

  // Tạo bản ghi chiến dịch email mới ở trạng thái Nháp (DRAFT)
  createDraft(input: CreateEmailCampaignInput): Promise<EmailCampaign> {
    const entity = this.campaignRepo.create({
      collectionId: input.collectionId,
      createdBy: input.createdBy,
      subject: input.subject.trim(),
      headline: input.headline.trim(),
      bodyText: input.bodyText.trim(),
      bannerUrl: input.bannerUrl ? input.bannerUrl.trim() : null,
      ctaLabel: input.ctaLabel.trim(),
      ctaUrl: input.ctaUrl.trim(),
      status: 'DRAFT',
    });
    return this.campaignRepo.save(entity);
  }

  // Cập nhật thông tin chiến dịch email đang ở trạng thái DRAFT hoặc SCHEDULED
  async updateFields(
    campaignId: string,
    input: UpdateEmailCampaignInput,
  ): Promise<void> {
    const patch: UpdateEmailCampaignInput = {};
    if (input.collectionId !== undefined) patch.collectionId = input.collectionId;
    if (input.subject !== undefined) patch.subject = input.subject.trim();
    if (input.headline !== undefined) patch.headline = input.headline.trim();
    if (input.bodyText !== undefined) patch.bodyText = input.bodyText.trim();
    if (input.bannerUrl !== undefined) {
      patch.bannerUrl = input.bannerUrl ? input.bannerUrl.trim() : null;
    }
    if (input.ctaLabel !== undefined) patch.ctaLabel = input.ctaLabel.trim();
    if (input.ctaUrl !== undefined) patch.ctaUrl = input.ctaUrl.trim();
    if (input.scheduledAt !== undefined) patch.scheduledAt = input.scheduledAt;

    if (Object.keys(patch).length > 0) {
      await this.campaignRepo.update({ id: campaignId }, patch);
    }
  }

  // Xóa cứng chiến dịch email đang ở trạng thái Nháp (DRAFT)
  async deleteById(campaignId: string): Promise<void> {
    await this.campaignRepo.delete({ id: campaignId });
  }

  // Chuyển chiến dịch sang trạng thái hẹn giờ (SCHEDULED)
  async markScheduled(campaignId: string, scheduledAt: Date): Promise<void> {
    await this.campaignRepo.update(
      { id: campaignId },
      {
        status: 'SCHEDULED',
        scheduledAt,
        cancelReason: null,
      },
    );
  }

  // Hủy chiến dịch kèm lý do cụ thể (Admin hủy hoặc Pre-flight Guard chặn trước giờ gửi)
  async markCancelled(campaignId: string, reason: string): Promise<void> {
    await this.campaignRepo.update(
      { id: campaignId },
      {
        status: 'CANCELLED',
        cancelReason: reason,
      },
    );
  }

  /**
   * Khóa dòng chiến dịch (`pessimistic_write`), chụp danh sách toàn bộ Buyer hợp lệ (`Lazy Snapshot`)
   * vào bảng `email_campaign_recipients` và chuyển trạng thái sang `SENDING` trong 1 Transaction ACID.
   * Trả về `started = false` nếu trạng thái không còn hợp lệ hoặc có 0 Buyer đủ điều kiện.
   */
  async snapshotAndStartSending(
    campaignId: string,
    allowedFromStatuses: Array<'DRAFT' | 'SCHEDULED'>,
  ): Promise<{ started: boolean; totalRecipients: number }> {
    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Khóa bi quan dòng chiến dịch để tránh kích hoạt trùng giữa API và Scheduler
      const lockedCampaign = await manager.findOne(EmailCampaign, {
        where: { id: campaignId },
        lock: { mode: 'pessimistic_write' },
      });

      if (
        !lockedCampaign ||
        !allowedFromStatuses.includes(
          lockedCampaign.status as 'DRAFT' | 'SCHEDULED',
        )
      ) {
        return { started: false, totalRecipients: 0 };
      }

      // Bước 2: Truy vấn toàn bộ Buyer hợp lệ tại đúng thời điểm bắt đầu gửi
      const eligibleBuyers = (await manager.query(
        `
        SELECT id, email, full_name
        FROM users
        WHERE role = $1
          AND account_status = $2
          AND marketing_email_opt_in = true
        ORDER BY created_at ASC
        `,
        [Role.BUYER, AccountStatus.ACTIVE],
      )) as EligibleBuyerRawRow[];

      if (eligibleBuyers.length === 0) {
        return { started: false, totalRecipients: 0 };
      }

      // Bước 3: Ghi snapshot người nhận với ON CONFLICT DO NOTHING đảm bảo idempotency
      const values = eligibleBuyers.map((buyer) => ({
        campaignId,
        userId: buyer.id,
        email: buyer.email,
        recipientName: buyer.full_name,
        status: 'PENDING' as const,
      }));

      await manager
        .createQueryBuilder()
        .insert()
        .into(EmailCampaignRecipient)
        .values(values)
        .orIgnore()
        .execute();

      const totalRecipients = await manager.count(EmailCampaignRecipient, {
        where: { campaignId },
      });

      // Bước 4: Cập nhật chiến dịch sang SENDING và chốt tổng số người nhận
      await manager.update(
        EmailCampaign,
        { id: campaignId },
        {
          status: 'SENDING',
          cancelReason: null,
          totalRecipients,
          sentCount: 0,
          failedCount: 0,
        },
      );

      return { started: true, totalRecipients };
    });
  }

  // Ghi nhận 1 người nhận đã gửi thành công và cộng dồn bộ đếm sent_count
  async markRecipientSent(
    campaignId: string,
    recipientId: string,
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const result = await manager.update(
        EmailCampaignRecipient,
        { id: recipientId, status: 'PENDING' },
        {
          status: 'SENT',
          errorMessage: null,
          sentAt: new Date(),
        },
      );
      if ((result.affected ?? 0) > 0) {
        await manager.increment(
          EmailCampaign,
          { id: campaignId },
          'sentCount',
          1,
        );
      }
    });
  }

  // Ghi nhận 1 người nhận gửi thất bại kèm lỗi và cộng dồn bộ đếm failed_count
  async markRecipientFailed(
    campaignId: string,
    recipientId: string,
    errorMessage: string,
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const result = await manager.update(
        EmailCampaignRecipient,
        { id: recipientId, status: 'PENDING' },
        {
          status: 'FAILED',
          errorMessage: errorMessage.slice(0, 1000),
          sentAt: null,
        },
      );
      if ((result.affected ?? 0) > 0) {
        await manager.increment(
          EmailCampaign,
          { id: campaignId },
          'failedCount',
          1,
        );
      }
    });
  }

  // Kiểm tra nếu không còn người nhận PENDING nào thì chốt chiến dịch sang COMPLETED
  async finalizeIfDone(campaignId: string): Promise<boolean> {
    const pendingCount = await this.recipientRepo.count({
      where: { campaignId, status: 'PENDING' },
    });
    if (pendingCount > 0) return false;

    await this.campaignRepo.update(
      { id: campaignId, status: 'SENDING' },
      {
        status: 'COMPLETED',
        sentAt: new Date(),
      },
    );
    return true;
  }
}
