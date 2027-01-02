import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CollectionProduct } from '../../collections/entities/collection-product.entity.js';
import { Collection } from '../../collections/entities/collection.entity.js';
import { EmailCampaignRecipient } from '../entities/email-campaign-recipient.entity.js';
import { EmailCampaign } from '../entities/email-campaign.entity.js';
import type {
  AdminEmailCampaignItem,
  EmailCampaignCollectionSummary,
  EmailCampaignStatsSummary,
} from '../interfaces/email-campaign.interface.js';
import type {
  CollectionApprovedCountRawRow,
  EmailCampaignStatsRawRow,
  ListAdminEmailCampaignsParams,
  ListEmailCampaignRecipientsParams,
} from '../interfaces/email-campaigns-repository.interface.js';
import {
  toAdminEmailCampaignItem,
  toEmailCampaignCollectionSummary,
  toEmailCampaignRecipientItem,
  toEmailCampaignStatsSummary,
} from '../mappers/email-campaign.mapper.js';

/**
 * Repository chuyên trách truy vấn ĐỌC (Query) cho phân hệ Chiến dịch Email (`email_campaigns`, `email_campaign_recipients`).
 */
@Injectable()
export class EmailCampaignsQueryRepository {
  constructor(
    @InjectRepository(EmailCampaign)
    private readonly campaignRepo: Repository<EmailCampaign>,
    @InjectRepository(EmailCampaignRecipient)
    private readonly recipientRepo: Repository<EmailCampaignRecipient>,
    @InjectRepository(Collection)
    private readonly collectionRepo: Repository<Collection>,
    @InjectRepository(CollectionProduct)
    private readonly collectionProductRepo: Repository<CollectionProduct>,
  ) {}

  // Tìm bản ghi chiến dịch email theo UUID (kèm quan hệ Bộ sưu tập nếu có)
  findEntityById(id: string): Promise<EmailCampaign | null> {
    return this.campaignRepo.findOne({
      where: { id },
      relations: { collection: true },
    });
  }

  // Tìm chi tiết 1 chiến dịch email đã ánh xạ đầy đủ trạng thái Bộ sưu tập & số sản phẩm đã duyệt
  async findAdminDetailById(
    id: string,
  ): Promise<AdminEmailCampaignItem | null> {
    const entity = await this.findEntityById(id);
    if (!entity) return null;

    const approvedMap = entity.collectionId
      ? await this.getApprovedCountsByCollectionIds([entity.collectionId])
      : new Map<string, number>();

    const collectionSummary = entity.collection
      ? toEmailCampaignCollectionSummary(
          entity.collection,
          approvedMap.get(entity.collection.id) ?? 0,
        )
      : null;

    return toAdminEmailCampaignItem(entity, collectionSummary);
  }

  // Tìm thông tin Bộ sưu tập mùa vụ kèm số lượng sản phẩm đã duyệt để kiểm tra ràng buộc nghiệp vụ
  async findCollectionSummaryById(
    collectionId: string,
  ): Promise<EmailCampaignCollectionSummary | null> {
    const collection = await this.collectionRepo.findOne({
      where: { id: collectionId },
    });
    if (!collection) return null;

    const approvedMap = await this.getApprovedCountsByCollectionIds([
      collection.id,
    ]);
    return toEmailCampaignCollectionSummary(
      collection,
      approvedMap.get(collection.id) ?? 0,
    );
  }

  // Tìm mốc hẹn giờ gần nhất tiếp theo để bộ hẹn giờ động (SchedulerRegistry) đặt đúng 1 timer duy nhất
  async findNextScheduledCampaign(): Promise<EmailCampaign | null> {
    return this.campaignRepo
      .createQueryBuilder('ec')
      .where('ec.status = :status', { status: 'SCHEDULED' })
      .andWhere('ec.scheduledAt IS NOT NULL')
      .orderBy('ec.scheduledAt', 'ASC')
      .getOne();
  }

  // Tìm các chiến dịch SCHEDULED đã đến hoặc quá giờ hẹn (scheduledAt <= now)
  async findDueScheduledCampaigns(now: Date): Promise<EmailCampaign[]> {
    return this.campaignRepo
      .createQueryBuilder('ec')
      .leftJoinAndSelect('ec.collection', 'col')
      .where('ec.status = :status', { status: 'SCHEDULED' })
      .andWhere('ec.scheduledAt IS NOT NULL')
      .andWhere('ec.scheduledAt <= :now', { now })
      .orderBy('ec.scheduledAt', 'ASC')
      .getMany();
  }

  // Tìm các chiến dịch đang ở trạng thái SENDING (phục vụ gửi tiếp theo lô hoặc phục hồi sau restart)
  async findActiveSendingCampaigns(): Promise<EmailCampaign[]> {
    return this.campaignRepo.find({
      where: { status: 'SENDING' },
      relations: { collection: true },
      order: { createdAt: 'ASC' },
    });
  }

