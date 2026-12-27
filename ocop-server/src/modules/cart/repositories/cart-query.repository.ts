import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type EntityManager, In, Repository } from 'typeorm';
import { AccountStatus, ApprovalStatus } from '../../../common/enums/index.js';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import { resolveWholesalePricing } from '../../../common/utils/wholesale-price.util.js';
import { ProductBatch } from '../../batches/entities/product-batch.entity.js';
import { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import { ProductImage } from '../../products/entities/product-image.entity.js';
import { WholesaleTier } from '../../products/entities/wholesale-tier.entity.js';
import { CartItem } from '../entities/cart-item.entity.js';
import { Cart } from '../entities/cart.entity.js';
import type {
  CartGroupView,
  CartItemView,
  CartResponse,
  CartUnavailableReason,
} from '../interfaces/cart.interface.js';

interface RawBatchStockRow {
  productId: string;
  availableStock: string | number;
}

/**
 * Repository chuyên trách ĐỌC và tổng hợp dữ liệu giỏ hàng (`GET /api/v1/cart` và trả về sau khi sửa giỏ).
 *
 * Luồng hoạt động:
 * 1. Tìm giỏ hàng của Buyer (chưa có thì trả giỏ rỗng, KHÔNG tự tạo bản ghi khi chỉ đọc).
 * 2. Tải danh sách `cart_items` kèm Product -> Cooperative -> User (chủ HTX).
 * 3. Truy vấn gộp theo lô (`IN productIds`) lấy ảnh đại diện, bảng giá sỉ, chứng nhận OCOP còn hạn (UTC+7)
 *    và tổng tồn kho còn hạn để tránh lỗi N+1 query.
 * 4. Với từng món: tính động `unitPrice`, `lineTotal`, gắn cờ `isAvailable` và `unavailableReason`
 *    (không tự ý xóa món lỗi khỏi DB).
 * 5. Gom nhóm theo từng `coopId`; `group.subtotal` chỉ cộng các món hợp lệ (`isAvailable = true`).
 */
@Injectable()
export class CartQueryRepository {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem)
    private readonly cartItemRepo: Repository<CartItem>,
    @InjectRepository(ProductImage)
    private readonly imageRepo: Repository<ProductImage>,
    @InjectRepository(WholesaleTier)
    private readonly tierRepo: Repository<WholesaleTier>,
    @InjectRepository(OcopCertificate)
    private readonly certRepo: Repository<OcopCertificate>,
    @InjectRepository(ProductBatch)
    private readonly batchRepo: Repository<ProductBatch>,
  ) {}

  async buildCartResponseByBuyerId(
    buyerId: string,
    manager?: EntityManager,
  ): Promise<CartResponse> {
    const cartRepo = manager ? manager.getRepository(Cart) : this.cartRepo;
    const cartItemRepo = manager
      ? manager.getRepository(CartItem)
      : this.cartItemRepo;
    const imageRepo = manager
      ? manager.getRepository(ProductImage)
      : this.imageRepo;
    const tierRepo = manager
      ? manager.getRepository(WholesaleTier)
      : this.tierRepo;
    const certRepo = manager
      ? manager.getRepository(OcopCertificate)
      : this.certRepo;
    const batchRepo = manager
      ? manager.getRepository(ProductBatch)
      : this.batchRepo;

    // Bước 1: Tìm giỏ hàng hiện tại của Buyer
    const cart = await cartRepo.findOne({ where: { buyerId } });
    if (!cart) {
      return { groups: [], totalItems: 0, estimatedSubtotal: 0 };
    }

    // Bước 2: Lấy toàn bộ dòng giỏ hàng kèm thông tin sản phẩm, HTX và tài khoản đại diện HTX
    const cartItems = await cartItemRepo
      .createQueryBuilder('item')
      .innerJoinAndSelect('item.product', 'product')
      .innerJoinAndSelect('product.cooperative', 'coop')
      .innerJoinAndSelect('coop.user', 'coopUser')
      .where('item.cartId = :cartId', { cartId: cart.id })
      .orderBy('item.createdAt', 'ASC')
      .getMany();

    if (cartItems.length === 0) {
      return { groups: [], totalItems: 0, estimatedSubtotal: 0 };
    }

    const todayVn = getTodayVnDateString();
    const productIds = cartItems.map((item) => item.productId);

    // Bước 3: Tải song song ảnh thumbnail, bảng giá sỉ, chứng nhận OCOP còn hạn và tồn kho lô còn hạn
    const [images, tiers, validCerts, stockRows] = await Promise.all([
      imageRepo.find({
        where: { productId: In(productIds) },
        order: { sortOrder: 'ASC', createdAt: 'ASC' },
      }),
      tierRepo.find({
        where: { productId: In(productIds) },
        order: { minQuantity: 'ASC' },
      }),
      certRepo
        .createQueryBuilder('cert')
        .select('cert.productId', 'productId')
        .distinct(true)
        .where('cert.productId IN (:...productIds)', { productIds })
        .andWhere('cert.status = :approved', {
          approved: ApprovalStatus.APPROVED,
        })
        .andWhere('cert.expiryDate >= :todayVn', { todayVn })
        .getRawMany<{ productId: string }>(),
      batchRepo
        .createQueryBuilder('pb')
        .select('pb.productId', 'productId')
        .addSelect('COALESCE(SUM(pb.remainingQty), 0)', 'availableStock')
        .where('pb.productId IN (:...productIds)', { productIds })
        .andWhere('pb.expiryDate >= :todayVn', { todayVn })
        .andWhere('pb.remainingQty > 0')
        .groupBy('pb.productId')
        .getRawMany<RawBatchStockRow>(),
    ]);

    const thumbnailMap = new Map<string, string>();
    for (const img of images) {
      if (!thumbnailMap.has(img.productId)) {
        thumbnailMap.set(img.productId, img.imageUrl);
      }
    }

    const tiersMap = new Map<string, WholesaleTier[]>();
    for (const tier of tiers) {
      const list = tiersMap.get(tier.productId) ?? [];
      list.push(tier);
      tiersMap.set(tier.productId, list);
    }

    const validCertSet = new Set(validCerts.map((row) => row.productId));
    const stockMap = new Map<string, number>();
    for (const row of stockRows) {
      stockMap.set(row.productId, Number(row.availableStock ?? 0));
    }

    // Bước 4: Tính giá sỉ động, xác định trạng thái hợp lệ và gom nhóm theo HTX
    const groupsMap = new Map<string, CartGroupView>();

    for (const item of cartItems) {
      const { product } = item;
      const coop = product.cooperative;
      const coopUser = coop.user;

      const productTiers = tiersMap.get(product.id) ?? [];
      const availableStock = stockMap.get(product.id) ?? 0;
      const { moq, unitPrice, lineTotal } = resolveWholesalePricing(
        productTiers,
        item.quantity,
      );

      let unavailableReason: CartUnavailableReason | null = null;
      if (
        coop.approvalStatus !== ApprovalStatus.APPROVED ||
        coopUser.accountStatus !== AccountStatus.ACTIVE
      ) {
        unavailableReason = 'COOPERATIVE_SUSPENDED';
      } else if (!product.isActive || !validCertSet.has(product.id)) {
        unavailableReason = 'PRODUCT_UNAVAILABLE';
      } else if (item.quantity < moq) {
        unavailableReason = 'BELOW_MOQ';
      } else if (availableStock < item.quantity) {
        unavailableReason = 'OUT_OF_STOCK';
      }

      const isAvailable = unavailableReason === null;

      const itemView: CartItemView = {
        itemId: item.id,
        productId: product.id,
        productName: product.name,
        thumbnailUrl: thumbnailMap.get(product.id) ?? null,
        quantity: item.quantity,
        moq,
        availableStock,
        unitPrice,
        lineTotal,
        isAvailable,
        unavailableReason,
        tiers: productTiers.map((tier) => ({
          minQuantity: tier.minQuantity,
          unitPrice: Math.round(Number(tier.unitPrice)),
        })),
      };

      let group = groupsMap.get(coop.id);
      if (!group) {
        group = {
          coopId: coop.id,
          cooperativeName: coop.cooperativeName,
          subtotal: 0,
          items: [],
        };
        groupsMap.set(coop.id, group);
      }

      group.items.push(itemView);
      // Theo openapi.yaml: subtotal của nhóm chỉ cộng tiền hàng của các sản phẩm hợp lệ
      if (isAvailable) {
        group.subtotal = Math.round(group.subtotal + lineTotal);
      }
    }

    const groups = Array.from(groupsMap.values());
    const estimatedSubtotal = Math.round(
      groups.reduce((sum, group) => sum + group.subtotal, 0),
    );

    return {
      groups,
      totalItems: cartItems.length,
      estimatedSubtotal,
    };
  }
}
