import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AccountStatus, ApprovalStatus } from '../../../common/enums/index.js';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import { resolveWholesalePricing } from '../../../common/utils/wholesale-price.util.js';
import { ProductBatch } from '../../batches/entities/product-batch.entity.js';
import { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { WholesaleTier } from '../../products/entities/wholesale-tier.entity.js';
import { CartItem } from '../entities/cart-item.entity.js';
import { Cart } from '../entities/cart.entity.js';
import type { CartResponse } from '../interfaces/cart.interface.js';
import { CartQueryRepository } from './cart-query.repository.js';

/**
 * Repository chuyên trách GHI dữ liệu giỏ hàng (`POST #11`, `PATCH #12`, `DELETE #13`).
 * Toàn bộ thao tác ghi đều chạy trong Transaction và khóa dòng giỏ/món để tránh xung đột đồng thời.
 */
@Injectable()
export class CartCommandRepository {
  constructor(
    private readonly dataSource: DataSource,
    private readonly cartQueryRepository: CartQueryRepository,
  ) {}

  /**
   * API #11: Thêm sản phẩm vào giỏ (hoặc cộng dồn nếu sản phẩm đã có trong giỏ).
   * - Tự tạo `carts` cho Buyer nếu chưa có (ON CONFLICT DO NOTHING + lock `pessimistic_write`).
   * - Kiểm tra sản phẩm mở bán công khai hợp lệ (404), tổng số lượng >= MOQ (400) và <= tồn kho (409).
   */
  addItem(
    buyerId: string,
    productId: string,
    quantity: number,
  ): Promise<CartResponse> {
    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Đảm bảo Buyer có bản ghi carts và khóa dòng giỏ hàng để chống ghi đè khi bấm nhanh 2 lần
      await manager
        .createQueryBuilder()
        .insert()
        .into(Cart)
        .values({ buyerId })
        .orIgnore()
        .execute();

      const cart = await manager.findOne(Cart, {
        where: { buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!cart) {
        throw new NotFoundException({
          code: 'CART_NOT_FOUND',
          message: 'Không thể khởi tạo giỏ hàng cho tài khoản này',
        });
      }

      // Bước 2: Kiểm tra sản phẩm có đang mở bán hợp lệ không (active + HTX APPROVED/ACTIVE + OCOP còn hạn UTC+7)
      const todayVn = getTodayVnDateString();
      const product = await manager
        .createQueryBuilder(Product, 'product')
        .innerJoinAndSelect('product.cooperative', 'coop')
        .innerJoinAndSelect('coop.user', 'coopUser')
        .where('product.id = :productId', { productId })
        .andWhere('product.isActive = :isActive', { isActive: true })
        .andWhere('coop.approvalStatus = :coopApproved', {
          coopApproved: ApprovalStatus.APPROVED,
        })
        .andWhere('coopUser.accountStatus = :userActive', {
          userActive: AccountStatus.ACTIVE,
        })
        .getOne();

      const validCert = product
        ? await manager
            .createQueryBuilder(OcopCertificate, 'cert')
            .where('cert.productId = :productId', { productId })
            .andWhere('cert.status = :certApproved', {
              certApproved: ApprovalStatus.APPROVED,
            })
            .andWhere('cert.expiryDate >= :todayVn', { todayVn })
            .getOne()
        : null;

      if (!product || !validCert) {
        throw new NotFoundException({
          code: 'PRODUCT_NOT_FOUND',
          message: 'Không tìm thấy sản phẩm hoặc sản phẩm không còn mở bán',
        });
      }

      // Bước 3: Nếu sản phẩm đã có trong giỏ thì cộng dồn số lượng mới vào số lượng cũ
      const existingItem = await manager.findOne(CartItem, {
        where: { cartId: cart.id, productId },
      });
      const nextQuantity = (existingItem?.quantity ?? 0) + quantity;

      // Bước 4: Lấy bảng giá sỉ & tổng tồn kho còn hạn để kiểm tra MOQ (400) và vượt tồn (409)
      const [tiers, stockRaw] = await Promise.all([
        manager.find(WholesaleTier, {
          where: { productId },
          order: { minQuantity: 'ASC' },
        }),
        manager
          .createQueryBuilder(ProductBatch, 'pb')
          .select('COALESCE(SUM(pb.remainingQty), 0)', 'availableStock')
          .where('pb.productId = :productId', { productId })
          .andWhere('pb.expiryDate >= :todayVn', { todayVn })
          .andWhere('pb.remainingQty > 0')
          .getRawOne<{ availableStock: string | number }>(),
      ]);

      const { moq } = resolveWholesalePricing(tiers, nextQuantity);
      if (nextQuantity < moq) {
        throw new BadRequestException({
          code: 'BELOW_MOQ',
          message: `Tổng số lượng (${nextQuantity}) thấp hơn số lượng đặt tối thiểu (MOQ = ${moq})`,
        });
      }

      const availableStock = Number(stockRaw?.availableStock ?? 0);
      if (nextQuantity > availableStock) {
        throw new ConflictException({
          code: 'OUT_OF_STOCK',
          message: `Số lượng đặt (${nextQuantity}) vượt quá tồn kho khả dụng (${availableStock})`,
        });
      }

      // Bước 5: Lưu dòng giỏ hàng và đọc lại toàn bộ CartResponse đã tính giá bậc thang
      if (existingItem) {
        existingItem.quantity = nextQuantity;
        await manager.save(CartItem, existingItem);
      } else {
        const created = manager.create(CartItem, {
          cartId: cart.id,
          productId,
          quantity: nextQuantity,
        });
        await manager.save(CartItem, created);
      }

      return this.cartQueryRepository.buildCartResponseByBuyerId(
        buyerId,
        manager,
      );
    });
  }

  /**
   * API #12: Cập nhật số lượng của 1 dòng giỏ hàng.
   * - Kiểm tra tồn tại (404), đúng chủ sở hữu giỏ hàng (403),
   *   sản phẩm còn kinh doanh (409), >= MOQ (400), <= tồn kho khả dụng (409).
   */
  updateItemQuantity(
    buyerId: string,
    itemId: string,
    quantity: number,
  ): Promise<CartResponse> {
    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Khóa dòng giỏ hàng và kiểm tra quyền sở hữu
      const cartItem = await manager
        .createQueryBuilder(CartItem, 'item')
        .innerJoinAndSelect('item.cart', 'cart')
        .where('item.id = :itemId', { itemId })
        .setLock('pessimistic_write')
        .getOne();

      if (!cartItem) {
        throw new NotFoundException({
          code: 'CART_ITEM_NOT_FOUND',
          message: 'Không tìm thấy sản phẩm trong giỏ hàng',
        });
      }

      if (cartItem.cart.buyerId !== buyerId) {
        throw new ForbiddenException({
          code: 'CART_ITEM_FORBIDDEN',
          message: 'Bạn không có quyền chỉnh sửa dòng giỏ hàng của người khác',
        });
      }

      // Bước 2: Kiểm tra sản phẩm còn mở bán hợp lệ không (ngừng kinh doanh/hết hạn OCOP -> 409 Conflict)
      const todayVn = getTodayVnDateString();
      const product = await manager
        .createQueryBuilder(Product, 'product')
        .innerJoinAndSelect('product.cooperative', 'coop')
        .innerJoinAndSelect('coop.user', 'coopUser')
        .where('product.id = :productId', { productId: cartItem.productId })
        .andWhere('product.isActive = :isActive', { isActive: true })
        .andWhere('coop.approvalStatus = :coopApproved', {
          coopApproved: ApprovalStatus.APPROVED,
        })
        .andWhere('coopUser.accountStatus = :userActive', {
          userActive: AccountStatus.ACTIVE,
        })
        .getOne();

      const validCert = product
        ? await manager
            .createQueryBuilder(OcopCertificate, 'cert')
            .where('cert.productId = :productId', {
              productId: cartItem.productId,
            })
            .andWhere('cert.status = :certApproved', {
              certApproved: ApprovalStatus.APPROVED,
            })
            .andWhere('cert.expiryDate >= :todayVn', { todayVn })
            .getOne()
        : null;

      if (!product || !validCert) {
        throw new ConflictException({
          code: 'PRODUCT_UNAVAILABLE',
          message: 'Sản phẩm đã ngừng kinh doanh hoặc không còn đủ điều kiện mở bán',
        });
      }

      // Bước 3: Kiểm tra MOQ (400) và tồn kho khả dụng (409)
      const [tiers, stockRaw] = await Promise.all([
        manager.find(WholesaleTier, {
          where: { productId: cartItem.productId },
          order: { minQuantity: 'ASC' },
        }),
        manager
          .createQueryBuilder(ProductBatch, 'pb')
          .select('COALESCE(SUM(pb.remainingQty), 0)', 'availableStock')
          .where('pb.productId = :productId', {
            productId: cartItem.productId,
          })
          .andWhere('pb.expiryDate >= :todayVn', { todayVn })
          .andWhere('pb.remainingQty > 0')
          .getRawOne<{ availableStock: string | number }>(),
      ]);

      const { moq } = resolveWholesalePricing(tiers, quantity);
      if (quantity < moq) {
        throw new BadRequestException({
          code: 'BELOW_MOQ',
          message: `Số lượng (${quantity}) thấp hơn số lượng đặt tối thiểu (MOQ = ${moq})`,
        });
      }

      const availableStock = Number(stockRaw?.availableStock ?? 0);
      if (quantity > availableStock) {
        throw new ConflictException({
          code: 'OUT_OF_STOCK',
          message: `Số lượng đặt (${quantity}) vượt quá tồn kho khả dụng (${availableStock})`,
        });
      }

      // Bước 4: Cập nhật số lượng mới và trả về CartResponse đã tính lại bậc giá sỉ
      cartItem.quantity = quantity;
      await manager.save(CartItem, cartItem);

      return this.cartQueryRepository.buildCartResponseByBuyerId(
        buyerId,
        manager,
      );
    });
  }

  /**
   * API #13: Xóa 1 dòng sản phẩm khỏi giỏ hàng.
   * - Kiểm tra tồn tại (404) và đúng chủ sở hữu giỏ (403) rồi xóa bản ghi `cart_items`.
   */
  removeItem(buyerId: string, itemId: string): Promise<CartResponse> {
    return this.dataSource.transaction(async (manager) => {
      const cartItem = await manager
        .createQueryBuilder(CartItem, 'item')
        .innerJoinAndSelect('item.cart', 'cart')
        .where('item.id = :itemId', { itemId })
        .setLock('pessimistic_write')
        .getOne();

      if (!cartItem) {
        throw new NotFoundException({
          code: 'CART_ITEM_NOT_FOUND',
          message: 'Không tìm thấy sản phẩm trong giỏ hàng',
        });
      }

      if (cartItem.cart.buyerId !== buyerId) {
        throw new ForbiddenException({
          code: 'CART_ITEM_FORBIDDEN',
          message: 'Bạn không có quyền xóa dòng giỏ hàng của người khác',
        });
      }

      await manager.delete(CartItem, { id: itemId });

      return this.cartQueryRepository.buildCartResponseByBuyerId(
        buyerId,
        manager,
      );
    });
  }
}
