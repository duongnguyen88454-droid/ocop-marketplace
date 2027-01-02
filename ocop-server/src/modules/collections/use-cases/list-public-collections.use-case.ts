import { Injectable } from '@nestjs/common';
import type { PublicCollectionSummary } from '../interfaces/collection.interface.js';
import { CollectionsQueryRepository } from '../repositories/collections-query.repository.js';

/**
 * Use Case: Danh sách bộ sưu tập / chiến dịch đang LIVE trên sàn (`GET /api/v1/collections`).
 */
@Injectable()
export class ListPublicCollectionsUseCase {
  constructor(private readonly queryRepo: CollectionsQueryRepository) {}

  execute(): Promise<PublicCollectionSummary[]> {
    return this.queryRepo.listPublicLive();
  }
}

