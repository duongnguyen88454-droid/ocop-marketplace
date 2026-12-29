import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { StoryProduct } from '../entities/story-product.entity.js';
import { Story } from '../entities/story.entity.js';
import { slugifyVietnamese } from '../utils/story-content.util.js';

/**
 * Repository thao tác ghi và kiểm tra ràng buộc nghiệp vụ cho `stories` & `story_products`.
 */
@Injectable()
export class StoriesRepository {
  constructor(
    @InjectRepository(Story)
    private readonly storyRepo: Repository<Story>,
    @InjectRepository(StoryProduct)
    private readonly storyProductRepo: Repository<StoryProduct>,
    @InjectRepository(Cooperative)
    private readonly cooperativeRepo: Repository<Cooperative>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  findById(id: string): Promise<Story | null> {
    return this.storyRepo.findOne({
      where: { id },
      relations: { cooperative: true, storyProducts: true },
    });
  }

  async existsBySlug(slug: string, excludeStoryId?: string): Promise<boolean> {
    const qb = this.storyRepo
      .createQueryBuilder('s')
      .where('s.slug = :slug', { slug });
    if (excludeStoryId) {
      qb.andWhere('s.id != :excludeStoryId', { excludeStoryId });
    }
    const count = await qb.getCount();
    return count > 0;
  }

  /**
   * Tự sinh slug duy nhất từ tiêu đề (thêm hậu tố `-2`, `-3`... nếu bị trùng).
   */
  async generateUniqueSlug(
    baseInput: string,
    excludeStoryId?: string,
  ): Promise<string> {
    const base = slugifyVietnamese(baseInput);
    let candidate = base;
    let suffix = 2;
    while (await this.existsBySlug(candidate, excludeStoryId)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    return candidate;
  }

  /**
   * Đếm số yêu cầu đang chờ Admin duyệt của 1 HTX (gồm bài `PENDING` và bài `PUBLISHED` có `pending_payload`).
   */
  async countPendingReviewsByCoop(
    coopId: string,
    excludeStoryId?: string,
  ): Promise<number> {
    const qb = this.storyRepo
      .createQueryBuilder('s')
      .where('s.coop_id = :coopId', { coopId })
      .andWhere('(s.status = :pending OR s.pending_payload IS NOT NULL)', {
        pending: 'PENDING',
      });
    if (excludeStoryId) {
      qb.andWhere('s.id != :excludeStoryId', { excludeStoryId });
    }
    return qb.getCount();
  }

  /**
   * Giải phóng đúng vị trí ghim ưu tiên (`pin_order` 1..3) của HTX nếu bài khác đang giữ vị trí đó.
   */
  async clearPinOrderSlot(
    coopId: string,
    pinOrder: number,
    excludeStoryId?: string,
  ): Promise<void> {
    const qb = this.storyRepo
      .createQueryBuilder()
      .update(Story)
      .set({ isPinned: false, pinOrder: null })
      .where('coop_id = :coopId', { coopId })
      .andWhere('pin_order = :pinOrder', { pinOrder });
    if (excludeStoryId) {
      qb.andWhere('id != :excludeStoryId', { excludeStoryId });
    }
    await qb.execute();
  }

  /**
   * Tìm vị trí ghim trống nhỏ nhất (1 -> 2 -> 3) của HTX; nếu đã đầy cả 3 vị trí thì trả về 1 để thay thế.
   */
  async findNextAvailablePinOrder(
    coopId: string,
    maxSlots: number,
  ): Promise<number> {
    const pinned = await this.storyRepo
      .createQueryBuilder('s')
      .select('s.pin_order', 'pinOrder')
      .where('s.coop_id = :coopId', { coopId })
      .andWhere('s.pin_order IS NOT NULL')
      .getRawMany<{ pinOrder: number | string }>();

    const used = new Set(pinned.map((row) => Number(row.pinOrder)));
    for (let slot = 1; slot <= maxSlots; slot += 1) {
      if (!used.has(slot)) return slot;
    }
    return 1;
  }

  save(story: Story): Promise<Story> {
    return this.storyRepo.save(story);
  }

  create(partial: Partial<Story>): Story {
    return this.storyRepo.create(partial);
  }

  async replaceStoryProducts(
    storyId: string,
    productIds: string[],
  ): Promise<void> {
    await this.storyProductRepo.delete({ storyId });
    const uniqueIds = Array.from(new Set(productIds));
    if (uniqueIds.length === 0) return;

    const rows = uniqueIds.map((productId, index) =>
      this.storyProductRepo.create({
        storyId,
        productId,
        sortOrder: index,
      }),
    );
    await this.storyProductRepo.save(rows);
  }

  findCooperativeByUserId(userId: string): Promise<Cooperative | null> {
    return this.cooperativeRepo.findOne({ where: { userId } });
  }

  /**
   * Kiểm tra toàn bộ `productIds` có tồn tại (và thuộc đúng `coopId` nếu truyền vào) hay không.
   */
  async findValidProducts(
    productIds: string[],
    coopId?: string,
  ): Promise<Product[]> {
    const uniqueIds = Array.from(new Set(productIds));
    if (uniqueIds.length === 0) return [];

    return this.productRepo.find({
      where: coopId ? { id: In(uniqueIds), coopId } : { id: In(uniqueIds) },
    });
  }
}

