import { randomInt } from 'node:crypto';
import { Injectable, Logger, type OnModuleDestroy } from '@nestjs/common';
import { SubOrderStatus } from '../../../common/enums/index.js';
import type { SubOrder } from '../entities/sub-order.entity.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';

// Dành 5 giây đầu cho HTX chuẩn bị hàng, tính trong tổng thời gian giao.
const PREPARATION_MS = 5_000;

/**
 * Mô phỏng vận chuyển sau POST /api/v1/htx/sub-orders/:subOrderId/confirm.
 * Chỉ lên lịch cho đơn vừa xác nhận trên BE này, không quét đơn cũ trong DB chung.
 * Dùng cùng transaction với các API /ship và /deliver để tránh ghi nhận giao hai lần.
 */
@Injectable()
export class DeliverySimulationService implements OnModuleDestroy {
  private readonly logger = new Logger(DeliverySimulationService.name);
  private readonly deadlines = new Map<string, Date>();
  private readonly timers = new Map<string, NodeJS.Timeout>();

  constructor(private readonly orders: OrdersCommandRepository) {}

  // Cho các API danh sách và chi tiết đọc cùng mốc giao, kể cả sau khi tải lại trang.
  get deliveryTimes(): ReadonlyMap<string, Date> {
    return this.deadlines;
  }

  schedule(order: SubOrder): void {
    if (
      process.env.ENABLE_DELIVERY_SIMULATION !== 'true' ||
      process.env.NODE_ENV === 'production' ||
      order.orderStatus !== SubOrderStatus.CONFIRMED ||
      !order.confirmedAt ||
      this.deadlines.has(order.id)
    )
      return;

    // Bước 1: Chọn thời lượng một lần cho từng đơn con sau khi xác nhận đã commit.
    const start = order.confirmedAt.getTime();
    const deadline = new Date(start + randomInt(30, 61) * 1000);
    this.deadlines.set(order.id, deadline);
    this.runAt(order.id, start + PREPARATION_MS, async () => {
      // Bước 2: Chỉ giao khi bàn giao vận chuyển thành công.
      await this.orders.shipSubOrderWithLock(order.coopId, order.id);
      if (!this.deadlines.has(order.id)) return;
      this.runAt(order.id, deadline.getTime(), async () => {
        // Bước 3: Cộng số đã bán và bắt đầu giữ tiền 48h, không xác nhận thay Buyer.
        await this.orders.deliverSubOrderWithLock(order.coopId, order.id);
        this.deadlines.delete(order.id);
      });
    });
  }

  // Dùng mốc tuyệt đối để thời gian xử lý bước trước không cộng dồn vào bộ đếm.
  private runAt(id: string, at: number, task: () => Promise<void>): void {
    const timer = setTimeout(
      () => {
        this.timers.delete(id);
        void task().catch((error: unknown) => {
          this.deadlines.delete(id);
          this.logger.warn(`Dừng mô phỏng giao đơn ${id}: ${String(error)}`);
        });
      },
      Math.max(0, at - Date.now()),
    );
    this.timers.set(id, timer);
  }

  onModuleDestroy(): void {
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
    this.deadlines.clear();
  }
}
