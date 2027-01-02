import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Product } from '../../products/entities/product.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import type { UpdateStoryDto } from '../dto/update-story.dto.js';
import { StoryProduct } from '../entities/story-product.entity.js';
import { Story } from '../entities/story.entity.js';
import type { PinnedOrderRawRow } from '../interfaces/stories-repository.interface.js';
import { MAX_PIN_ORDER } from '../interfaces/story.interface.js';
import { slugifyVietnamese } from '../utils/story-content.util.js';

/**
 * Repository chuyên trách thao tác GHI (Command) và kiểm tra ràng buộc nghiệp vụ
 * cho bảng `stories` & `story_products`.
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

  // Lấy chi tiết entity `Story` theo ID kèm quan hệ `cooperative` và danh sách `storyProducts`
  findById(id: string): Promise<Story | null> {
    return this.storyRepo.findOne({
      where: { id },
      relations: { cooperative: true, storyProducts: true },
    });
  }

  // Kiểm tra đường dẫn `slug` đã tồn tại trong DB hay chưa (cho phép loại trừ chính bài viết đang sửa)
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

  // Tự sinh slug không dấu duy nhất chỉ trong 1 lượt SQL (lấy toàn bộ slug cùng tiền tố rồi tìm hậu tố trống trong RAM)
  async generateUniqueSlug(
    baseInput: string,
    excludeStoryId?: string,
  ): Promise<string> {
    // Bước 1: Chuẩn hóa tiêu đề tiếng Việt sang dạng slug cơ sở
    const base = slugifyVietnamese(baseInput);

    // Bước 2: Truy vấn 1 lượt tất cả slug trùng `base` hoặc bắt đầu bằng `base-`
    const qb = this.storyRepo
      .createQueryBuilder('s')
      .select('s.slug', 'slug')
      .where('(s.slug = :base OR s.slug LIKE :prefix)', {
        base,
        prefix: `${base}-%`,
      });
    if (excludeStoryId) {
      qb.andWhere('s.id != :excludeStoryId', { excludeStoryId });
    }

    const existingRows = await qb.getRawMany<{ slug: string }>();
    const usedSlugs = new Set(existingRows.map((row) => row.slug));

    // Bước 3: Chọn ngay `base` nếu chưa trùng; ngược lại tăng hậu tố `-2`, `-3`... trong RAM
    if (!usedSlugs.has(base)) return base;

    let suffix = 2;
    while (usedSlugs.has(`${base}-${suffix}`)) {
      suffix += 1;
    }
    return `${base}-${suffix}`;
  }

  // Đếm số yêu cầu đang chờ Admin duyệt của 1 HTX (gồm bài `PENDING` và bài `PUBLISHED` có `pending_payload`)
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

  // Giải phóng đúng vị trí ghim ưu tiên (`pin_order` 1..3) của HTX nếu bài khác đang giữ vị trí đó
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

  // Tìm vị trí ghim trống nhỏ nhất (1 -> 2 -> 3) của HTX; nếu đã đầy cả 3 vị trí thì trả về 1 để thay thế
  async findNextAvailablePinOrder(
    coopId: string,
    maxSlots: number,
  ): Promise<number> {
    // Bước 1: Lấy danh sách các vị trí ghim đang được sử dụng của HTX
    const pinned = await this.storyRepo
      .createQueryBuilder('s')
      .select('s.pin_order', 'pinOrder')
      .where('s.coop_id = :coopId', { coopId })
      .andWhere('s.pin_order IS NOT NULL')
      .getRawMany<PinnedOrderRawRow>();

    // Bước 2: Duyệt từ 1..maxSlots tìm slot đầu tiên còn trống; nếu đầy hết thì ghi đè slot 1
    const used = new Set(pinned.map((row) => Number(row.pinOrder)));
    for (let slot = 1; slot <= maxSlots; slot += 1) {
      if (!used.has(slot)) return slot;
    }
    return 1;
  }

  // Áp dụng vị trí ghim ưu tiên (#1, #2, #3) cho bài PUBLISHED và tự gỡ slot cũ nếu bị trùng (bài chưa PUBLISHED -> 409)
  async applyPinOrder(
    story: {
      id: string;
      status: string;
      isPinned: boolean;
      pinOrder: number | null;
    },
    coopId: string,
    dto: Pick<UpdateStoryDto, 'pinOrder' | 'isPinned'>,
  ): Promise<void> {
    const wantsUnpin = dto.pinOrder === null || dto.isPinned === false;
    if (wantsUnpin) {
      story.pinOrder = null;
      story.isPinned = false;
      return;
    }

    if (story.status !== 'PUBLISHED') {
      throw new ConflictException(
        'Chỉ có thể ghim câu chuyện đang hiển thị công khai',
      );
    }

    const targetOrder =
      dto.pinOrder ??
      (await this.findNextAvailablePinOrder(coopId, MAX_PIN_ORDER));

    await this.clearPinOrderSlot(coopId, targetOrder, story.id);
    story.pinOrder = targetOrder;
    story.isPinned = true;
  }

  // Lưu (insert/update) entity `Story` xuống DB
  save(story: Story): Promise<Story> {
    return this.storyRepo.save(story);
  }

  // Khởi tạo instance entity `Story` trong bộ nhớ từ dữ liệu một phần
  create(partial: Partial<Story>): Story {
    return this.storyRepo.create(partial);
  }

  // Chèn danh sách sản phẩm đính kèm cho bài viết MỚI TẠO (bỏ qua DELETE thừa vì chưa có dữ liệu cũ)
  async insertStoryProducts(
    storyId: string,
    productIds: string[],
  ): Promise<StoryProduct[]> {
    const uniqueIds = Array.from(new Set(productIds));
    if (uniqueIds.length === 0) return [];

    const rows = uniqueIds.map((productId, index) =>
      this.storyProductRepo.create({
        storyId,
        productId,
        sortOrder: index,
      }),
    );
    return this.storyProductRepo.save(rows);
  }

  // Đồng bộ lại toàn bộ danh sách sản phẩm đính kèm khi SỬA bài viết theo đúng thứ tự `sortOrder`
  async replaceStoryProducts(
    storyId: string,
    productIds: string[],
  ): Promise<StoryProduct[]> {
    // Bước 1: Xóa các liên kết cũ trong bảng trung gian `story_products`
    await this.storyProductRepo.delete({ storyId });

    // Bước 2: Chèn lại danh sách sản phẩm mới
    return this.insertStoryProducts(storyId, productIds);
  }

  // Tìm hồ sơ Hợp tác xã theo `userId` của tài khoản đang đăng nhập
  findCooperativeByUserId(userId: string): Promise<Cooperative | null> {
    return this.cooperativeRepo.findOne({ where: { userId } });
  }

  // Kiểm tra danh sách `productIds` có tồn tại (và thuộc đúng `coopId` nếu truyền vào) hay không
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
