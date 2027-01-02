import { Logger } from '@nestjs/common';
import { SubOrderStatus } from '../../../common/enums/index.js';
import { SubOrder } from '../entities/sub-order.entity.js';
import { toMasterOrderResponse } from '../mappers/order.mapper.js';
import { Order } from '../entities/order.entity.js';
import type { OrdersCommandRepository } from '../repositories/orders-command.repository.js';
import { ConfirmHtxSubOrderUseCase } from '../use-cases/confirm-htx-sub-order.use-case.js';
import { DeliverySimulationService } from './delivery-simulation.service.js';

describe('Mô phỏng giao đơn sau khi HTX xác nhận', () => {
  const repo = {
    confirmSubOrderWithLock: vi.fn(),
    shipSubOrderWithLock: vi.fn(),
    deliverSubOrderWithLock: vi.fn(),
  };
  const orders = repo as unknown as OrdersCommandRepository;
  let simulation: DeliverySimulationService;
  let confirm: ConfirmHtxSubOrderUseCase;
  let order: SubOrder;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv('ENABLE_DELIVERY_SIMULATION', 'true');
    vi.stubEnv('NODE_ENV', 'development');
    vi.resetAllMocks();
    simulation = new DeliverySimulationService(orders);
    confirm = new ConfirmHtxSubOrderUseCase(orders, simulation);
    order = Object.assign(new SubOrder(), {
      id: 'sub-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.CONFIRMED,
      confirmedAt: new Date(),
    });
    repo.confirmSubOrderWithLock.mockResolvedValue(order);
  });

  afterEach(() => {
    simulation.onModuleDestroy();
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('trả cùng giờ giao cho Buyer và HTX, gửi sau 5 giây, giao đúng một lần sau 30–60 giây', async () => {
    const result = await confirm.execute(order.coopId, order.id);
    const due = result.simulatedDeliveryAt!.getTime() - Date.now();
    expect(due).toBeGreaterThanOrEqual(30_000);
    expect(due).toBeLessThanOrEqual(60_000);
    simulation.schedule(order);
    const master = Object.assign(new Order(), { subOrders: [order] });
    const detail = toMasterOrderResponse(master, simulation.deliveryTimes);
    expect(detail.subOrders[0].simulatedDeliveryAt).toEqual(
      result.simulatedDeliveryAt,
    );
    await vi.advanceTimersByTimeAsync(4999);
    expect(repo.shipSubOrderWithLock).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(repo.shipSubOrderWithLock).toHaveBeenCalledExactlyOnceWith(
      'coop-1',
      'sub-1',
    );
    await vi.advanceTimersByTimeAsync(due - 5001);
    expect(repo.deliverSubOrderWithLock).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(repo.deliverSubOrderWithLock).toHaveBeenCalledExactlyOnceWith(
      'coop-1',
      'sub-1',
    );
    expect(simulation.deliveryTimes.size).toBe(0);
  });

  it.each([
    ['NODE_ENV', 'production'],
    ['ENABLE_DELIVERY_SIMULATION', 'false'],
  ])('không tự giao khi %s=%s', async (key, value) => {
    vi.stubEnv(key, value);
    const result = await confirm.execute(order.coopId, order.id);
    expect(result.simulatedDeliveryAt).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('không hẹn giao nếu giao dịch xác nhận không thành công', async () => {
    repo.confirmSubOrderWithLock.mockRejectedValueOnce(
      new Error('PAYMENT_REQUIRED'),
    );
    await expect(confirm.execute(order.coopId, order.id)).rejects.toThrow(
      'PAYMENT_REQUIRED',
    );
    expect(vi.getTimerCount()).toBe(0);
  });

  it('không giao thay khi bàn giao thất bại và không ảnh hưởng đơn khác', async () => {
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
    repo.shipSubOrderWithLock.mockRejectedValueOnce(
      new Error('SUB_ORDER_INVALID_STATUS'),
    );
    simulation.schedule(order);
    simulation.schedule(
      Object.assign(new SubOrder(), order, { id: 'sub-2', coopId: 'coop-2' }),
    );
    await vi.advanceTimersByTimeAsync(60_000);
    expect(repo.deliverSubOrderWithLock).toHaveBeenCalledExactlyOnceWith(
      'coop-2',
      'sub-2',
    );
    expect(simulation.deliveryTimes.size).toBe(0);
  });

  it('dừng hẹn giờ khi tắt dịch vụ giữa chuyến', async () => {
    simulation.schedule(order);
    await vi.advanceTimersByTimeAsync(5000);
    simulation.onModuleDestroy();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(repo.deliverSubOrderWithLock).not.toHaveBeenCalled();
    expect(simulation.deliveryTimes.size).toBe(0);
  });
});
