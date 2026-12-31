import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { DataSource, In, QueryFailedError } from 'typeorm';
import {
  AccountStatus,
  ApprovalStatus,
  OrderPaymentStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import { resolveWholesalePricing } from '../../../common/utils/wholesale-price.util.js';
import { ProductBatch } from '../../batches/entities/product-batch.entity.js';
import { CartItem } from '../../cart/entities/cart-item.entity.js';
import { Cart } from '../../cart/entities/cart.entity.js';
import { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { WholesaleTier } from '../../products/entities/wholesale-tier.entity.js';
import { BuyerBusiness } from '../../users/entities/buyer-business.entity.js';
import type { CheckoutPreviewDto } from '../dto/checkout-preview.dto.js';
import type { CreateOrderDto } from '../dto/create-order.dto.js';
import { CheckoutQuote } from '../entities/checkout-quote.entity.js';
import { Order } from '../entities/order.entity.js';
import { SubOrderItem } from '../entities/sub-order-item.entity.js';
import { SubOrder } from '../entities/sub-order.entity.js';
import type {
  CheckoutPreviewResponse,
  CheckoutQuoteSnapshot,
  CheckoutQuotedItemSnapshot,
  CheckoutSubOrderQuoteResponse,
  CheckoutSubOrderSnapshot,
} from '../interfaces/order.interface.js';
import { ShippingCalculator } from '../shipping/shipping.calculator.js';
import { OrdersQueryRepository } from './orders-query.repository.js';

const QUOTE_TTL_MS = 10 * 60 * 1000;

interface RawBatchStockRow {
  productId: string;
  availableStock: string | number;
}

function isValidLatitude(lat: number | null | undefined): lat is number {
  return (
    typeof lat === 'number' && Number.isFinite(lat) && lat >= -90 && lat <= 90
  );
}

function isValidLongitude(lng: number | null | undefined): lng is number {
  return (
    typeof lng === 'number' &&
    Number.isFinite(lng) &&
    lng >= -180 &&
    lng <= 180
  );
}

function isIdempotencyUniqueViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }
  const driverError = error.driverError as
    | { code?: string; constraint?: string }
    | undefined;
  return (
    driverError?.code === '23505' &&
    (!driverError.constraint ||
      driverError.constraint.includes('idempotency_key'))
  );
}

function generateOrderCode(todayVn: string): string {
  const datePart = todayVn.replaceAll('-', '');
  const suffix = randomUUID().slice(0, 6).toUpperCase();
  return `OCOP-${datePart}-${suffix}`;
}

/**
 * Repository chuyên trách GHI dữ liệu đơn hàng & báo giá:
 * - Cụm 3: `#14` Báo giá tạm 10 phút (`createCheckoutPreviewQuote`), `#15` Chốt đơn & trừ kho FEFO (`createOrderFromQuote`).
 * - Cụm 4: `#19` Xác nhận đơn con (`confirmSubOrderWithLock`), `#20` Từ chối & hoàn kho (`rejectSubOrderWithLock`).
 */
@Injectable()
export class OrdersCommandRepository {
  private readonly shippingCalculator: ShippingCalculator;

  constructor(
    private readonly dataSource: DataSource,
    private readonly ordersQueryRepository: OrdersQueryRepository,
    @Optional()
    shippingCalculator?: ShippingCalculator,
  ) {
    this.shippingCalculator = shippingCalculator ?? new ShippingCalculator();
  }

