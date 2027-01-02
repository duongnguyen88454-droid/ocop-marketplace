import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type {
  AdminEmailCampaignItem,
  EmailCampaignCollectionSummary,
} from '../interfaces/email-campaign.interface.js';
import { buildSeasonalCampaignEmailContent } from '../mappers/email-campaign.mapper.js';
import { CancelEmailCampaignUseCase } from './cancel-email-campaign.use-case.js';
import { CreateEmailCampaignUseCase } from './create-email-campaign.use-case.js';
import { DeleteEmailCampaignUseCase } from './delete-email-campaign.use-case.js';
import { LaunchEmailCampaignUseCase } from './launch-email-campaign.use-case.js';
import { SendTestEmailCampaignUseCase } from './send-test-email-campaign.use-case.js';

const NOW = new Date('2027-01-15T08:00:00.000Z');

function makeCollection(
  overrides: Partial<EmailCampaignCollectionSummary> = {},
): EmailCampaignCollectionSummary {
  return {
    id: 'col-1',
    slug: 'dac-san-tet-2027',
    title: 'Đặc sản Tết 2027',
    seasonTag: 'Tết',
    computedStatus: 'LIVE',
    startDate: '2027-01-10T00:00:00.000Z',
    endDate: '2027-02-10T00:00:00.000Z',
    approvedCount: 5,
    ...overrides,
  };
}

function makeCampaignEntity(overrides: Record<string, unknown> = {}) {
  return {
    id: 'camp-1',
    collectionId: 'col-1',
    createdBy: 'admin-1',
    subject: 'Xin chào {{fullName}} - Đặc sản Tết',
    headline: 'Đặc sản Tết OCOP 2027',
    bodyText: 'Chào {{fullName}},\nMời bạn khám phá đặc sản.',
    bannerUrl: 'https://cdn.example.com/tet.jpg',
    ctaLabel: 'Khám phá ngay',
    ctaUrl: 'http://localhost:5173/collections/dac-san-tet-2027',
    status: 'DRAFT',
    scheduledAt: null,
    sentAt: null,
    cancelReason: null,
    totalRecipients: 0,
    sentCount: 0,
    failedCount: 0,
    createdAt: NOW,
    updatedAt: NOW,
    collection: { seasonTag: 'Tết' },
    ...overrides,
  };
}

function makeCampaignDetail(
  overrides: Partial<AdminEmailCampaignItem> = {},
): AdminEmailCampaignItem {
  return {
    id: 'camp-1',
    collectionId: 'col-1',
    collection: makeCollection(),
    createdBy: 'admin-1',
    subject: 'Đặc sản Tết',
    headline: 'Đặc sản Tết OCOP 2027',
    bodyText: 'Mời bạn khám phá.',
    bannerUrl: null,
    ctaLabel: 'Khám phá ngay',
    ctaUrl: 'http://localhost:5173/collections/dac-san-tet-2027',
    status: 'DRAFT',
    scheduledAt: null,
    sentAt: null,
    cancelReason: null,
    totalRecipients: 0,
    sentCount: 0,
    failedCount: 0,
    createdAt: NOW.toISOString(),
    updatedAt: NOW.toISOString(),
    ...overrides,
  };
}

