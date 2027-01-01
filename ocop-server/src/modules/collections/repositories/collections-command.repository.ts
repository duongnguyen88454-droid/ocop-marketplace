import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { Product } from '../../products/entities/product.entity.js';
import type { ReviewCollectionProductDto } from '../dto/review-collection-product.dto.js';
import { CollectionProduct } from '../entities/collection-product.entity.js';
import { Collection } from '../entities/collection.entity.js';
import type {
  CollectionLayoutConfig,
  CollectionSubmissionItem,
  DeletedCollectionResult,
} from '../interfaces/collection.interface.js';
import type {
  CreateCollectionInput,
  EligibilityRawRow,
  UpdateCollectionInput,
} from '../interfaces/collections-repository.interface.js';
import { CollectionsQueryRepository } from './collections-query.repository.js';

/**
 * Repository chuyên trách các thao tác GHI (Command) cho phân hệ Chiến dịch / Bộ sưu tập (`collections`, `collection_products`).
 * Đảm bảo tính nhất quán dữ liệu bằng Transaction & khóa `pessimistic_read`, kiểm tra đủ 6 tiêu chí đăng ký sản phẩm,
 * quy tắc khóa sản phẩm `PENDING`/`APPROVED` và quy tắc chặn HTX tự rút khi chiến dịch đang `LIVE`.
 */