  /**
   * API #14: Xem trước báo giá & phí vận chuyển (`POST /api/v1/checkout/preview`).
   *
   * Luồng hoạt động:
   * 1. Lấy địa chỉ/tọa độ từ DTO; nếu bỏ trống thì fallback lấy từ hồ sơ `buyer_businesses`
   *    (bảng `buyer_businesses` chưa có `province_code`, nên chỉ fallback `address`, `dest_lat`, `dest_lng`).
   * 2. Đọc các dòng `cart_items` thuộc giỏ của chính Buyer; kiểm tra từng sản phẩm đang mở bán,
   *    HTX `APPROVED`/`ACTIVE`, chứng nhận OCOP còn hạn UTC+7, tọa độ kho HTX hợp lệ, đạt MOQ và đủ tồn kho.
   * 3. Tính giá sỉ bậc thang (`resolveWholesalePricing`) + gom nhóm theo HTX + gọi `ShippingCalculator`
   *    tính phí ship mô phỏng và `shippingMethod` cho từng `SubOrder`.
   * 4. Lưu bản báo giá tạm `checkout_quotes` có hiệu lực 10 phút (KHÔNG khóa hay trừ tồn kho ở bước này).
   */
  async createCheckoutPreviewQuote(
    buyerId: string,
    dto: CheckoutPreviewDto,
  ): Promise<CheckoutPreviewResponse> {
    const uniqueCartItemIds = Array.from(new Set(dto.cartItemIds));
    const todayVn = getTodayVnDateString();

    // Bước 1: Chạy song song 2 truy vấn đọc độc lập (`buyerBusiness` và `cartItems`) vì đều chỉ phụ thuộc `buyerId`
    const [buyerBusiness, cartItems] = await Promise.all([
      this.dataSource
        .getRepository(BuyerBusiness)
        .findOne({ where: { userId: buyerId } }),
      this.dataSource
        .getRepository(CartItem)
        .createQueryBuilder('item')
        .innerJoinAndSelect('item.cart', 'cart')
        .innerJoinAndSelect('item.product', 'product')
        .innerJoinAndSelect('product.cooperative', 'coop')
        .innerJoinAndSelect('coop.user', 'coopUser')
        .where('item.id IN (:...itemIds)', { itemIds: uniqueCartItemIds })
        .andWhere('cart.buyerId = :buyerId', { buyerId })
        .orderBy('coop.id', 'ASC')
        .addOrderBy('item.createdAt', 'ASC')
        .getMany(),
    ]);

    // Bước 2: Giải quyết địa chỉ & tọa độ giao hàng (ưu tiên DTO, thiếu thì fallback sang buyer_businesses)
    const shippingAddress =
      dto.shippingAddress?.trim() || buyerBusiness?.address?.trim() || '';
    if (!shippingAddress) {
      throw new BadRequestException({
        code: 'MISSING_SHIPPING_ADDRESS',
        message:
          'Vui lòng cung cấp địa chỉ giao hàng hoặc cập nhật địa chỉ trong hồ sơ doanh nghiệp',
      });
    }

    const rawDestLat = dto.destLat ?? buyerBusiness?.destLat ?? null;
    const rawDestLng = dto.destLng ?? buyerBusiness?.destLng ?? null;
    if (!isValidLatitude(rawDestLat) || !isValidLongitude(rawDestLng)) {
      throw new BadRequestException({
        code: 'MISSING_DELIVERY_COORDINATES',
        message:
          'Thiếu tọa độ giao hàng (destLat/destLng) hợp lệ ở cả yêu cầu lẫn hồ sơ doanh nghiệp',
      });
    }
    const destLat: number = rawDestLat;
    const destLng: number = rawDestLng;

    const provinceCode = dto.provinceCode?.trim() || null;

    if (cartItems.length !== uniqueCartItemIds.length) {
      throw new BadRequestException({
        code: 'INVALID_CART_ITEMS',
        message:
          'Một hoặc nhiều dòng giỏ hàng được chọn không tồn tại hoặc không thuộc tài khoản của bạn',
      });
    }

    const productIds = Array.from(
      new Set(cartItems.map((item) => item.productId)),
    );

    // Bước 3: Tải song song bảng giá sỉ, chứng nhận OCOP còn hạn và tồn kho khả dụng
    const [tiers, validCerts, stockRows] = await Promise.all([
      this.dataSource.getRepository(WholesaleTier).find({
        where: { productId: In(productIds) },
        order: { minQuantity: 'ASC' },
      }),
      this.dataSource
        .getRepository(OcopCertificate)
        .createQueryBuilder('cert')
        .select('cert.productId', 'productId')
        .distinct(true)
        .where('cert.productId IN (:...productIds)', { productIds })
        .andWhere('cert.status = :approved', {
          approved: ApprovalStatus.APPROVED,
        })
        .andWhere('cert.expiryDate >= :todayVn', { todayVn })
        .getRawMany<{ productId: string }>(),
      this.dataSource
        .getRepository(ProductBatch)
        .createQueryBuilder('pb')
        .select('pb.productId', 'productId')
        .addSelect('COALESCE(SUM(pb.remainingQty), 0)', 'availableStock')
        .where('pb.productId IN (:...productIds)', { productIds })
        .andWhere('pb.expiryDate >= :todayVn', { todayVn })
        .andWhere('pb.remainingQty > 0')
        .groupBy('pb.productId')
        .getRawMany<RawBatchStockRow>(),
    ]);

    const tiersByProductId = new Map<string, WholesaleTier[]>();
    for (const tier of tiers) {
      const list = tiersByProductId.get(tier.productId) ?? [];
      list.push(tier);
      tiersByProductId.set(tier.productId, list);
    }

    const validCertSet = new Set(validCerts.map((row) => row.productId));
    const stockMap = new Map<string, number>();
    for (const row of stockRows) {
      stockMap.set(row.productId, Number(row.availableStock ?? 0));
    }

    // Bước 4: Kiểm tra điều kiện mở bán, MOQ, tồn kho & gom nhóm sản phẩm theo từng HTX
    const groupedByCoop = new Map<
      string,
      {
        coopId: string;
        cooperativeName: string;
        originLat: number;
        originLng: number;
        items: CheckoutQuotedItemSnapshot[];
        shippingItems: {
          isPerishable: boolean;
          weightKg: number;
          quantity: number;
        }[];
        subTotal: number;
      }
    >();

    for (const cartItem of cartItems) {
      const { product } = cartItem;
      const coop = product.cooperative;
      const coopUser = coop.user;

      if (
        coop.approvalStatus !== ApprovalStatus.APPROVED ||
        coopUser.accountStatus !== AccountStatus.ACTIVE
      ) {
        throw new ConflictException({
          code: 'COOPERATIVE_SUSPENDED',
          message: `Hợp tác xã "${coop.cooperativeName}" hiện không hoạt động`,
        });
      }

      if (!product.isActive || !validCertSet.has(product.id)) {
        throw new ConflictException({
          code: 'PRODUCT_UNAVAILABLE',
          message: `Sản phẩm "${product.name}" hiện ngừng bán hoặc hết hạn chứng nhận OCOP`,
        });
      }

      if (!isValidLatitude(coop.destLat) || !isValidLongitude(coop.destLng)) {
        throw new BadRequestException({
          code: 'COOPERATIVE_COORDINATES_MISSING',
          message: `Kho của hợp tác xã "${coop.cooperativeName}" chưa có tọa độ hợp lệ để tính phí vận chuyển`,
        });
      }
      const originLat: number = coop.destLat;
      const originLng: number = coop.destLng;

      const productTiers = tiersByProductId.get(product.id) ?? [];
      const { moq, unitPrice, lineTotal } = resolveWholesalePricing(
        productTiers,
        cartItem.quantity,
      );

      if (cartItem.quantity < moq) {
        throw new BadRequestException({
          code: 'BELOW_MOQ',
          message: `Sản phẩm "${product.name}" yêu cầu số lượng đặt tối thiểu (MOQ) là ${moq}`,
        });
      }

      const availableStock = stockMap.get(product.id) ?? 0;
      if (cartItem.quantity > availableStock) {
        throw new ConflictException({
          code: 'OUT_OF_STOCK',
          message: `Sản phẩm "${product.name}" chỉ còn ${availableStock} đơn vị khả dụng`,
        });
      }

      let group = groupedByCoop.get(coop.id);
      if (!group) {
        group = {
          coopId: coop.id,
          cooperativeName: coop.cooperativeName,
          originLat,
          originLng,
          items: [],
          shippingItems: [],
          subTotal: 0,
        };
        groupedByCoop.set(coop.id, group);
      }

      group.items.push({
        cartItemId: cartItem.id,
        productId: product.id,
        productName: product.name,
        quantity: cartItem.quantity,
        unitPrice,
        lineTotal,
      });
      group.shippingItems.push({
        isPerishable: product.isPerishable,
        weightKg: Number(product.weightKg),
        quantity: cartItem.quantity,
      });
      group.subTotal = Math.round(group.subTotal + lineTotal);
    }

    // Bước 5: Tính phương thức vận chuyển & phí ship song song cho từng HTX độc lập bằng `Promise.all`
    const subOrderSnapshots: CheckoutSubOrderSnapshot[] = await Promise.all(
      Array.from(groupedByCoop.values()).map(async (group) => {
        const shipping = await this.shippingCalculator.calculateForSubOrder({
          origin: { lat: group.originLat, lng: group.originLng },
          destination: { lat: destLat, lng: destLng },
          subTotal: group.subTotal,
          items: group.shippingItems,
        });

        const subTotal = Math.round(group.subTotal);
        const shippingFee = Math.round(shipping.shippingFee);
        const totalAmount = Math.round(subTotal + shippingFee);

        return {
          coopId: group.coopId,
          cooperativeName: group.cooperativeName,
          subTotal,
          shippingFee,
          totalAmount,
          shippingMethod: shipping.shippingMethod,
          distanceKm: shipping.distanceKm,
          totalWeightKg: shipping.totalWeightKg,
          estimatedDays: shipping.estimatedDays,
          isHighShippingRatio: shipping.isHighShippingRatio,
          distanceSource: shipping.distanceSource,
          feeSource: shipping.feeSource,
          isFallback: shipping.isFallback,
          shippingNote: shipping.shippingNote,
          items: group.items,
        };
      }),
    );

    const subTotal = Math.round(
      subOrderSnapshots.reduce((sum, sub) => sum + sub.subTotal, 0),
    );
    const shippingFee = Math.round(
      subOrderSnapshots.reduce((sum, sub) => sum + sub.shippingFee, 0),
    );
    const totalAmount = Math.round(subTotal + shippingFee);
    const expiresAt = new Date(Date.now() + QUOTE_TTL_MS);

    const snapshotJson: CheckoutQuoteSnapshot = {
      shippingAddress,
      provinceCode,
      destLat,
      destLng,
      subTotal,
      shippingFee,
      totalAmount,
      subOrders: subOrderSnapshots,
    };

    // Bước 6: Lưu CheckoutQuote (hiệu lực 10 phút) và trả kết quả xem trước cho Buyer
    const quoteRepo = this.dataSource.getRepository(CheckoutQuote);
    const savedQuote = await quoteRepo.save(
      quoteRepo.create({
        buyerId,
        snapshotJson,
        totalAmount,
        expiresAt,
        isUsed: false,
      }),
    );

    const subOrdersResponse: CheckoutSubOrderQuoteResponse[] =
      subOrderSnapshots.map(({ items: _items, ...quoteSummary }) => quoteSummary);

    return {
      quoteId: savedQuote.id,
      subTotal,
      shippingFee,
      totalAmount,
      expiresAt: savedQuote.expiresAt,
      shippingAddress,
      provinceCode,
      destLat,
      destLng,
      subOrders: subOrdersResponse,
    };
  }