describe('EmailCampaigns Use-cases', () => {
  it('chặn tạo chiến dịch gắn với Bộ sưu tập mùa vụ đã ENDED', async () => {
    const queryRepo = {
      findCollectionSummaryById: vi
        .fn()
        .mockResolvedValue(makeCollection({ computedStatus: 'ENDED' })),
    };
    const commandRepo = { createDraft: vi.fn() };

    const useCase = new CreateEmailCampaignUseCase(
      queryRepo as never,
      commandRepo as never,
    );

    await expect(
      useCase.execute('admin-1', {
        collectionId: 'col-1',
        subject: 'Tết 2027',
        headline: 'Tết 2027',
        bodyText: 'Nội dung',
        ctaUrl: 'http://localhost:5173/collections/dac-san-tet-2027',
      }),
    ).rejects.toThrow(BadRequestException);
    expect(commandRepo.createDraft).not.toHaveBeenCalled();
  });

  it('chặn Gửi ngay khi Bộ sưu tập chưa LIVE hoặc chưa có sản phẩm duyệt', async () => {
    const queryRepo = {
      findEntityById: vi.fn().mockResolvedValue(makeCampaignEntity()),
      findCollectionSummaryById: vi
        .fn()
        .mockResolvedValue(makeCollection({ computedStatus: 'SCHEDULED' })),
    };
    const commandRepo = { snapshotAndStartSending: vi.fn() };
    const scheduler = {
      triggerBatchProcessing: vi.fn(),
      refreshSchedule: vi.fn(),
    };

    const useCase = new LaunchEmailCampaignUseCase(
      queryRepo as never,
      commandRepo as never,
      scheduler as never,
    );

    await expect(useCase.execute('camp-1', {})).rejects.toThrow(
      BadRequestException,
    );

    queryRepo.findCollectionSummaryById.mockResolvedValue(
      makeCollection({ computedStatus: 'LIVE', approvedCount: 0 }),
    );
    await expect(useCase.execute('camp-1', {})).rejects.toThrow(
      BadRequestException,
    );
    expect(commandRepo.snapshotAndStartSending).not.toHaveBeenCalled();
  });

  it('chặn Hẹn giờ khi scheduledAt nằm ngoài khung startDate..endDate của Bộ sưu tập', async () => {
    const futureStart = new Date(Date.now() + 2 * 86_400_000).toISOString();
    const futureEnd = new Date(Date.now() + 10 * 86_400_000).toISOString();
    const outsideTime = new Date(Date.now() + 15 * 86_400_000).toISOString();

    const queryRepo = {
      findEntityById: vi.fn().mockResolvedValue(makeCampaignEntity()),
      findCollectionSummaryById: vi.fn().mockResolvedValue(
        makeCollection({
          computedStatus: 'SCHEDULED',
          startDate: futureStart,
          endDate: futureEnd,
        }),
      ),
    };
    const commandRepo = { markScheduled: vi.fn() };
    const scheduler = { refreshSchedule: vi.fn() };

    const useCase = new LaunchEmailCampaignUseCase(
      queryRepo as never,
      commandRepo as never,
      scheduler as never,
    );

    await expect(
      useCase.execute('camp-1', { scheduledAt: outsideTime }),
    ).rejects.toThrow(BadRequestException);
    expect(commandRepo.markScheduled).not.toHaveBeenCalled();
  });

  it('cho phép Gửi ngay khi Bộ sưu tập LIVE & có >= 1 SP duyệt, chốt snapshot và kích hoạt worker động', async () => {
    const queryRepo = {
      findEntityById: vi.fn().mockResolvedValue(makeCampaignEntity()),
      findCollectionSummaryById: vi.fn().mockResolvedValue(makeCollection()),
      findAdminDetailById: vi.fn().mockResolvedValue(
        makeCampaignDetail({ status: 'SENDING', totalRecipients: 12 }),
      ),
    };
    const commandRepo = {
      snapshotAndStartSending: vi
        .fn()
        .mockResolvedValue({ started: true, totalRecipients: 12 }),
    };
    const scheduler = {
      triggerBatchProcessing: vi.fn(),
      refreshSchedule: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new LaunchEmailCampaignUseCase(
      queryRepo as never,
      commandRepo as never,
      scheduler as never,
    );

    const result = await useCase.execute('camp-1', {});
    expect(result.status).toBe('SENDING');
    expect(result.totalRecipients).toBe(12);
    expect(scheduler.triggerBatchProcessing).toHaveBeenCalledTimes(1);
    expect(scheduler.refreshSchedule).toHaveBeenCalledTimes(1);
  });

  it('chặn xóa chiến dịch không phải DRAFT và chặn hủy chiến dịch không phải SCHEDULED', async () => {
    const queryRepo = {
      findEntityById: vi
        .fn()
        .mockResolvedValue(makeCampaignEntity({ status: 'COMPLETED' })),
    };
    const commandRepo = { deleteById: vi.fn(), markCancelled: vi.fn() };
    const scheduler = { refreshSchedule: vi.fn() };

    const deleteUseCase = new DeleteEmailCampaignUseCase(
      queryRepo as never,
      commandRepo as never,
    );
    await expect(deleteUseCase.execute('camp-1')).rejects.toThrow(
      BadRequestException,
    );

    const cancelUseCase = new CancelEmailCampaignUseCase(
      queryRepo as never,
      commandRepo as never,
      scheduler as never,
    );
    await expect(cancelUseCase.execute('camp-1', {})).rejects.toThrow(
      BadRequestException,
    );
  });

  it('gửi email thử nghiệm gắn tiền tố [TEST] và thay thế biến {{fullName}} an toàn', async () => {
    const queryRepo = {
      findEntityById: vi.fn().mockResolvedValue(makeCampaignEntity()),
    };
    const mailService = {
      sendMail: vi.fn().mockResolvedValue({
        provider: 'console',
        messageId: 'console-123',
      }),
    };

    const useCase = new SendTestEmailCampaignUseCase(
      queryRepo as never,
      mailService as never,
    );

    const result = await useCase.execute(
      'camp-1',
      { toEmail: 'Teacher@Example.com' },
      'Nguyễn Văn A',
    );

    expect(result.toEmail).toBe('teacher@example.com');
    expect(result.subject).toBe('[TEST] Xin chào Nguyễn Văn A - Đặc sản Tết');
    expect(mailService.sendMail).toHaveBeenCalledTimes(1);

    const escaped = buildSeasonalCampaignEmailContent({
      campaign: makeCampaignEntity({
        bodyText:
          '## Ưu đãi mùa vụ\nChào **{{fullName}}** <script>alert(1)</script>\n- Đặc sản *Tây Bắc*\n- [Xem thêm](https://ocop.vn) và [XSS](javascript:alert(1))',
      }),
      recipientName: 'Khách <VIP>',
    });
    expect(escaped.html).not.toContain('<script>');
    expect(escaped.html).not.toContain('javascript:');
    expect(escaped.html).toContain('Khách &lt;VIP&gt;');
    expect(escaped.html).toContain('<strong');
    expect(escaped.html).toContain('<em>Tây Bắc</em>');
    expect(escaped.html).toContain('<ul');
    expect(escaped.html).toContain('href="https://ocop.vn"');
  });

  it('trả 404 khi gửi thử trên chiến dịch không tồn tại', async () => {
    const queryRepo = { findEntityById: vi.fn().mockResolvedValue(null) };
    const mailService = { sendMail: vi.fn() };
    const useCase = new SendTestEmailCampaignUseCase(
      queryRepo as never,
      mailService as never,
    );

    await expect(
      useCase.execute('missing-id', { toEmail: 'a@b.com' }, 'Admin'),
    ).rejects.toThrow(NotFoundException);
  });
});

