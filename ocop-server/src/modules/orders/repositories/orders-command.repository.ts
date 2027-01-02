import { reservePaidRefund } from '../../payments/repositories/refund-settlement.repository.js';
import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { type EntityManager, DataSource, In, QueryFailedError } from 'typeorm';
import {
  AccountStatus,
  ApprovalStatus,
  EscrowStatus,
  OrderPaymentStatus,
  PaymentAttemptStatus,
  RefundReasonType,
  RefundStatus,
  ShippingMethod,
  SubOrderStatus,
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import { resolveWholesalePricing } from '../../../common/utils/wholesale-price.util.js';
import paymentConfig, {
  type PaymentConfig,
} from '../../../config/payment.config.js';
import { ProductBatch } from '../../batches/entities/product-batch.entity.js';
import { CartItem } from '../../cart/entities/cart-item.entity.js';
import { Cart } from '../../cart/entities/cart.entity.js';
import { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import { Payment } from '../../payments/entities/payment.entity.js';
import { Refund } from '../../payments/entities/refund.entity.js';
import { SplitLedger } from '../../payments/entities/split-ledger.entity.js';
import { WalletTransaction } from '../../payments/entities/wallet-transaction.entity.js';
import { releaseEscrowInsideTx } from '../../payments/utils/escrow-ledger.helper.js';
import { Product } from '../../products/entities/product.entity.js';
import { WholesaleTier } from '../../products/entities/wholesale-tier.entity.js';
import { BuyerBusiness } from '../../users/entities/buyer-business.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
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
// Tuyến xe lạnh cố định gom chuyến theo lịch tuần -> nới hạn cảnh báo giao lên 72h thay vì 48h
const CONSOLIDATED_ROUTE_SHIP_ALERT_HOURS = 72;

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
    typeof lng === 'number' && Number.isFinite(lng) && lng >= -180 && lng <= 180
  );
}

function isIdempotencyUniqueViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }
  const driverError = error.driverError as
    { code?: string; constraint?: string } | undefined;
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
  private readonly paymentCfg: PaymentConfig;

  constructor(
    private readonly dataSource: DataSource,
    private readonly ordersQueryRepository: OrdersQueryRepository,
    @Optional()
    shippingCalculator?: ShippingCalculator,
    @Optional()
    @Inject(paymentConfig.KEY)
    paymentCfg?: PaymentConfig,
  ) {
    this.shippingCalculator = shippingCalculator ?? new ShippingCalculator();
    this.paymentCfg = paymentCfg ?? {
      paymentTtlMinutes: 15,
      confirmSlaHours: 24,
      shipAlertHours: 48,
      escrowHoldHours: 48,
      enableDemoTools: false,
      vnpay: {
        tmnCode: 'OCOPTEST',
        hashSecret: 'dev-vnpay-hash-secret',
        paymentUrl: 'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html',
        returnUrl: 'http://localhost:5173/checkout/vnpay-return',
      },
    };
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
      subOrderSnapshots.map(
        ({ items: _items, ...quoteSummary }) => quoteSummary,
      );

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

        for (let subIdx = 0; subIdx < snapshot.subOrders.length; subIdx += 1) {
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

        // Bước 6: Tạo MasterOrder (`UNPAID` + TTL 15 phút + VAT snapshot), tách SubOrder (`PENDING`) và SubOrderItem gắn đúng `batchId`
        const paymentExpiresAt = new Date(
          Date.now() + this.paymentCfg.paymentTtlMinutes * 60_000,
        );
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
          paymentExpiresAt,
          requireVatInvoice: Boolean(dto.requireVatInvoice),
          vatCompanyName: dto.requireVatInvoice
            ? dto.vatCompanyName?.trim() || null
            : null,
          vatTaxCode: dto.requireVatInvoice
            ? dto.vatTaxCode?.trim() || null
            : null,
          vatAddress: dto.requireVatInvoice
            ? dto.vatAddress?.trim() || null
            : null,
          vatEmail: dto.requireVatInvoice ? dto.vatEmail?.trim() || null : null,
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
   * Luồng hoạt động (Pay-First Tuần 2):
   * 1. Đọc nhanh `orderId` rồi khóa theo thứ tự `Order` -> `SubOrder` để chống Deadlock.
   * 2. Chặn `409 PAYMENT_REQUIRED` nếu `order.paymentStatus` chưa thuộc `['PAID', 'PARTIALLY_REFUNDED']`.
   * 3. Kiểm tra đúng HTX sở hữu (403) và đang `PENDING` (khác -> 409).
   * 4. Chuyển `orderStatus = CONFIRMED`, ghi `confirmedAt` và `shipDeadlineAt`
   *    (48h mặc định; 72h cho tuyến gom xe lạnh `CONSOLIDATED_ROUTE`).
   */
  confirmSubOrderWithLock(
    coopId: string,
    subOrderId: string,
  ): Promise<SubOrder> {
    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Đọc nhanh `orderId` trước khi khóa theo đúng thứ tự chuẩn `Order -> SubOrder`
      const subOrderMeta = await manager.findOne(SubOrder, {
        select: { id: true, orderId: true },
        where: { id: subOrderId },
      });
      if (!subOrderMeta) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con',
        });
      }

      const order = await manager.findOne(Order, {
        where: { id: subOrderMeta.orderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) {
        throw new NotFoundException({
          code: 'ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng tổng tương ứng',
        });
      }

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

      // Pay-First: Chặn HTX xác nhận đơn chưa được Buyer thanh toán trước
      if (
        order.paymentStatus !== OrderPaymentStatus.PAID &&
        order.paymentStatus !== OrderPaymentStatus.PARTIALLY_REFUNDED
      ) {
        throw new ConflictException({
          code: 'PAYMENT_REQUIRED',
          message: 'Đơn hàng chưa được thanh toán trước nên không thể xác nhận',
        });
      }

      if (subOrder.orderStatus !== SubOrderStatus.PENDING) {
        throw new ConflictException({
          code: 'SUB_ORDER_ALREADY_PROCESSED',
          message:
            'Đơn hàng con không ở trạng thái chờ xác nhận (PENDING) nên không thể xác nhận',
        });
      }

      // Bước 2: Cập nhật CONFIRMED và đặt mốc cảnh báo bàn giao vận chuyển (48h, hoặc 72h cho CONSOLIDATED_ROUTE)
      const now = new Date();
      const shipAlertHours =
        subOrder.shippingMethod === ShippingMethod.CONSOLIDATED_ROUTE
          ? Math.max(
              this.paymentCfg.shipAlertHours,
              CONSOLIDATED_ROUTE_SHIP_ALERT_HOURS,
            )
          : this.paymentCfg.shipAlertHours;

      subOrder.orderStatus = SubOrderStatus.CONFIRMED;
      subOrder.confirmedAt = now;
      subOrder.shipDeadlineAt = new Date(
        now.getTime() + shipAlertHours * 3_600_000,
      );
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
   * API #20: HTX từ chối đơn con (`PENDING -> CANCELLED`) + hoàn kho FEFO và tạo phiếu hoàn tiền cho đơn đã thanh toán.
   *
   * Luồng hoạt động (theo thứ tự khóa: `Order` -> `SubOrder` -> `ProductBatch` -> `SplitLedger` -> `Cooperative`):
   * 1. Kiểm tra `reason` không rỗng (`400`).
   * 2. Khóa `Order` và `SubOrder`, kiểm tra `404` / `403` / `409` (`PENDING`).
   * 3. Hoàn trả đúng `remainingQty` vào từng lô `product_batches` đã trừ theo `batchIds.sort()`.
   * 4. Nếu đơn tổng đã `PAID` hoặc `PARTIALLY_REFUNDED`:
   *    - Khóa `split_ledgers` (`HELD`) & `cooperatives`, trừ `escrow_balance`, chuyển ledger sang `REFUND_PENDING`,
   *      ghi `wallet_transactions` (`ESCROW_REFUND_DEDUCT`) và tạo phiếu `refunds` (`HTX_REJECTED_AFTER_PAID`).
   *    - Giữ trạng thái thanh toán đến khi hoàn tất phiếu.
   * 5. Giữ nguyên trạng thái `CANCELLED` (không dùng `REJECTED`) + `reject_reason`.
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
      // Bước 1: Đọc `orderId` rồi khóa theo đúng thứ tự `Order` -> `SubOrder`
      const subOrderMeta = await manager.findOne(SubOrder, {
        select: { id: true, orderId: true },
        where: { id: subOrderId },
      });
      if (!subOrderMeta) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con',
        });
      }

      const order = await manager.findOne(Order, {
        where: { id: subOrderMeta.orderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) {
        throw new NotFoundException({
          code: 'ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng tổng tương ứng',
        });
      }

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

      // Bước 2: Kiểm tra đơn tổng đã khóa trước khi hoàn kho và tạo phiếu hoàn tiền.
      if (
        order.paymentStatus !== OrderPaymentStatus.PAID &&
        order.paymentStatus !== OrderPaymentStatus.PARTIALLY_REFUNDED
      ) {
        throw new ConflictException({
          code: 'PAYMENT_REQUIRED',
          message: 'HTX chỉ được từ chối đơn đã thanh toán.',
        });
      }

      await this.cancelSubOrderAndRefundEscrowInsideTx(manager, {
        order,
        subOrder,
        reason: trimmedReason,
        refundReasonType: RefundReasonType.HTX_REJECTED_AFTER_PAID,
        refundAdminNote: `HTX từ chối đơn sau thanh toán: ${trimmedReason}`,
        walletNote: `Thu hồi tiền tạm giữ do HTX từ chối đơn con (${trimmedReason})`,
      });

      // Bước 3: Nạp lại đầy đủ dữ liệu đơn con trả về cho HTX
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

  /**
   * API #21: HTX bàn giao vận chuyển (`CONFIRMED -> SHIPPING`).
   * Tuân thủ thứ tự khóa dòng `Order` -> `SubOrder`.
   */
  shipSubOrderWithLock(
    coopId: string,
    subOrderId: string,
    trackingCode?: string,
  ): Promise<SubOrder> {
    return this.dataSource.transaction(async (manager) => {
      const { subOrder } = await this.lockOrderAndSubOrder(manager, subOrderId);

      if (subOrder.coopId !== coopId) {
        throw new ForbiddenException({
          code: 'SUB_ORDER_FORBIDDEN',
          message: 'Bạn không có quyền xử lý đơn hàng con của hợp tác xã khác',
        });
      }

      if (subOrder.orderStatus !== SubOrderStatus.CONFIRMED) {
        throw new ConflictException({
          code: 'SUB_ORDER_INVALID_STATUS',
          message:
            'Chỉ có thể bàn giao vận chuyển khi đơn con đang ở trạng thái CONFIRMED',
        });
      }

      subOrder.orderStatus = SubOrderStatus.SHIPPING;
      subOrder.shippedAt = new Date();
      const trimmedTracking = trackingCode?.trim();
      if (trimmedTracking) {
        subOrder.trackingCode = trimmedTracking;
      }
      await manager.save(SubOrder, subOrder);

      const reloaded = await this.ordersQueryRepository.findSubOrderDetailById(
        subOrderId,
        manager,
      );
      if (!reloaded) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con sau khi cập nhật giao hàng',
        });
      }
      return reloaded;
    });
  }

  /**
   * Hệ thống ghi nhận giao hàng thành công (`SHIPPING -> DELIVERED`).
   * - Lưu `deliveredAt = NOW()`.
   * - Cộng atomic `products.sold_count` theo thứ tự `productId ASC`.
   * - Khởi chạy đồng hồ Escrow 48h (`split_ledgers.escrow_release_at = NOW() + 48h`).
   */
  deliverSubOrderWithLock(
    coopId: string,
    subOrderId: string,
  ): Promise<SubOrder> {
    return this.dataSource.transaction(async (manager) => {
      const { subOrder } = await this.lockOrderAndSubOrder(manager, subOrderId);

      if (subOrder.coopId !== coopId) {
        throw new ForbiddenException({
          code: 'SUB_ORDER_FORBIDDEN',
          message: 'Bạn không có quyền xử lý đơn hàng con của hợp tác xã khác',
        });
      }

      if (subOrder.orderStatus !== SubOrderStatus.SHIPPING) {
        throw new ConflictException({
          code: 'SUB_ORDER_INVALID_STATUS',
          message:
            'Chỉ có thể xác nhận đã giao khi đơn con đang ở trạng thái SHIPPING',
        });
      }

      const now = new Date();
      subOrder.orderStatus = SubOrderStatus.DELIVERED;
      subOrder.deliveredAt = now;
      await manager.save(SubOrder, subOrder);

      // Cộng atomic products.sold_count theo thứ tự productId tăng dần để tránh Deadlock
      const items = await manager.find(SubOrderItem, {
        where: { subOrderId },
      });
      const soldQtyByProductId = new Map<string, number>();
      for (const item of items) {
        soldQtyByProductId.set(
          item.productId,
          (soldQtyByProductId.get(item.productId) ?? 0) + item.quantity,
        );
      }
      const sortedProductIds = Array.from(soldQtyByProductId.keys()).sort();
      for (const productId of sortedProductIds) {
        const qty = soldQtyByProductId.get(productId) ?? 0;
        if (qty > 0) {
          await manager.increment(Product, { id: productId }, 'soldCount', qty);
        }
      }

      // Bắt đầu đếm ngược cửa sổ Escrow 48 giờ nếu sổ cái đang ở trạng thái HELD
      const ledger = await manager.findOne(SplitLedger, {
        where: { subOrderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (ledger && ledger.escrowStatus === EscrowStatus.HELD) {
        ledger.escrowReleaseAt = new Date(
          now.getTime() + this.paymentCfg.escrowHoldHours * 3_600_000,
        );
        await manager.save(SplitLedger, ledger);
      }

      const reloaded = await this.ordersQueryRepository.findSubOrderDetailById(
        subOrderId,
        manager,
      );
      if (!reloaded) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con sau khi xác nhận đã giao',
        });
      }
      return reloaded;
    });
  }

  /**
   * Buyer bấm xác nhận đã nhận đủ hàng tốt (`POST /api/v1/sub-orders/:subOrderId/confirm-receipt`).
   * - Đóng cửa sổ khiếu nại (`buyerConfirmedAt = NOW()`).
   * - Giải ngân ngay lập tức từ `escrow_balance` sang `wallet_balance` cho HTX.
   */
  confirmSubOrderReceiptWithLock(
    buyerId: string,
    subOrderId: string,
  ): Promise<SubOrder> {
    return this.dataSource.transaction(async (manager) => {
      const { order, subOrder } = await this.lockOrderAndSubOrder(
        manager,
        subOrderId,
      );

      if (order.buyerId !== buyerId) {
        throw new ForbiddenException({
          code: 'SUB_ORDER_FORBIDDEN',
          message: 'Bạn không có quyền xác nhận đơn hàng của người mua khác',
        });
      }

      if (subOrder.orderStatus !== SubOrderStatus.DELIVERED) {
        throw new ConflictException({
          code: 'SUB_ORDER_NOT_DELIVERED',
          message:
            'Chỉ có thể xác nhận nhận hàng khi đơn con đã giao (DELIVERED)',
        });
      }

      if (subOrder.buyerConfirmedAt) {
        throw new ConflictException({
          code: 'ALREADY_CONFIRMED_RECEIPT',
          message: 'Đơn hàng con này đã được Buyer xác nhận nhận hàng trước đó',
        });
      }

      const ledger = await manager.findOne(SplitLedger, {
        where: { subOrderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!ledger) {
        throw new NotFoundException({
          code: 'SPLIT_LEDGER_NOT_FOUND',
          message: 'Không tìm thấy sổ cái phân tách tiền của đơn hàng con này',
        });
      }
      if (ledger.escrowStatus === EscrowStatus.FROZEN) {
        throw new ConflictException({
          code: 'ESCROW_FROZEN_BY_DISPUTE',
          message:
            'Đơn con đang có khiếu nại ODR nên tạm giữ tiền bị đóng băng chờ Admin phân xử',
        });
      }
      if (ledger.escrowStatus !== EscrowStatus.HELD) {
        throw new ConflictException({
          code: 'INVALID_ESCROW_STATUS',
          message: `Trạng thái ký quỹ hiện tại (${ledger.escrowStatus}) không cho phép giải ngân`,
        });
      }

      const cooperative = await manager.findOne(Cooperative, {
        where: { id: subOrder.coopId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!cooperative) {
        throw new NotFoundException({
          code: 'COOPERATIVE_NOT_FOUND',
          message: 'Không tìm thấy hợp tác xã để giải ngân',
        });
      }

      const now = new Date();
      subOrder.buyerConfirmedAt = now;
      await manager.save(SubOrder, subOrder);

      await releaseEscrowInsideTx(manager, {
        ledger,
        cooperative,
        now,
        note: `Giải ngân sớm do Buyer xác nhận nhận hàng đơn ${order.orderCode}`,
      });

      const reloaded = await this.ordersQueryRepository.findSubOrderDetailById(
        subOrderId,
        manager,
      );
      if (!reloaded) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con sau khi xác nhận nhận hàng',
        });
      }
      return reloaded;
    });
  }

  /**
   * Buyer tự hủy đơn con khi còn `PENDING` trước lúc HTX xác nhận (`POST /api/v1/sub-orders/:subOrderId/cancel`).
   *
   * Luồng hoạt động (thứ tự khóa chuẩn: `Order -> SubOrder(id ASC) -> ProductBatch(id ASC) -> SplitLedger/Cooperative/Payment`):
   * 1. Kiểm tra tồn tại (`404`), đúng `buyerId` chủ đơn (`403`) và `subOrder.orderStatus === PENDING` (`409`).
   * 2. Nếu đơn tổng đã `PAID` hoặc `PARTIALLY_REFUNDED`: dùng `cancelSubOrderAndRefundEscrowInsideTx` để hoàn kho FEFO,
   *    trừ `escrow_balance`, chuyển ledger sang `REFUND_PENDING` và tạo phiếu `Refund (PENDING)` với lý do `BUYER_CANCELLED_BEFORE_CONFIRM`.
   * 3. Nếu đơn tổng còn `UNPAID` hoặc `PENDING`: hoàn kho FEFO, đánh dấu `CANCELLED`, hết hạn các phiên `Payment (PENDING)` cũ (`EXPIRED`),
   *    và nếu hủy hết toàn bộ đơn con thì đóng đơn tổng sang `FAILED`; nếu còn đơn con HTX khác thì tính lại tổng tiền đơn tổng.
   */
  async cancelBuyerSubOrderWithLock(
    buyerId: string,
    subOrderId: string,
    reason?: string,
  ): Promise<SubOrder> {
    const effectiveReason = reason?.trim() || 'Người mua yêu cầu hủy đơn';

    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Định vị orderId trước rồi khóa theo đúng thứ tự Order -> SubOrder(id ASC)
      const subOrderMeta = await manager.findOne(SubOrder, {
        select: { id: true, orderId: true },
        where: { id: subOrderId },
      });
      if (!subOrderMeta) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con',
        });
      }

      const order = await manager.findOne(Order, {
        where: { id: subOrderMeta.orderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) {
        throw new NotFoundException({
          code: 'ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng tổng tương ứng',
        });
      }

      if (order.buyerId !== buyerId) {
        throw new ForbiddenException({
          code: 'SUB_ORDER_FORBIDDEN',
          message: 'Bạn không có quyền hủy đơn hàng của người mua khác',
        });
      }

      const allSubOrders = await manager
        .createQueryBuilder(SubOrder, 'so')
        .where('so.orderId = :orderId', { orderId: order.id })
        .orderBy('so.id', 'ASC')
        .setLock('pessimistic_write')
        .getMany();

      const subOrder = allSubOrders.find((s) => s.id === subOrderId);
      if (!subOrder) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con',
        });
      }

      if (subOrder.orderStatus !== SubOrderStatus.PENDING) {
        throw new ConflictException({
          code: 'SUB_ORDER_ALREADY_PROCESSED',
          message:
            'Chỉ có thể hủy đơn hàng con khi đang ở trạng thái chờ xác nhận (PENDING)',
        });
      }

      // Bước 2: Rẽ nhánh hoàn kho + hoàn tiền theo trạng thái thanh toán của đơn tổng
      if (
        order.paymentStatus === OrderPaymentStatus.PAID ||
        order.paymentStatus === OrderPaymentStatus.PARTIALLY_REFUNDED
      ) {
        await this.cancelSubOrderAndRefundEscrowInsideTx(manager, {
          order,
          subOrder,
          reason: effectiveReason,
          refundReasonType: RefundReasonType.BUYER_CANCELLED_BEFORE_CONFIRM,
          refundAdminNote: `Người mua hủy đơn con trước khi HTX xác nhận: ${effectiveReason}`,
          walletNote: `Thu hồi tiền tạm giữ do Buyer hủy đơn trước khi HTX xác nhận (${effectiveReason})`,
        });
      } else if (
        order.paymentStatus === OrderPaymentStatus.UNPAID ||
        order.paymentStatus === OrderPaymentStatus.PENDING
      ) {
        await this.restoreBatchesInsideTx(manager, subOrder.id);

        subOrder.orderStatus = SubOrderStatus.CANCELLED;
        subOrder.rejectReason = effectiveReason;
        await manager.save(SubOrder, subOrder);

        // Vô hiệu hóa mọi phiên thanh toán PENDING cũ tránh IPN/QR cũ lệch tổng tiền
        const pendingPayments = await manager
          .createQueryBuilder(Payment, 'pay')
          .where('pay.orderId = :orderId', { orderId: order.id })
          .andWhere('pay.status = :pending', {
            pending: PaymentAttemptStatus.PENDING,
          })
          .orderBy('pay.id', 'ASC')
          .setLock('pessimistic_write')
          .getMany();

        for (const pay of pendingPayments) {
          pay.status = PaymentAttemptStatus.EXPIRED;
        }
        if (pendingPayments.length > 0) {
          await manager.save(Payment, pendingPayments);
        }

        const remainingSubOrders = allSubOrders.filter(
          (s) => s.orderStatus !== SubOrderStatus.CANCELLED,
        );
        if (remainingSubOrders.length === 0) {
          order.paymentStatus = OrderPaymentStatus.FAILED;
        } else {
          // Đơn chưa trả tiền gồm nhiều HTX: cập nhật lại tiền đơn tổng theo các đơn con còn hoạt động
          const nextSubTotal = remainingSubOrders.reduce(
            (sum, item) => sum + Math.round(Number(item.subTotal)),
            0,
          );
          const nextShippingFee = remainingSubOrders.reduce(
            (sum, item) => sum + Math.round(Number(item.shippingFee)),
            0,
          );
          order.subTotal = nextSubTotal;
          order.shippingFee = nextShippingFee;
          order.totalAmount = nextSubTotal + nextShippingFee;
          order.paymentStatus = OrderPaymentStatus.UNPAID;
        }
        await manager.save(Order, order);
      } else {
        throw new ConflictException({
          code: 'ORDER_NOT_CANCELLABLE',
          message: `Đơn hàng đang ở trạng thái ${order.paymentStatus}, không thể hủy đơn con`,
        });
      }

      // Bước 3: Nạp lại đầy đủ thông tin đơn con trả về cho Buyer
      const reloaded = await this.ordersQueryRepository.findSubOrderDetailById(
        subOrderId,
        manager,
      );
      if (!reloaded) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con sau khi hủy',
        });
      }
      return reloaded;
    });
  }

  /**
   * Helper dùng chung cho `#20 reject` và Cronjob `expireOverdueConfirmSubOrders` (quá hạn 24h confirm):
   * hoàn kho FEFO theo đúng từng lô, đánh dấu `CANCELLED` + `rejectReason`,
   * hoàn trừ `escrowBalance` / `SplitLedger` nếu đã `PAID`, tạo phiếu `Refund` và chờ xác nhận hoàn tiền.
   */
  async cancelSubOrderAndRefundEscrowInsideTx(
    manager: EntityManager,
    params: {
      order: Order;
      subOrder: SubOrder;
      reason: string;
      refundReasonType: RefundReasonType;
      refundAdminNote: string;
      walletNote: string;
    },
  ): Promise<void> {
    const {
      order,
      subOrder,
      reason,
      refundReasonType,
      refundAdminNote,
      walletNote,
    } = params;

    await this.restoreBatchesInsideTx(manager, subOrder.id);

    subOrder.orderStatus = SubOrderStatus.CANCELLED;
    subOrder.rejectReason = reason;
    await manager.save(SubOrder, subOrder);

    if (
      order.paymentStatus === OrderPaymentStatus.PAID ||
      order.paymentStatus === OrderPaymentStatus.PARTIALLY_REFUNDED
    ) {
      const ledger = await manager.findOne(SplitLedger, {
        where: { subOrderId: subOrder.id },
        lock: { mode: 'pessimistic_write' },
      });

      if (ledger && ledger.escrowStatus === EscrowStatus.HELD) {
        const cooperative = await manager.findOne(Cooperative, {
          where: { id: subOrder.coopId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!cooperative) {
          throw new NotFoundException({
            code: 'COOPERATIVE_NOT_FOUND',
            message: 'Không tìm thấy hợp tác xã để hoàn trừ ví tạm giữ',
          });
        }
        if (cooperative.escrowBalance < ledger.netCoopAmount) {
          throw new ConflictException({
            code: 'INSUFFICIENT_ESCROW_BALANCE',
            message: 'Số dư ví tạm giữ của hợp tác xã không đủ để hoàn đơn',
          });
        }

        cooperative.escrowBalance -= ledger.netCoopAmount;
        await manager.save(Cooperative, cooperative);

        ledger.escrowStatus = EscrowStatus.REFUND_PENDING;
        await manager.save(SplitLedger, ledger);

        await manager.save(
          WalletTransaction,
          manager.create(WalletTransaction, {
            coopId: cooperative.id,
            subOrderId: subOrder.id,
            payoutBatchId: null,
            bucket: WalletBucket.ESCROW,
            entryType: WalletTransactionType.ESCROW_REFUND_DEDUCT,
            amount: -ledger.netCoopAmount,
            balanceAfter: cooperative.escrowBalance,
            note: walletNote,
          }),
        );

        await manager.save(
          Refund,
          manager.create(Refund, {
            orderId: order.id,
            subOrderId: subOrder.id,
            paymentId: await reservePaidRefund(
              manager,
              order,
              ledger.grossAmount,
            ),
            buyerId: order.buyerId,
            amount: ledger.grossAmount,
            reasonType: refundReasonType,
            status: RefundStatus.PENDING,
            adminNote: refundAdminNote,
          }),
        );
      } else {
        throw new ConflictException({
          code: 'INVALID_ESCROW_STATUS',
          message:
            'Không thể hủy đơn đã thu tiền khi thiếu khoản ký quỹ đang giữ.',
        });
      }
    }
  }

  /**
   * Hoàn trả tồn kho về đúng từng lô `product_batches` đã trừ của 1 `SubOrder` theo `batchIds.sort()`.
   */
  async restoreBatchesInsideTx(
    manager: EntityManager,
    subOrderId: string,
  ): Promise<void> {
    const items = await manager.find(SubOrderItem, {
      where: { subOrderId },
    });

    const restoreQtyByBatchId = new Map<string, number>();
    for (const item of items) {
      restoreQtyByBatchId.set(
        item.batchId,
        (restoreQtyByBatchId.get(item.batchId) ?? 0) + item.quantity,
      );
    }

    const sortedBatchIds = Array.from(restoreQtyByBatchId.keys()).sort();
    if (sortedBatchIds.length === 0) {
      return;
    }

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

  private async lockOrderAndSubOrder(
    manager: EntityManager,
    subOrderId: string,
  ): Promise<{ order: Order; subOrder: SubOrder }> {
    const subOrderMeta = await manager.findOne(SubOrder, {
      select: { id: true, orderId: true },
      where: { id: subOrderId },
    });
    if (!subOrderMeta) {
      throw new NotFoundException({
        code: 'SUB_ORDER_NOT_FOUND',
        message: 'Không tìm thấy đơn hàng con',
      });
    }

    const order = await manager.findOne(Order, {
      where: { id: subOrderMeta.orderId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Không tìm thấy đơn hàng tổng tương ứng',
      });
    }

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

    return { order, subOrder };
  }
}