  /**
   * API #15: Chốt đơn hàng từ báo giá tạm và trừ kho nối tiếp nhiều lô theo FEFO (`POST /api/v1/orders`).
   *
   * Luồng ACID Transaction:
   * 1. Kiểm tra `Idempotency-Key`: trùng key & đúng `buyerId` -> trả lại đơn cũ (chống trừ kho lần 2);
   *    trùng key nhưng khác `buyerId` -> ném `409 IDEMPOTENCY_KEY_CONFLICT`.
   * 2. Khóa `checkout_quotes` (`pessimistic_write`): kiểm tra chủ sở hữu (403), chưa sử dụng (409), còn hạn 10 phút (409).
   * 3. Sắp xếp `productIds` tăng dần trước khi khóa dòng (`Product` -> `ProductBatch` theo `expiry_date ASC`) để chống Deadlock.
   * 4. Đối chiếu lại trạng thái mở bán, chứng nhận OCOP UTC+7, MOQ và đơn giá sỉ so với snapshot (lệch -> `409 PRICE_CHANGED`).
   * 5. Trừ kho nối tiếp theo FEFO (`expiryDate ASC`): 1 món có thể tách qua nhiều lô thành nhiều dòng `sub_order_items`
   *    nhưng vẫn giữ nguyên đơn giá sỉ bậc thang của tổng số lượng món đó.
   * 6. Tạo `Order` (`UNPAID`), tách `SubOrder` (`PENDING`), đánh dấu `quote.isUsed = true`, xóa đúng các `cart_items` đã đặt.
   */
  async createOrderFromQuote(
    buyerId: string,
    idempotencyKey: string,
    dto: CreateOrderDto,
  ): Promise<Order> {
    try {
      return await this.dataSource.transaction(async (manager) => {
        // Bước 1: Kiểm tra Idempotency-Key trước khi chạm tới quote hay kho lô
        const existingOrder =
          await this.ordersQueryRepository.findOrderDetailByIdempotencyKey(
            idempotencyKey,
            manager,
          );
        if (existingOrder) {
          if (existingOrder.buyerId !== buyerId) {
            throw new ConflictException({
              code: 'IDEMPOTENCY_KEY_CONFLICT',
              message: 'Idempotency-Key đã được sử dụng bởi tài khoản khác',
            });
          }
          return existingOrder;
        }

        // Bước 2: Khóa báo giá tạm 10 phút để chống 2 request dùng chung 1 quoteId
        const quote = await manager.findOne(CheckoutQuote, {
          where: { id: dto.quoteId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!quote) {
          throw new NotFoundException({
            code: 'QUOTE_NOT_FOUND',
            message: 'Không tìm thấy báo giá thanh toán',
          });
        }
        if (quote.buyerId !== buyerId) {
          throw new ForbiddenException({
            code: 'QUOTE_FORBIDDEN',
            message: 'Bạn không có quyền sử dụng báo giá của tài khoản khác',
          });
        }
        if (quote.isUsed) {
          throw new ConflictException({
            code: 'QUOTE_ALREADY_USED',
            message: 'Báo giá này đã được sử dụng để đặt đơn hàng',
          });
        }
        if (quote.expiresAt.getTime() < Date.now()) {
          throw new ConflictException({
            code: 'QUOTE_EXPIRED',
            message:
              'Báo giá đã hết hiệu lực 10 phút, vui lòng xem trước lại đơn hàng',
          });
        }

        const snapshot = quote.snapshotJson;
        const allQuotedItems = snapshot.subOrders.flatMap((sub) => sub.items);
        if (allQuotedItems.length === 0) {
          throw new BadRequestException({
            code: 'EMPTY_QUOTE_ITEMS',
            message: 'Báo giá không có sản phẩm hợp lệ để đặt hàng',
          });
        }

        // Bước 3: Sắp xếp productIds theo thứ tự cố định (tăng dần) trước khi khóa để triệt tiêu nguy cơ Deadlock
        const sortedProductIds = Array.from(
          new Set(allQuotedItems.map((item) => item.productId)),
        ).sort();
        const todayVn = getTodayVnDateString();

        // Khóa dòng sản phẩm trước theo thứ tự ID tăng dần, rồi khóa các lô còn hạn theo thứ tự FEFO (expiryDate ASC)
        await manager
          .createQueryBuilder(Product, 'product')
          .where('product.id IN (:...productIds)', {
            productIds: sortedProductIds,
          })
          .orderBy('product.id', 'ASC')
          .setLock('pessimistic_write')
          .getMany();

        const lockedBatches = await manager
          .createQueryBuilder(ProductBatch, 'pb')
          .where('pb.productId IN (:...productIds)', {
            productIds: sortedProductIds,
          })
          .andWhere('pb.expiryDate >= :todayVn', { todayVn })
          .andWhere('pb.remainingQty > 0')
          .orderBy('pb.productId', 'ASC')
          .addOrderBy('pb.expiryDate', 'ASC')
          .addOrderBy('pb.createdAt', 'ASC')
          .addOrderBy('pb.id', 'ASC')
          .setLock('pessimistic_write')
          .getMany();

        // Bước 4: Đọc lại thông tin sản phẩm, HTX, chứng nhận OCOP và bảng giá sỉ mới nhất
        const [products, tiers, validCerts] = await Promise.all([
          manager
            .createQueryBuilder(Product, 'product')
            .innerJoinAndSelect('product.cooperative', 'coop')
            .innerJoinAndSelect('coop.user', 'coopUser')
            .where('product.id IN (:...productIds)', {
              productIds: sortedProductIds,
            })
            .getMany(),
          manager.find(WholesaleTier, {
            where: { productId: In(sortedProductIds) },
            order: { minQuantity: 'ASC' },
          }),
          manager
            .createQueryBuilder(OcopCertificate, 'cert')
            .select('cert.productId', 'productId')
            .distinct(true)
            .where('cert.productId IN (:...productIds)', {
              productIds: sortedProductIds,
            })
            .andWhere('cert.status = :approved', {
              approved: ApprovalStatus.APPROVED,
            })
            .andWhere('cert.expiryDate >= :todayVn', { todayVn })
            .getRawMany<{ productId: string }>(),
        ]);

        const productById = new Map(products.map((p) => [p.id, p]));
        const tiersByProductId = new Map<string, WholesaleTier[]>();
        for (const tier of tiers) {
          const list = tiersByProductId.get(tier.productId) ?? [];
          list.push(tier);
          tiersByProductId.set(tier.productId, list);
        }
        const validCertSet = new Set(validCerts.map((row) => row.productId));

        const batchesByProductId = new Map<string, ProductBatch[]>();
        for (const batch of lockedBatches) {
          const list = batchesByProductId.get(batch.productId) ?? [];
          list.push(batch);
          batchesByProductId.set(batch.productId, list);
        }

        // Bước 5: Kiểm tra lại giá/trạng thái từng sản phẩm và trừ kho nối tiếp nhiều lô theo FEFO
        const allocationsBySubOrderIndex = new Map<
          number,
          {
            productId: string;
            batchId: string;
            productName: string;
            quantity: number;
            unitPrice: number;
            lineTotal: number;
          }[]
        >();
        const dirtyBatches = new Set<ProductBatch>();

        for (
          let subIdx = 0;
          subIdx < snapshot.subOrders.length;
          subIdx += 1
        ) {
          const subQuote = snapshot.subOrders[subIdx];
          const subAllocations: {
            productId: string;
            batchId: string;
            productName: string;
            quantity: number;
            unitPrice: number;
            lineTotal: number;
          }[] = [];

          for (const quotedItem of subQuote.items) {
            const product = productById.get(quotedItem.productId);
            if (
              !product ||
              !product.isActive ||
              product.cooperative.approvalStatus !== ApprovalStatus.APPROVED ||
              product.cooperative.user.accountStatus !== AccountStatus.ACTIVE ||
              !validCertSet.has(product.id)
            ) {
              throw new ConflictException({
                code: 'PRODUCT_UNAVAILABLE',
                message: `Sản phẩm "${quotedItem.productName}" không còn mở bán hoặc chứng nhận OCOP đã hết hạn`,
              });
            }

            const productTiers = tiersByProductId.get(product.id) ?? [];
            const { moq, unitPrice, lineTotal } = resolveWholesalePricing(
              productTiers,
              quotedItem.quantity,
            );

            if (quotedItem.quantity < moq) {
              throw new ConflictException({
                code: 'MOQ_CHANGED',
                message: `Số lượng đặt tối thiểu (MOQ) của "${quotedItem.productName}" đã thay đổi`,
              });
            }

            if (
              unitPrice !== Math.round(quotedItem.unitPrice) ||
              lineTotal !== Math.round(quotedItem.lineTotal)
            ) {
              throw new ConflictException({
                code: 'PRICE_CHANGED',
                message: `Đơn giá sỉ của "${quotedItem.productName}" vừa thay đổi so với báo giá tạm, vui lòng xem trước lại`,
              });
            }

            const productBatches = batchesByProductId.get(product.id) ?? [];
            const totalRemaining = productBatches.reduce(
              (sum, batch) => sum + batch.remainingQty,
              0,
            );
            if (totalRemaining < quotedItem.quantity) {
              throw new ConflictException({
                code: 'OUT_OF_STOCK',
                message: `Sản phẩm "${quotedItem.productName}" không đủ tồn kho khả dụng (còn ${totalRemaining})`,
              });
            }

            // Trừ kho FEFO qua từng lô có hạn sử dụng gần nhất trước; giữ chung đơn giá bậc thang
            let remainingToPick = quotedItem.quantity;
            for (const batch of productBatches) {
              if (remainingToPick <= 0) {
                break;
              }
              if (batch.remainingQty <= 0) {
                continue;
              }

              const takeQty = Math.min(batch.remainingQty, remainingToPick);
              batch.remainingQty -= takeQty;
              remainingToPick -= takeQty;
              dirtyBatches.add(batch);

              subAllocations.push({
                productId: product.id,
                batchId: batch.id,
                productName: quotedItem.productName,
                quantity: takeQty,
                unitPrice,
                lineTotal: Math.round(unitPrice * takeQty),
              });
            }
          }

          allocationsBySubOrderIndex.set(subIdx, subAllocations);
        }

        if (dirtyBatches.size > 0) {
          await manager.save(ProductBatch, Array.from(dirtyBatches));
        }

        // Bước 6: Tạo MasterOrder (`UNPAID`), tách SubOrder (`PENDING`) và SubOrderItem gắn đúng `batchId`
        const orderEntity = manager.create(Order, {
          orderCode: generateOrderCode(todayVn),
          buyerId,
          idempotencyKey,
          receiverName: dto.receiverName.trim(),
          receiverPhone: dto.receiverPhone.trim(),
          shippingAddress: snapshot.shippingAddress,
          note: dto.note?.trim() || null,
          subTotal: Math.round(snapshot.subTotal),
          shippingFee: Math.round(snapshot.shippingFee),
          totalAmount: Math.round(snapshot.totalAmount),
          paymentStatus: OrderPaymentStatus.UNPAID,
        });
        const savedOrder = await manager.save(Order, orderEntity);

        // Lưu hàng loạt toàn bộ `SubOrder` rồi lưu hàng loạt `SubOrderItem` (2 lệnh bulk thay vì 2N lệnh trong vòng lặp)
        const subOrderEntities = snapshot.subOrders.map((subQuote) =>
          manager.create(SubOrder, {
            orderId: savedOrder.id,
            coopId: subQuote.coopId,
            orderStatus: SubOrderStatus.PENDING,
            shippingMethod: subQuote.shippingMethod,
            subTotal: Math.round(subQuote.subTotal),
            shippingFee: Math.round(subQuote.shippingFee),
          }),
        );
        const savedSubOrders =
          subOrderEntities.length > 0
            ? await manager.save(SubOrder, subOrderEntities)
            : [];

        const allItemEntities: SubOrderItem[] = [];
        for (let subIdx = 0; subIdx < savedSubOrders.length; subIdx += 1) {
          const savedSubOrder = savedSubOrders[subIdx];
          for (const alloc of allocationsBySubOrderIndex.get(subIdx) ?? []) {
            allItemEntities.push(
              manager.create(SubOrderItem, {
                subOrderId: savedSubOrder.id,
                productId: alloc.productId,
                batchId: alloc.batchId,
                productName: alloc.productName,
                quantity: alloc.quantity,
                unitPrice: alloc.unitPrice,
                lineTotal: alloc.lineTotal,
              }),
            );
          }
        }
        if (allItemEntities.length > 0) {
          await manager.save(SubOrderItem, allItemEntities);
        }

        // Bước 7: Đánh dấu quote đã sử dụng và xóa đúng các dòng giỏ hàng đã đặt
        quote.isUsed = true;
        await manager.save(CheckoutQuote, quote);

        const orderedCartItemIds = Array.from(
          new Set(allQuotedItems.map((item) => item.cartItemId)),
        );
        const buyerCart = await manager.findOne(Cart, { where: { buyerId } });
        if (buyerCart && orderedCartItemIds.length > 0) {
          await manager.delete(CartItem, {
            id: In(orderedCartItemIds),
            cartId: buyerCart.id,
          });
        }

        // Bước 8: Đọc lại đầy đủ MasterOrder kèm SubOrder + batchCode trả về cho Buyer
        const reloadedOrder =
          await this.ordersQueryRepository.findOrderDetailById(
            savedOrder.id,
            manager,
          );
        if (!reloadedOrder) {
          throw new NotFoundException({
            code: 'ORDER_NOT_FOUND',
            message: 'Không tìm thấy đơn hàng sau khi tạo',
          });
        }

        return reloadedOrder;
      });
    } catch (error) {
      // Bắt thêm lỗi trùng unique index `orders_idempotency_key_key` nếu 2 request bắn cùng lúc
      if (isIdempotencyUniqueViolation(error)) {
        const existing =
          await this.ordersQueryRepository.findOrderDetailByIdempotencyKey(
            idempotencyKey,
          );
        if (existing) {
          if (existing.buyerId !== buyerId) {
            throw new ConflictException({
              code: 'IDEMPOTENCY_KEY_CONFLICT',
              message: 'Idempotency-Key đã được sử dụng bởi tài khoản khác',
            });
          }
          return existing;
        }
      }
      throw error;
    }
  }

  /**
   * API #19: HTX xác nhận nhận đơn con (`PENDING -> CONFIRMED`).
   *
   * Luồng hoạt động:
   * 1. Mở Transaction và khóa độc quyền (`pessimistic_write`) dòng `sub_orders`.
   * 2. Kiểm tra tồn tại (404), đúng HTX sở hữu (403) và đang ở trạng thái `PENDING` (khác -> 409).
   *    (Tuần 1 cho phép xác nhận đơn `PENDING` kể cả khi `orders.payment_status = 'UNPAID'`.)
   * 3. Chuyển `orderStatus = CONFIRMED` (KHÔNG trừ kho ở bước này vì tồn kho đã trừ khi Buyer đặt đơn).
   * 4. Đọc lại chi tiết đơn con kèm `items` & `batchCode` trong cùng Transaction rồi trả về.
   */
  confirmSubOrderWithLock(
    coopId: string,
    subOrderId: string,
  ): Promise<SubOrder> {
    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Khóa dòng đơn con để ngăn xác nhận/từ chối song song
      const subOrder = await manager.findOne(SubOrder, {
        where: { id: subOrderId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!subOrder) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con',
        });
      }

      if (subOrder.coopId !== coopId) {
        throw new ForbiddenException({
          code: 'SUB_ORDER_FORBIDDEN',
          message: 'Bạn không có quyền xử lý đơn hàng con của hợp tác xã khác',
        });
      }

      if (subOrder.orderStatus !== SubOrderStatus.PENDING) {
        throw new ConflictException({
          code: 'SUB_ORDER_ALREADY_PROCESSED',
          message:
            'Đơn hàng con không ở trạng thái chờ xác nhận (PENDING) nên không thể xác nhận',
        });
      }

      // Bước 2: Cập nhật trạng thái sang CONFIRMED (tồn kho đã được giữ chỗ từ lúc Buyer chốt đơn)
      subOrder.orderStatus = SubOrderStatus.CONFIRMED;
      await manager.save(SubOrder, subOrder);

      // Bước 3: Nạp lại đầy đủ thông tin đơn con kèm mã đơn tổng & batchCode FEFO
      const reloaded = await this.ordersQueryRepository.findSubOrderDetailById(
        subOrderId,
        manager,
      );
      if (!reloaded) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con sau khi cập nhật',
        });
      }

      return reloaded;
    });
  }

  /**
   * API #20: HTX từ chối đơn con và hoàn trả tồn kho về đúng từng lô FEFO (`PENDING -> CANCELLED`).
   *
   * Luồng hoạt động:
   * 1. Kiểm tra `reason` sau khi trim không được rỗng (400).
   * 2. Mở Transaction và khóa dòng `sub_orders` (`pessimistic_write`).
   * 3. Kiểm tra tồn tại (404), đúng HTX sở hữu (403) và đang `PENDING` (khác -> 409).
   * 4. Đọc toàn bộ `sub_order_items` của đơn con, gom tổng số lượng cần hoàn theo từng `batchId`,
   *    sắp xếp `batchIds` tăng dần trước khi khóa `product_batches` (`FOR UPDATE`) để tránh Deadlock.
   * 5. Cộng hoàn trả `remainingQty` vào đúng từng lô đã trừ lúc đặt hàng (kể cả khi 1 sản phẩm
   *    từng trừ qua nhiều lô FEFO).
   * 6. Cập nhật `orderStatus = CANCELLED` (khớp enum DB) và lưu `rejectReason`.
   */
  async rejectSubOrderWithLock(
    coopId: string,
    subOrderId: string,
    reason: string,
  ): Promise<SubOrder> {
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      throw new BadRequestException({
        code: 'INVALID_REJECT_REASON',
        message: 'Lý do từ chối không được để trống',
      });
    }

    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Khóa dòng đơn con và kiểm tra điều kiện hợp lệ
      const subOrder = await manager.findOne(SubOrder, {
        where: { id: subOrderId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!subOrder) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con',
        });
      }

      if (subOrder.coopId !== coopId) {
        throw new ForbiddenException({
          code: 'SUB_ORDER_FORBIDDEN',
          message: 'Bạn không có quyền xử lý đơn hàng con của hợp tác xã khác',
        });
      }

      if (subOrder.orderStatus !== SubOrderStatus.PENDING) {
        throw new ConflictException({
          code: 'SUB_ORDER_ALREADY_PROCESSED',
          message:
            'Đơn hàng con không ở trạng thái chờ xác nhận (PENDING) nên không thể từ chối',
        });
      }

      // Bước 2: Lấy các dòng sản phẩm trong đơn con và gom tổng số lượng hoàn trả theo từng batchId
      const items = await manager.find(SubOrderItem, {
        where: { subOrderId },
      });

      const restoreQtyByBatchId = new Map<string, number>();
      for (const item of items) {
        const current = restoreQtyByBatchId.get(item.batchId) ?? 0;
        restoreQtyByBatchId.set(item.batchId, current + item.quantity);
      }

      // Bước 3: Sắp xếp batchId tăng dần trước khi khóa dòng FOR UPDATE để triệt tiêu nguy cơ deadlock
      const sortedBatchIds = Array.from(restoreQtyByBatchId.keys()).sort();
      if (sortedBatchIds.length > 0) {
        const batches = await manager
          .createQueryBuilder(ProductBatch, 'pb')
          .where('pb.id IN (:...batchIds)', { batchIds: sortedBatchIds })
          .orderBy('pb.id', 'ASC')
          .setLock('pessimistic_write')
          .getMany();

        const batchById = new Map(batches.map((b) => [b.id, b]));
        for (const batchId of sortedBatchIds) {
          const batch = batchById.get(batchId);
          if (!batch) {
            throw new NotFoundException({
              code: 'PRODUCT_BATCH_NOT_FOUND',
              message: `Không tìm thấy lô hàng (${batchId}) để hoàn trả tồn kho`,
            });
          }
          batch.remainingQty += restoreQtyByBatchId.get(batchId) ?? 0;
        }

        await manager.save(ProductBatch, batches);
      }

      // Bước 4: Đánh dấu đơn con CANCELLED và lưu lý do từ chối để Buyer theo dõi
      subOrder.orderStatus = SubOrderStatus.CANCELLED;
      subOrder.rejectReason = trimmedReason;
      await manager.save(SubOrder, subOrder);

      // Bước 5: Nạp lại đầy đủ dữ liệu đơn con trả về cho HTX
      const reloaded = await this.ordersQueryRepository.findSubOrderDetailById(
        subOrderId,
        manager,
      );
      if (!reloaded) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con sau khi từ chối',
        });
      }

      return reloaded;
    });
  }
}