  // Lấy 1 lô tối đa `limit` người nhận đang chờ gửi (PENDING) của chiến dịch
  async findPendingRecipientsBatch(
    campaignId: string,
    limit: number,
  ): Promise<EmailCampaignRecipient[]> {
    return this.recipientRepo.find({
      where: { campaignId, status: 'PENDING' },
      order: { createdAt: 'ASC' },
      take: limit,
    });
  }

  // Lấy bộ đếm thống kê theo từng trạng thái chiến dịch
  async getStatsSummary(): Promise<EmailCampaignStatsSummary> {
    const rows = (await this.campaignRepo.manager.query(`
      SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE status = 'DRAFT') AS draft,
        COUNT(*) FILTER (WHERE status = 'SCHEDULED') AS scheduled,
        COUNT(*) FILTER (WHERE status = 'SENDING') AS sending,
        COUNT(*) FILTER (WHERE status = 'COMPLETED') AS completed,
        COUNT(*) FILTER (WHERE status = 'CANCELLED') AS cancelled
      FROM email_campaigns
    `)) as EmailCampaignStatsRawRow[];

    return toEmailCampaignStatsSummary(rows[0]);
  }

  // Truy vấn danh sách phân trang chiến dịch email quản trị (hỗ trợ lọc trạng thái, từ khóa và bộ sưu tập)
  async findAdminList(params: ListAdminEmailCampaignsParams): Promise<{
    items: AdminEmailCampaignItem[];
    total: number;
  }> {
    const qb = this.campaignRepo
      .createQueryBuilder('ec')
      .leftJoinAndSelect('ec.collection', 'col')
      .orderBy('ec.createdAt', 'DESC');

    if (params.status) {
      qb.andWhere('ec.status = :status', { status: params.status });
    }
    if (params.collectionId) {
      qb.andWhere('ec.collectionId = :collectionId', {
        collectionId: params.collectionId,
      });
    }
    if (params.search?.trim()) {
      const keyword = `%${params.search.trim().toLowerCase()}%`;
      qb.andWhere(
        "(LOWER(ec.subject) LIKE :keyword OR LOWER(ec.headline) LIKE :keyword OR LOWER(COALESCE(col.title, '')) LIKE :keyword)",
        { keyword },
      );
    }

    const offset = (params.page - 1) * params.limit;
    const [entities, total] = await qb
      .skip(offset)
      .take(params.limit)
      .getManyAndCount();

    const collectionIds = Array.from(
      new Set(
        entities
          .map((item) => item.collectionId)
          .filter((id): id is string => Boolean(id)),
      ),
    );
    const approvedMap =
      await this.getApprovedCountsByCollectionIds(collectionIds);

    const items = entities.map((entity) => {
      const collectionSummary = entity.collection
        ? toEmailCampaignCollectionSummary(
            entity.collection,
            approvedMap.get(entity.collection.id) ?? 0,
          )
        : null;
      return toAdminEmailCampaignItem(entity, collectionSummary);
    });

    return { items, total };
  }

  // Truy vấn danh sách phân trang lịch sử gửi từng Buyer của 1 chiến dịch
  async findRecipientsByCampaign(params: ListEmailCampaignRecipientsParams) {
    const qb = this.recipientRepo
      .createQueryBuilder('r')
      .where('r.campaignId = :campaignId', { campaignId: params.campaignId })
      .orderBy('r.createdAt', 'ASC');

    if (params.status) {
      qb.andWhere('r.status = :status', { status: params.status });
    }
    if (params.search?.trim()) {
      const keyword = `%${params.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(r.email) LIKE :keyword OR LOWER(r.recipientName) LIKE :keyword)',
        { keyword },
      );
    }

    const offset = (params.page - 1) * params.limit;
    const [rows, total] = await qb
      .skip(offset)
      .take(params.limit)
      .getManyAndCount();

    return {
      items: rows.map(toEmailCampaignRecipientItem),
      total,
    };
  }

  // Đếm gom số sản phẩm APPROVED theo danh sách collectionIds (tránh N+1 query)
  private async getApprovedCountsByCollectionIds(
    collectionIds: string[],
  ): Promise<Map<string, number>> {
    const map = new Map<string, number>();
    if (collectionIds.length === 0) return map;

    const rows = (await this.collectionProductRepo.manager.query(
      `
      SELECT
        cp.collection_id,
        COUNT(*) AS approved_count
      FROM collection_products cp
      WHERE cp.collection_id = ANY($1::uuid[])
        AND cp.status = 'APPROVED'
      GROUP BY cp.collection_id
      `,
      [collectionIds],
    )) as CollectionApprovedCountRawRow[];

    for (const row of rows) {
      map.set(row.collection_id, Number(row.approved_count ?? 0));
    }
    return map;
  }
}

