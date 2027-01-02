import {
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { buildSeasonalCampaignEmailContent } from '../mappers/email-campaign.mapper.js';
import { EmailCampaignsCommandRepository } from '../repositories/email-campaigns-command.repository.js';
import { EmailCampaignsQueryRepository } from '../repositories/email-campaigns-query.repository.js';
import { CampaignMailService } from '../services/campaign-mail.service.js';
import { getCollectionSendNowViolation } from '../use-cases/validate-campaign-collection.helper.js';

// Tên định danh duy nhất cho bộ hẹn giờ động trong SchedulerRegistry
const NEXT_CAMPAIGN_TIMEOUT_NAME = 'email_campaigns_next_schedule';
// Kích thước mỗi lô gửi email nhằm tránh dồn tải Gmail API và giữ server phản hồi mượt
const EMAIL_BATCH_SIZE = 20;
// Khoảng nghỉ giữa 2 lô gửi liên tiếp (ms) để hạn chế giới hạn tần suất của máy chủ Gmail API
const EMAIL_BATCH_PAUSE_MS = 2_000;
// Bước nhảy tối đa cho setTimeout (20 ngày) tránh tràn giới hạn 32-bit signed int (~24.8 ngày) của Node.js
const MAX_TIMEOUT_MS = 20 * 24 * 60 * 60 * 1000;
// Khóa tư vấn session-level PostgreSQL chống chạy chồng chéo giữa nhiều tiến trình/instance
const LOCK_PROCESS_EMAIL_CAMPAIGNS = 900_301;

/**
 * Service điều phối lịch hẹn động (`SchedulerRegistry`) và gửi email nền theo từng lô cho Chiến dịch Email.
 * - KHÔNG quét DB định kỳ mỗi phút: khi không có chiến dịch hẹn giờ hoặc đang gửi, hệ thống hoàn toàn không truy vấn DB.
 * - Tự nạp lại 1 lần duy nhất khi khởi động server (`onModuleInit`) để phục hồi chiến dịch đang `SENDING` hoặc `SCHEDULED`.
 * - Khi tới đúng giây hẹn hoặc Admin bấm Gửi ngay, xử lý tuần tự từng lô 20 Buyer (nghỉ 2 giây/lô), cô lập lỗi từng người và dừng hẳn khi xong.
 */
@Injectable()
export class EmailCampaignSchedulerService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(EmailCampaignSchedulerService.name);
  private isProcessing = false;
  private rerunRequested = false;
  private isDestroyed = false;

  constructor(
    private readonly dataSource: DataSource,
    private readonly schedulerRegistry: SchedulerRegistry,
    private readonly queryRepository: EmailCampaignsQueryRepository,
    private readonly commandRepository: EmailCampaignsCommandRepository,
    private readonly mailService: CampaignMailService,
  ) {}

  // Nạp lại trạng thái 1 lần duy nhất lúc bật server (bỏ qua trong môi trường unit test)
  onModuleInit(): void {
    if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
      return;
    }
    void this.bootstrapOnStartup();
  }

  // Hủy bộ hẹn giờ đang chờ khi ứng dụng dừng để tránh treo tiến trình
  onModuleDestroy(): void {
    this.isDestroyed = true;
    this.clearScheduledTimeout();
  }

  /**
   * Tính lại mốc hẹn giờ gần nhất tiếp theo và đăng ký đúng 1 timeout động trong `SchedulerRegistry`.
   * Gọi mỗi khi Admin hẹn giờ mới, đổi lịch, hủy lịch hoặc sau khi 1 đợt gửi kết thúc.
   */
  async refreshSchedule(): Promise<void> {
    if (this.isDestroyed) return;
    this.clearScheduledTimeout();

    const nextCampaign = await this.queryRepository.findNextScheduledCampaign();
    if (!nextCampaign?.scheduledAt) {
      return;
    }

    const delayMs = nextCampaign.scheduledAt.getTime() - Date.now();
    if (delayMs <= 0) {
      this.triggerBatchProcessing();
      return;
    }

    const boundedDelay = Math.min(delayMs, MAX_TIMEOUT_MS);
    const timeout = setTimeout(() => {
      this.clearScheduledTimeout();
      if (delayMs > MAX_TIMEOUT_MS) {
        // Chưa tới mốc thật do vượt ngưỡng 20 ngày của setTimeout -> đặt tiếp bước kế
        void this.refreshSchedule();
        return;
      }
      this.triggerBatchProcessing();
    }, boundedDelay);

    this.schedulerRegistry.addTimeout(NEXT_CAMPAIGN_TIMEOUT_NAME, timeout);
    this.logger.log(
      `Đã đặt lịch động cho chiến dịch ${nextCampaign.id} lúc ${nextCampaign.scheduledAt.toISOString()}`,
    );
  }

  /**
   * Kích hoạt vòng lặp gửi nền theo lô ngay lập tức (không chặn HTTP request của Admin).
   * Nếu worker đang chạy dở, đặt cờ `rerunRequested` để quét thêm 1 lượt ngay khi lô hiện tại kết thúc.
   */
  triggerBatchProcessing(): void {
    if (this.isDestroyed) return;
    if (this.isProcessing) {
      this.rerunRequested = true;
      return;
    }

    this.isProcessing = true;
    void this.runWorkerLoop().finally(() => {
      this.isProcessing = false;
      if (this.rerunRequested && !this.isDestroyed) {
        this.rerunRequested = false;
        this.triggerBatchProcessing();
      }
    });
  }

  // Phục hồi các chiến dịch đang gửi dở hoặc sắp đến giờ hẹn đúng 1 lần khi server khởi động
  private async bootstrapOnStartup(): Promise<void> {
    try {
      const sendingList =
        await this.queryRepository.findActiveSendingCampaigns();
      if (sendingList.length > 0) {
        this.logger.log(
          `Phát hiện ${sendingList.length} chiến dịch email đang SENDING dở dang -> tiếp tục gửi nốt.`,
        );
        this.triggerBatchProcessing();
        return;
      }
      await this.refreshSchedule();
    } catch (err) {
      this.logger.warn(
        `Không thể nạp lịch chiến dịch email lúc khởi động: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  // Thực thi toàn bộ chu kỳ kích hoạt lịch đến hạn + gửi tuần tự từng lô 20 email dưới khóa advisory lock
  private async runWorkerLoop(): Promise<void> {
    try {
      await this.withAdvisoryLock(LOCK_PROCESS_EMAIL_CAMPAIGNS, async () => {
        // Bước 1: Kích hoạt tất cả chiến dịch SCHEDULED đã đến giờ hẹn kèm Pre-flight Guard
        await this.activateDueScheduledCampaigns();

        // Bước 2: Xử lý tuần tự từng lô 20 Buyer của mọi chiến dịch đang SENDING cho tới khi xong
        await this.processAllSendingCampaigns();
      });
    } catch (err) {
      this.logger.error(
        `Lỗi trong tiến trình gửi email chiến dịch: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      // Bước 3: Đặt lại duy nhất 1 bộ hẹn giờ cho chiến dịch SCHEDULED tiếp theo (nếu còn)
      await this.refreshSchedule().catch((err: unknown) => {
        this.logger.warn(
          `Không thể cập nhật lịch chiến dịch email tiếp theo: ${err instanceof Error ? err.message : String(err)}`,
        );
      });
    }
  }

  // Kiểm tra lại Bộ sưu tập gắn kèm (Pre-flight Guard) và chốt danh sách Buyer cho các chiến dịch đến giờ
  private async activateDueScheduledCampaigns(): Promise<void> {
    const dueCampaigns = await this.queryRepository.findDueScheduledCampaigns(
      new Date(),
    );

    for (const campaign of dueCampaigns) {
      if (this.isDestroyed) return;

      // Bước 1a: Nếu có gắn Bộ sưu tập mùa vụ, bắt buộc xác minh lại trạng thái LIVE & có >= 1 SP duyệt
      if (campaign.collectionId) {
        const collectionSummary =
          await this.queryRepository.findCollectionSummaryById(
            campaign.collectionId,
          );
        const violation = getCollectionSendNowViolation(collectionSummary);
        if (violation) {
          await this.commandRepository.markCancelled(campaign.id, violation);
          this.logger.warn(
            `Pre-flight Guard đã hủy chiến dịch ${campaign.id}: ${violation}`,
          );
          continue;
        }
      }

      // Bước 1b: Lazy Snapshot danh sách Buyer hợp lệ tại đúng giờ phát hành
      const snapshotResult =
        await this.commandRepository.snapshotAndStartSending(campaign.id, [
          'SCHEDULED',
        ]);

      if (!snapshotResult.started && snapshotResult.totalRecipients === 0) {
        await this.commandRepository.markCancelled(
          campaign.id,
          'Không có Buyer hợp lệ nào đồng ý nhận email tại thời điểm phát hành.',
        );
      }
    }
  }

  // Gửi toàn bộ các lô 20 người nhận còn PENDING của các chiến dịch đang SENDING
  private async processAllSendingCampaigns(): Promise<void> {
    const sendingCampaigns =
      await this.queryRepository.findActiveSendingCampaigns();

    for (const campaign of sendingCampaigns) {
      if (this.isDestroyed) return;
      const seasonTag = campaign.collection?.seasonTag ?? null;

      while (!this.isDestroyed) {
        const batch = await this.queryRepository.findPendingRecipientsBatch(
          campaign.id,
          EMAIL_BATCH_SIZE,
        );

        if (batch.length === 0) {
          await this.commandRepository.finalizeIfDone(campaign.id);
          break;
        }

        // Gửi từng Buyer trong try/catch riêng để cô lập lỗi, 1 địa chỉ lỗi không làm dừng lô
        for (const recipient of batch) {
          if (this.isDestroyed) return;
          try {
            const content = buildSeasonalCampaignEmailContent({
              campaign,
              recipientName: recipient.recipientName,
              seasonTag,
            });
            await this.mailService.sendMail({
              to: recipient.email,
              subject: content.subject,
              html: content.html,
              text: content.text,
            });
            await this.commandRepository.markRecipientSent(
              campaign.id,
              recipient.id,
            );
          } catch (err) {
            const message =
              err instanceof Error ? err.message : 'Lỗi gửi email không xác định';
            await this.commandRepository.markRecipientFailed(
              campaign.id,
              recipient.id,
              message,
            );
          }
        }

        const completed = await this.commandRepository.finalizeIfDone(
          campaign.id,
        );
        if (completed) {
          break;
        }

        // Nghỉ ngắn giữa 2 lô để tránh bị Gmail API giới hạn tần suất gửi liên tục
        await this.delay(EMAIL_BATCH_PAUSE_MS);
      }
    }
  }

  // Xóa timeout cũ khỏi SchedulerRegistry nếu đang tồn tại
  private clearScheduledTimeout(): void {
    try {
      if (this.schedulerRegistry.doesExist('timeout', NEXT_CAMPAIGN_TIMEOUT_NAME)) {
        this.schedulerRegistry.deleteTimeout(NEXT_CAMPAIGN_TIMEOUT_NAME);
      }
    } catch {
      // Bỏ qua nếu timeout đã tự kết thúc trước đó
    }
  }

  // Tạm dừng bất đồng bộ giữa các lô gửi email
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }

  /**
   * Giữ PostgreSQL session-level `pg_try_advisory_lock` trên một `QueryRunner` chuyên biệt
   * nhằm chống chạy đè giữa nhiều tiến trình/instance và luôn giải phóng khóa trong `finally`.
   */
  private async withAdvisoryLock(
    lockKey: number,
    work: () => Promise<void>,
  ): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    let acquired = false;
    try {
      const rows = (await queryRunner.query(
        'SELECT pg_try_advisory_lock($1) AS locked',
        [lockKey],
      )) as Array<{ locked: boolean }>;
      acquired = Boolean(rows[0]?.locked);
      if (!acquired) {
        return;
      }
      await work();
    } finally {
      if (acquired) {
        await queryRunner
          .query('SELECT pg_advisory_unlock($1)', [lockKey])
          .catch(() => undefined);
      }
      await queryRunner.release().catch(() => undefined);
    }
  }
}