@Injectable()
export class CollectionsCommandRepository {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Collection)
    private readonly collectionRepo: Repository<Collection>,
    private readonly queryRepo: CollectionsQueryRepository,
  ) {}

  // Tạo mới bản ghi chiến dịch (hỗ trợ cả Nháp isActive = false lẫn kích hoạt ngay isActive = true)
  async create(input: CreateCollectionInput): Promise<Collection> {
    const entity = this.collectionRepo.create(input);
    return this.collectionRepo.save(entity);
  }

  // Cập nhật các trường cho phép sửa của chiến dịch (trả 404 nếu không tìm thấy)
  async update(id: string, patch: UpdateCollectionInput): Promise<Collection> {
    const existing = await this.collectionRepo.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException({
        code: 'COLLECTION_NOT_FOUND',
        message: 'Không tìm thấy chiến dịch',
      });
    }

    if (patch.title !== undefined) existing.title = patch.title;
    if (patch.description !== undefined) existing.description = patch.description;
    if (patch.bannerUrl !== undefined) existing.bannerUrl = patch.bannerUrl;
    if (patch.seasonTag !== undefined) existing.seasonTag = patch.seasonTag;
    if (patch.priority !== undefined) existing.priority = patch.priority;
    if (patch.registrationStart !== undefined) {
      existing.registrationStart = patch.registrationStart;
    }
    if (patch.registrationDeadline !== undefined) {
      existing.registrationDeadline = patch.registrationDeadline;
    }
    if (patch.startDate !== undefined) existing.startDate = patch.startDate;
    if (patch.endDate !== undefined) existing.endDate = patch.endDate;
    if (patch.maxProductsPerCoop !== undefined) {
      existing.maxProductsPerCoop = patch.maxProductsPerCoop;
    }
    if (patch.minOcopStar !== undefined) existing.minOcopStar = patch.minOcopStar;
    if (patch.minAvailableStock !== undefined) {
      existing.minAvailableStock = patch.minAvailableStock;
    }
    if (patch.isActive !== undefined) existing.isActive = patch.isActive;
    if (patch.showOnHero !== undefined) existing.showOnHero = patch.showOnHero;
    if (patch.publishedAt !== undefined) existing.publishedAt = patch.publishedAt;

    return this.collectionRepo.save(existing);
  }

  /**
   * Xóa chiến dịch Nháp trong Transaction có khóa `pessimistic_write` (FOR UPDATE):
   * - Không tồn tại -> 404.
   * - Đã từng mở kích hoạt (`publishedAt !== null`) hoặc đã phát sinh đăng ký sản phẩm -> 409.
   */
  async deleteDraftInTransaction(
    collectionId: string,
  ): Promise<DeletedCollectionResult> {
    await this.dataSource.transaction(async (manager) => {
      // Bước 1: Khóa ghi trên dòng chiến dịch để tránh HTX kịp nộp sản phẩm song song
      const collection = await manager.findOne(Collection, {
        where: { id: collectionId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!collection) {
        throw new NotFoundException({
          code: 'COLLECTION_NOT_FOUND',
          message: 'Không tìm thấy chiến dịch',
        });
      }

      // Bước 2: Chặn xóa nếu chiến dịch đã từng kích hoạt (409 -> yêu cầu tắt thay vì xóa)
      if (collection.publishedAt !== null || collection.isActive) {
        throw new ConflictException({
          code: 'COLLECTION_NOT_DELETABLE',
          message:
            'Chỉ có thể xóa chiến dịch ở trạng thái Nháp; chiến dịch đã mở vui lòng tạm tắt',
        });
      }

      // Bước 3: Chặn xóa nếu đã có bản ghi đăng ký sản phẩm gắn với chiến dịch (409)
      const submissionCount = await manager.count(CollectionProduct, {
        where: { collectionId },
      });
      if (submissionCount > 0) {
        throw new ConflictException({
          code: 'COLLECTION_HAS_SUBMISSIONS',
          message:
            'Không thể xóa chiến dịch đã có lịch sử đăng ký sản phẩm từ Hợp tác xã',
        });
      }

      // Bước 4: Xóa bản ghi chiến dịch Nháp
      await manager.delete(Collection, { id: collectionId });
    });

    return { id: collectionId, deleted: true };
  }

  /**
   * HTX đăng ký danh sách sản phẩm tham gia chiến dịch trong Transaction có khóa `pessimistic_read`.
   * Kiểm tra đủ 6 tiêu chí hợp lệ (sở hữu HTX, sản phẩm active, sao OCOP, hạn chứng nhận OCOP >= endDate,
   * tồn kho khả dụng >= max(minAvailableStock, MOQ), không trùng PENDING/APPROVED & không vượt hạn mức `maxProductsPerCoop`).
   * Sản phẩm sau khi nộp chuyển sang `PENDING` và tự động bị KHÓA chỉnh sửa cho đến khi rút/bị từ chối hoặc chiến dịch kết thúc.
   */
  async submitProductsInTransaction(
    collectionId: string,
    coopId: string,
    productIds: string[],
  ): Promise<CollectionSubmissionItem[]> {
    const uniqueIds = Array.from(new Set(productIds));

    await this.dataSource.transaction(async (manager) => {
      // Bước 1: Khóa đọc `pessimistic_read` (FOR SHARE) trên dòng chiến dịch để tránh Admin sửa/tắt chiến dịch giữa chừng
      // và giữ nhất quán kiểm tra khung giờ mở đăng ký + hạn mức sản phẩm trong cùng Transaction
      const collection = await manager.findOne(Collection, {
        where: { id: collectionId },
        lock: { mode: 'pessimistic_read' },
      });
      if (!collection) {
        throw new NotFoundException({
          code: 'COLLECTION_NOT_FOUND',
          message: 'Không tìm thấy chiến dịch',
        });
      }

      // Bước 2: Kiểm tra chiến dịch đang bật và nằm trong khung giờ mở đăng ký [registrationStart, registrationDeadline] (vi phạm -> 409)
      const now = new Date();
      if (
        !collection.isActive ||
        now < collection.registrationStart ||
        now > collection.registrationDeadline
      ) {
        throw new ConflictException({
          code: 'REGISTRATION_CLOSED',
          message: 'Chiến dịch hiện không trong thời gian mở đăng ký',
        });
      }

      // Bước 3: Lấy các sản phẩm HTX đã nộp vào chiến dịch này để kiểm tra trùng lặp PENDING/APPROVED và hạn mức (quota)
      const existingCoopSubmissions = (await manager.query(
        `
        SELECT cp.product_id, cp.status
        FROM collection_products cp
        INNER JOIN products p ON p.id = cp.product_id
        WHERE cp.collection_id = $1 AND p.coop_id = $2
        `,
        [collectionId, coopId],
      )) as Array<{ product_id: string; status: string }>;

      const activeSubmittedIds = new Set(
        existingCoopSubmissions
          .filter((r) => r.status === 'PENDING' || r.status === 'APPROVED')
          .map((r) => r.product_id),
      );

      // Chặn nộp trùng sản phẩm đang ở trạng thái PENDING hoặc APPROVED (409)
      for (const pid of uniqueIds) {
        if (activeSubmittedIds.has(pid)) {
          throw new ConflictException({
            code: 'ALREADY_SUBMITTED',
            message: 'Sản phẩm đã được đăng ký vào chiến dịch này rồi',
          });
        }
      }

      // Tiêu chí 1/6 (hạn mức HTX): tổng sản phẩm đang hoạt động + số lượng nộp thêm không vượt maxProductsPerCoop (409)
      if (
        activeSubmittedIds.size + uniqueIds.length >
        collection.maxProductsPerCoop
      ) {
        throw new ConflictException({
          code: 'COOP_QUOTA_EXCEEDED',
          message: `Mỗi hợp tác xã chỉ được đăng ký tối đa ${collection.maxProductsPerCoop} sản phẩm cho chiến dịch này`,
        });
      }

      // Bước 4: Truy vấn thông tin sản phẩm, hạn chứng nhận OCOP APPROVED muộn nhất, tồn kho còn hạn và MOQ
      const rows = (await manager.query(
        `
        SELECT
          p.id AS product_id,
          p.name AS product_name,
          p.coop_id,
          p.is_active,
          p.ocop_star,
          (
            SELECT MAX(oc.expiry_date)::text
            FROM ocop_certificates oc
            WHERE oc.product_id = p.id
              AND oc.status = $2
          ) AS latest_approved_expiry,
          COALESCE(
            (
              SELECT SUM(pb.remaining_qty)
              FROM product_batches pb
              WHERE pb.product_id = p.id
                AND pb.remaining_qty > 0
                AND pb.expiry_date >= CURRENT_DATE
            ),
            0
          ) AS available_stock,
          (SELECT MIN(wt.min_quantity) FROM wholesale_tiers wt WHERE wt.product_id = p.id) AS moq
        FROM products p
        WHERE p.id = ANY($1::uuid[])
        `,
        [uniqueIds, ApprovalStatus.APPROVED],
      )) as EligibilityRawRow[];

      // Nếu thiếu bất kỳ productId nào trong DB -> trả 404
      if (rows.length !== uniqueIds.length) {
        throw new NotFoundException({
          code: 'PRODUCT_NOT_FOUND',
          message: 'Một hoặc nhiều sản phẩm không tồn tại',
        });
      }

      // Bước 5: Kiểm tra 5 tiêu chí còn lại trên từng sản phẩm (sở hữu, active, sao OCOP, hạn OCOP, tồn kho >= MOQ)
      const collectionEndDateStr = collection.endDate.toISOString().slice(0, 10);

      for (const row of rows) {
        this.assertProductEligibility(row, coopId, collection, collectionEndDateStr);
      }

      // Bước 6: Upsert hàng loạt vào bảng collection_products với trạng thái PENDING (1 lệnh batch save thay vì N lệnh trong vòng lặp)
      const existingRows = await manager.find(CollectionProduct, {
        where: { collectionId, productId: In(uniqueIds) },
      });
      const existingMap = new Map(existingRows.map((r) => [r.productId, r]));

      const entitiesToSave: CollectionProduct[] = uniqueIds.map((pid) => {
        const prev = existingMap.get(pid);
        if (prev) {
          prev.status = 'PENDING';
          prev.rejectReason = null;
          prev.reviewedBy = null;
          prev.reviewedAt = null;
          prev.submittedAt = now;
          return prev;
        }
        return manager.create(CollectionProduct, {
          collectionId,
          productId: pid,
          status: 'PENDING',
          sortOrder: 0,
          rejectReason: null,
        });
      });

      if (entitiesToSave.length > 0) {
        await manager.save(CollectionProduct, entitiesToSave);
      }
    });

    return this.queryRepo.findSubmissionsByIds(collectionId, uniqueIds);
  }

  /**
   * HTX rút sản phẩm khỏi chiến dịch trong Transaction:
   * - `PENDING`: rút bất kỳ lúc nào (tự động mở khóa chỉnh sửa sản phẩm).
   * - `APPROVED`: chỉ cho rút trước `startDate`; khi chiến dịch đang `LIVE` (`now >= startDate`) sẽ chặn `409` và yêu cầu liên hệ Admin.
   */
  async withdrawProduct(
    collectionId: string,
    coopId: string,
    productId: string,
  ): Promise<CollectionSubmissionItem> {
    await this.dataSource.transaction(async (manager) => {
      // Bước 1: Kiểm tra chiến dịch tồn tại (404 nếu không có)
      const collection = await manager.findOne(Collection, {
        where: { id: collectionId },
      });
      if (!collection) {
        throw new NotFoundException({
          code: 'COLLECTION_NOT_FOUND',
          message: 'Không tìm thấy chiến dịch',
        });
      }

      // Bước 2: Kiểm tra quyền sở hữu sản phẩm thuộc đúng HTX đang đăng nhập (403 nếu không đúng)
      const product = await manager.findOne(Product, {
        where: { id: productId },
      });
      if (!product || product.coopId !== coopId) {
        throw new ForbiddenException({
          code: 'PRODUCT_FORBIDDEN',
          message: 'Bạn không có quyền thao tác trên sản phẩm này',
        });
      }

      // Bước 3: Tìm bản ghi đăng ký đang hoạt động (chỉ cho rút khi đang PENDING hoặc APPROVED; ngược lại trả 404)
      const submission = await manager.findOne(CollectionProduct, {
        where: { collectionId, productId },
      });
      if (
        !submission ||
        (submission.status !== 'PENDING' && submission.status !== 'APPROVED')
      ) {
        throw new NotFoundException({
          code: 'SUBMISSION_NOT_FOUND',
          message: 'Không tìm thấy đăng ký sản phẩm đang hoạt động trong chiến dịch',
        });
      }

      // Bước 4: Quy tắc chặn tự rút khi chiến dịch đã LIVE (APPROVED + now >= startDate -> 409)
      const now = new Date();
      if (submission.status === 'APPROVED' && now >= collection.startDate) {
        throw new ConflictException({
          code: 'COLLECTION_ALREADY_LIVE',
          message:
            'Chiến dịch đang diễn ra nên không thể tự rút sản phẩm đã được duyệt',
        });
      }

      // Bước 5: Chuyển trạng thái sang WITHDRAWN (giải phóng khóa chỉnh sửa sản phẩm)
      submission.status = 'WITHDRAWN';
      submission.rejectReason = null;
      await manager.save(CollectionProduct, submission);
    });

    const updated = await this.queryRepo.getSubmissionItem(
      collectionId,
      productId,
    );
    if (!updated) {
      throw new NotFoundException({
        code: 'SUBMISSION_NOT_FOUND',
        message: 'Không tìm thấy bản ghi đăng ký sau khi rút',
      });
    }
    return updated;
  }

  /**
   * Admin duyệt (`APPROVE`) hoặc từ chối (`REJECT`) sản phẩm HTX nộp vào chiến dịch trong Transaction.
   * Khi `REJECT` bắt buộc có lý do (`400`) và mở khóa chỉnh sửa sản phẩm; khi `APPROVE` kiểm tra lại toàn bộ điều kiện tại thời điểm duyệt.
   */
  async reviewProduct(
    collectionId: string,
    productId: string,
    adminUserId: string,
    dto: ReviewCollectionProductDto,
  ): Promise<CollectionSubmissionItem> {
    await this.dataSource.transaction(async (manager) => {
      // Bước 1: Kiểm tra chiến dịch và bản ghi đăng ký tồn tại (404 nếu thiếu)
      const collection = await manager.findOne(Collection, {
        where: { id: collectionId },
      });
      if (!collection) {
        throw new NotFoundException({
          code: 'COLLECTION_NOT_FOUND',
          message: 'Không tìm thấy chiến dịch',
        });
      }

      const submission = await manager.findOne(CollectionProduct, {
        where: { collectionId, productId },
      });
      if (!submission) {
        throw new NotFoundException({
          code: 'SUBMISSION_NOT_FOUND',
          message: 'Không tìm thấy sản phẩm đăng ký trong chiến dịch',
        });
      }

      // Bước 1b: Chặn kiểm duyệt lại sản phẩm mà HTX đã tự rút khỏi chiến dịch (409)
      if (submission.status === 'WITHDRAWN') {
        throw new ConflictException({
          code: 'SUBMISSION_ALREADY_WITHDRAWN',
          message:
            'Hợp tác xã đã rút sản phẩm này khỏi chiến dịch nên không thể kiểm duyệt',
        });
      }

      // Bước 2a: Nhánh REJECT -> bắt buộc có rejectReason (400), chuyển REJECTED để mở khóa sản phẩm
      if (dto.action === 'REJECT') {
        const reason = dto.rejectReason?.trim();
        if (!reason) {
          throw new BadRequestException({
            code: 'REJECT_REASON_REQUIRED',
            message: 'Vui lòng nhập lý do từ chối sản phẩm',
          });
        }
        submission.status = 'REJECTED';
        submission.rejectReason = reason;
        submission.reviewedBy = adminUserId;
        submission.reviewedAt = new Date();
        await manager.save(CollectionProduct, submission);
        return;
      }

      // Bước 2b: Nhánh APPROVE -> kiểm tra lại điều kiện active, sao OCOP, hạn chứng nhận OCOP và tồn kho tại thời điểm duyệt
      const rows = (await manager.query(
        `
        SELECT
          p.id AS product_id,
          p.name AS product_name,
          p.coop_id,
          p.is_active,
          p.ocop_star,
          (
            SELECT MAX(oc.expiry_date)::text
            FROM ocop_certificates oc
            WHERE oc.product_id = p.id
              AND oc.status = $2
          ) AS latest_approved_expiry,
          COALESCE(
            (
              SELECT SUM(pb.remaining_qty)
              FROM product_batches pb
              WHERE pb.product_id = p.id
                AND pb.remaining_qty > 0
                AND pb.expiry_date >= CURRENT_DATE
            ),
            0
          ) AS available_stock,
          (SELECT MIN(wt.min_quantity) FROM wholesale_tiers wt WHERE wt.product_id = p.id) AS moq
        FROM products p
        WHERE p.id = $1
        LIMIT 1
        `,
        [productId, ApprovalStatus.APPROVED],
      )) as EligibilityRawRow[];

      const row = rows[0];
      if (!row) {
        throw new NotFoundException({
          code: 'PRODUCT_NOT_FOUND',
          message: 'Không tìm thấy sản phẩm',
        });
      }

      // Bước 3: Xác thực lại tiêu chí đủ điều kiện và lưu trạng thái APPROVED (giữ khóa chỉnh sửa sản phẩm đến hết endDate)
      const collectionEndDateStr = collection.endDate.toISOString().slice(0, 10);
      this.assertProductEligibility(row, row.coop_id, collection, collectionEndDateStr);

      submission.status = 'APPROVED';
      submission.rejectReason = null;
      if (dto.sortOrder !== undefined) {
        submission.sortOrder = dto.sortOrder;
      }
      submission.reviewedBy = adminUserId;
      submission.reviewedAt = new Date();
      await manager.save(CollectionProduct, submission);
    });

    const updated = await this.queryRepo.getSubmissionItem(
      collectionId,
      productId,
    );
    if (!updated) {
      throw new NotFoundException({
        code: 'SUBMISSION_NOT_FOUND',
        message: 'Không tìm thấy bản ghi đăng ký sau khi duyệt',
      });
    }
    return updated;
  }

  // Hàm helper kiểm tra 5 tiêu chí trên từng sản phẩm (kết hợp cùng tiêu chí hạn mức HTX ở trên tạo thành đủ 6 tiêu chí)
  private assertProductEligibility(
    row: EligibilityRawRow,
    expectedCoopId: string,
    collection: Collection,
    collectionEndDateStr: string,
  ): void {
    // Tiêu chí 2/6: Sản phẩm phải thuộc đúng HTX đang thao tác (403)
    if (row.coop_id !== expectedCoopId) {
      throw new ForbiddenException({
        code: 'PRODUCT_FORBIDDEN',
        message: `Sản phẩm "${row.product_name}" không thuộc hợp tác xã của bạn`,
      });
    }

    // Tiêu chí 3/6: Sản phẩm phải đang hiển thị kinh doanh (is_active = true; 400)
    if (!row.is_active) {
      throw new BadRequestException({
        code: 'PRODUCT_INACTIVE',
        message: `Sản phẩm "${row.product_name}" hiện đang tạm ẩn, không thể tham gia chiến dịch`,
      });
    }

    // Tiêu chí 4/6: Số sao OCOP đạt ngưỡng minOcopStar của chiến dịch nếu có cấu hình (400)
    const star = row.ocop_star ?? 0;
    if (collection.minOcopStar !== null && star < collection.minOcopStar) {
      throw new BadRequestException({
        code: 'OCOP_STAR_TOO_LOW',
        message: `Sản phẩm "${row.product_name}" (${star} sao) chưa đạt tối thiểu ${collection.minOcopStar} sao OCOP`,
      });
    }

    // Tiêu chí 5/6: Có chứng nhận OCOP APPROVED còn hiệu lực ít nhất đến hết ngày kết thúc chiến dịch (400)
    if (
      !row.latest_approved_expiry ||
      row.latest_approved_expiry < collectionEndDateStr
    ) {
      throw new BadRequestException({
        code: 'OCOP_EXPIRES_BEFORE_COLLECTION_END',
        message: `Chứng nhận OCOP của "${row.product_name}" không còn hiệu lực đến hết ngày kết thúc chiến dịch`,
      });
    }

    // Tiêu chí 6/6: Tồn kho khả dụng (lô chưa hết hạn) phải >= max(minAvailableStock, MOQ) (400)
    const availableStock = Number(row.available_stock ?? 0);
    const moq = Number(row.moq ?? 1);
    const requiredStock = Math.max(collection.minAvailableStock ?? 0, moq);
    if (availableStock < requiredStock) {
      throw new BadRequestException({
        code: 'INSUFFICIENT_STOCK',
        message: `Tồn kho khả dụng của "${row.product_name}" (${availableStock}) chưa đạt mức tối thiểu (${requiredStock})`,
      });
    }
  }

  /**
   * Admin cập nhật hàng loạt thứ tự hiển thị (`sort_order`) cho các sản phẩm đã APPROVED trong 1 chiến dịch
   * (sản phẩm đứng ở vị trí 0, 1, 2 sẽ hiển thị ở khu Tiêu điểm trên trang sự kiện).
   */
  async reorderApprovedProducts(
    collectionId: string,
    productIds: string[],
  ): Promise<CollectionSubmissionItem[]> {
    const uniqueIds = Array.from(new Set(productIds));

    await this.dataSource.transaction(async (manager) => {
      // Bước 1: Kiểm tra chiến dịch tồn tại (không có -> 404)
      const collection = await manager.findOne(Collection, {
        where: { id: collectionId },
      });
      if (!collection) {
        throw new NotFoundException({
          code: 'COLLECTION_NOT_FOUND',
          message: 'Không tìm thấy chiến dịch',
        });
      }

      // Bước 2: Tải các bản ghi APPROVED cần sắp xếp trong chiến dịch
      const approvedRows = await manager.find(CollectionProduct, {
        where: {
          collectionId,
          status: 'APPROVED',
          productId: In(uniqueIds),
        },
      });
      const rowByProductId = new Map(approvedRows.map((r) => [r.productId, r]));

      // Bước 3: Gán lại `sortOrder` theo đúng chỉ số trong mảng Admin gửi lên và lưu 1 lượt batch save
      const toSave: CollectionProduct[] = [];
      for (let index = 0; index < uniqueIds.length; index += 1) {
        const row = rowByProductId.get(uniqueIds[index]);
        if (row) {
          row.sortOrder = index;
          toSave.push(row);
        }
      }

      if (toSave.length > 0) {
        await manager.save(CollectionProduct, toSave);
      }
    });

    return this.queryRepo.listSubmissions(collectionId, 'APPROVED');
  }

  /**
   * Admin lưu JSON bố cục trang sự kiện (`collections.layout_config`) và đồng bộ `sort_order` các sản phẩm đã duyệt
   * trong cùng 1 DB Transaction (`pessimistic_write` khóa ghi tránh 2 Admin ghi đè lẫn nhau).
   */
  async saveLayoutInTransaction(
    collectionId: string,
    layoutConfig: CollectionLayoutConfig | null,
    productIds?: string[],
  ): Promise<Collection> {
    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Khóa ghi bản ghi chiến dịch (404 nếu không tồn tại)
      const collection = await manager.findOne(Collection, {
        where: { id: collectionId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!collection) {
        throw new NotFoundException({
          code: 'COLLECTION_NOT_FOUND',
          message: 'Không tìm thấy chiến dịch',
        });
      }

      // Bước 2: Chặn sửa bố cục khi chiến dịch đã kết thúc (ENDED -> 409)
      if (collection.isActive && new Date() >= collection.endDate) {
        throw new ConflictException({
          code: 'COLLECTION_ALREADY_ENDED',
          message: 'Chiến dịch đã kết thúc nên không thể chỉnh sửa bố cục trang',
        });
      }

      // Bước 3: Lưu cột layout_config (JSONB)
      collection.layoutConfig = layoutConfig;
      const saved = await manager.save(Collection, collection);

      // Bước 4: Nếu có gửi kèm danh sách productIds -> đồng bộ luôn sort_order cho các SP đã APPROVED
      if (productIds && productIds.length > 0) {
        const uniqueIds = Array.from(new Set(productIds));
        const approvedRows = await manager.find(CollectionProduct, {
          where: {
            collectionId,
            status: 'APPROVED',
            productId: In(uniqueIds),
          },
        });
        const rowByProductId = new Map(
          approvedRows.map((r) => [r.productId, r]),
        );

        const toSave: CollectionProduct[] = [];
        for (let index = 0; index < uniqueIds.length; index += 1) {
          const row = rowByProductId.get(uniqueIds[index]);
          if (row) {
            row.sortOrder = index;
            toSave.push(row);
          }
        }
        if (toSave.length > 0) {
          await manager.save(CollectionProduct, toSave);
        }
      }

      return saved;
    });
  }
}

