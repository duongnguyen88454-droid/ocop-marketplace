import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type EntityManager, Repository } from 'typeorm';
import {
  OrderPaymentStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { Order } from '../entities/order.entity.js';
import { SubOrder } from '../entities/sub-order.entity.js';

export interface FindBuyerOrdersParams {
  buyerId: string;
  status?: string;
  page: number;
  limit: number;
}

export interface FindHtxSubOrdersParams {
  coopId: string;
  keyword?: string;
  status?: SubOrderStatus;
  page: number;
  limit: number;
}

const PAYMENT_ONLY_STATUSES = new Set<string>([
  OrderPaymentStatus.UNPAID,
  OrderPaymentStatus.PAID,
  OrderPaymentStatus.FAILED,
  OrderPaymentStatus.REFUNDED,
  OrderPaymentStatus.PARTIALLY_REFUNDED,
]);

/**
 * Repository chuyên trách ĐỌC đơn tổng và đơn con (Cụm 4 Đọc: `#16`, `#17`, `#18`).
 *
 * Kỹ thuật phân trang 2 bước (ID-first pagination):
 * - Bước 1: Đếm `total` và lấy danh sách `id` đúng trang hiện tại (không JOIN bảng `1-N` nên không bị lệch `LIMIT`).
 * - Bước 2: Load đầy đủ quan hệ (`subOrders`, `cooperative`, `items`, `batch`) theo `IN (:...ids)` và sắp đúng thứ tự.
 */
@Injectable()
export class OrdersQueryRepository {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(SubOrder)
    private readonly subOrderRepo: Repository<SubOrder>,
  ) {}

  /**
   * API #16: Lấy danh sách đơn tổng của Buyer đang đăng nhập (mới nhất lên đầu).
   */
  async findBuyerOrders(
    params: FindBuyerOrdersParams,
  ): Promise<{ items: Order[]; total: number }> {
    const baseQb = this.orderRepo
      .createQueryBuilder('ord')
      .where('ord.buyerId = :buyerId', { buyerId: params.buyerId });

    // Nếu lọc theo status: phân biệt trạng thái thanh toán (orders) vs trạng thái đơn con (sub_orders)
    if (params.status) {
      if (params.status === OrderPaymentStatus.PENDING) {
        baseQb.andWhere(
          `(ord.payment_status = :status OR EXISTS (
            SELECT 1 FROM sub_orders so
            WHERE so.order_id = ord.id AND so.order_status = :status
          ))`,
          { status: params.status },
        );
      } else if (PAYMENT_ONLY_STATUSES.has(params.status)) {
        baseQb.andWhere('ord.paymentStatus = :status', {
          status: params.status,
        });
      } else {
        baseQb.andWhere(
          `EXISTS (
            SELECT 1 FROM sub_orders so
            WHERE so.order_id = ord.id AND so.order_status = :status
          )`,
          { status: params.status },
        );
      }
    }

    const total = await baseQb.clone().getCount();
    if (total === 0) {
      return { items: [], total: 0 };
    }

    const idRows = await baseQb
      .clone()
      .select('ord.id', 'id')
      .orderBy('ord.createdAt', 'DESC')
      .offset((params.page - 1) * params.limit)
      .limit(params.limit)
      .getRawMany<{ id: string }>();

    const ids = idRows.map((row) => row.id);
    if (ids.length === 0) {
      return { items: [], total };
    }

    const loadedOrders = await this.orderRepo
      .createQueryBuilder('ord')
      .leftJoinAndSelect('ord.subOrders', 'subOrder')
      .leftJoinAndSelect('subOrder.cooperative', 'coop')
      .leftJoinAndSelect('subOrder.items', 'item')
      .leftJoinAndSelect('item.batch', 'batch')
      .where('ord.id IN (:...ids)', { ids })
      .orderBy('ord.createdAt', 'DESC')
      .addOrderBy('subOrder.createdAt', 'ASC')
      .addOrderBy('item.createdAt', 'ASC')
      .getMany();

    const byId = new Map(loadedOrders.map((order) => [order.id, order]));
    const items = ids
      .map((id) => byId.get(id))
      .filter((order): order is Order => Boolean(order));

    return { items, total };
  }

  /**
   * API #17: Lấy chi tiết 1 đơn tổng kèm toàn bộ `subOrders`, `items` và `batchCode`.
   * Hỗ trợ truyền `manager` để đọc lại đơn vừa tạo bên trong Transaction (#15).
   */
  findOrderDetailById(
    orderId: string,
    manager?: EntityManager,
  ): Promise<Order | null> {
    const repo = manager ? manager.getRepository(Order) : this.orderRepo;
    return repo
      .createQueryBuilder('ord')
      .leftJoinAndSelect('ord.subOrders', 'subOrder')
      .leftJoinAndSelect('subOrder.cooperative', 'coop')
      .leftJoinAndSelect('subOrder.items', 'item')
      .leftJoinAndSelect('item.batch', 'batch')
      .where('ord.id = :orderId', { orderId })
      .orderBy('subOrder.createdAt', 'ASC')
      .addOrderBy('item.createdAt', 'ASC')
      .getOne();
  }

  /**
   * Tìm đơn hàng tổng theo `idempotencyKey` kèm toàn bộ `subOrders` và `items`
   * để phục vụ cơ chế Idempotency-Key chống tạo đơn trùng ở API #15.
   */
  findOrderDetailByIdempotencyKey(
    idempotencyKey: string,
    manager?: EntityManager,
  ): Promise<Order | null> {
    const repo = manager ? manager.getRepository(Order) : this.orderRepo;
    return repo
      .createQueryBuilder('ord')
      .leftJoinAndSelect('ord.subOrders', 'subOrder')
      .leftJoinAndSelect('subOrder.cooperative', 'coop')
      .leftJoinAndSelect('subOrder.items', 'item')
      .leftJoinAndSelect('item.batch', 'batch')
      .where('ord.idempotencyKey = :idempotencyKey', { idempotencyKey })
      .orderBy('subOrder.createdAt', 'ASC')
      .addOrderBy('item.createdAt', 'ASC')
      .getOne();
  }

  /**
   * API #18: Lấy danh sách đơn con của HTX đang đăng nhập.
   * Hỗ trợ lọc `status` và tìm `keyword` theo mã đơn tổng (`orderCode`) hoặc tên sản phẩm trong đơn (`productName`).
   */
  async findHtxSubOrders(
    params: FindHtxSubOrdersParams,
  ): Promise<{ items: SubOrder[]; total: number }> {
    const baseQb = this.subOrderRepo
      .createQueryBuilder('subOrder')
      .innerJoin('subOrder.order', 'ord')
      .where('subOrder.coopId = :coopId', { coopId: params.coopId });

    if (params.status) {
      baseQb.andWhere('subOrder.orderStatus = :status', {
        status: params.status,
      });
    }

    const trimmedKeyword = params.keyword?.trim();
    if (trimmedKeyword) {
      baseQb.andWhere(
        `(ord.order_code ILIKE :kw OR EXISTS (
          SELECT 1
          FROM sub_order_items soi
          WHERE soi.sub_order_id = subOrder.id
            AND soi.product_name ILIKE :kw
        ))`,
        { kw: `%${trimmedKeyword}%` },
      );
    }

    const total = await baseQb.clone().getCount();
    if (total === 0) {
      return { items: [], total: 0 };
    }

    const idRows = await baseQb
      .clone()
      .select('subOrder.id', 'id')
      .orderBy('subOrder.createdAt', 'DESC')
      .offset((params.page - 1) * params.limit)
      .limit(params.limit)
      .getRawMany<{ id: string }>();

    const ids = idRows.map((row) => row.id);
    if (ids.length === 0) {
      return { items: [], total };
    }

    const loadedSubOrders = await this.subOrderRepo
      .createQueryBuilder('subOrder')
      .innerJoinAndSelect('subOrder.order', 'ord')
      .innerJoinAndSelect('subOrder.cooperative', 'coop')
      .leftJoinAndSelect('subOrder.items', 'item')
      .leftJoinAndSelect('item.batch', 'batch')
      .where('subOrder.id IN (:...ids)', { ids })
      .orderBy('subOrder.createdAt', 'DESC')
      .addOrderBy('item.createdAt', 'ASC')
      .getMany();

    const byId = new Map(loadedSubOrders.map((sub) => [sub.id, sub]));
    const items = ids
      .map((id) => byId.get(id))
      .filter((sub): sub is SubOrder => Boolean(sub));

    return { items, total };
  }

  /**
   * Tải chi tiết 1 đơn con kèm `orderCode`, `cooperative`, danh sách sản phẩm và `batchCode`.
   * Hỗ trợ truyền `manager` để đọc lại dữ liệu nhất quán ngay bên trong Transaction ghi (#19, #20).
   */
  findSubOrderDetailById(
    subOrderId: string,
    manager?: EntityManager,
  ): Promise<SubOrder | null> {
    const repo = manager
      ? manager.getRepository(SubOrder)
      : this.subOrderRepo;

    return repo
      .createQueryBuilder('subOrder')
      .innerJoinAndSelect('subOrder.order', 'ord')
      .innerJoinAndSelect('subOrder.cooperative', 'coop')
      .leftJoinAndSelect('subOrder.items', 'item')
      .leftJoinAndSelect('item.batch', 'batch')
      .where('subOrder.id = :subOrderId', { subOrderId })
      .orderBy('item.createdAt', 'ASC')
      .getOne();
  }
}
