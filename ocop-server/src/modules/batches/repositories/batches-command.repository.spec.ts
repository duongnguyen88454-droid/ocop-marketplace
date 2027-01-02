import type { DataSource, Repository } from 'typeorm';
import { SubOrderItem } from '../../orders/entities/sub-order-item.entity.js';
import type { ProductBatch } from '../entities/product-batch.entity.js';
import { BatchesCommandRepository } from './batches-command.repository.js';

function setup(remainingQty: number, hasTransactions: boolean) {
  const batch = { initialQty: 100, remainingQty, expiryDate: '2099-12-31' };
  const manager = {
    createQueryBuilder: vi.fn().mockReturnThis(),
    setLock: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    getOne: vi.fn().mockResolvedValue(batch),
    findOne: vi.fn().mockResolvedValue({ coopId: 'coop' }),
    existsBy: vi.fn().mockResolvedValue(hasTransactions),
    save: vi.fn().mockResolvedValue(batch),
  };
  const dataSource = {
    transaction: (run: (tx: typeof manager) => unknown) => run(manager),
  } as unknown as DataSource;
  const repo = new BatchesCommandRepository(
    {} as Repository<ProductBatch>,
    dataSource,
  );
  return {
    manager,
    update: (qty: number) => repo.updateRemainingQtyWithLock('lot', 'coop', qty),
  };
}

describe('Điều chỉnh tồn kho theo lịch sử giao dịch của lô', () => {
  it.each([20, 100, 0])('chặn tăng từ %i kể cả sau hoàn kho', async (qty) => {
    const { manager, update } = setup(qty, true);
    await expect(update(qty + 1)).rejects.toMatchObject({
      status: 409,
      response: { code: 'BATCH_QTY_INCREASE_FORBIDDEN' },
    });
    expect(manager.existsBy).toHaveBeenCalledWith(SubOrderItem, { batchId: 'lot' });
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('cho giảm về 0 sau giao dịch', async () => {
    await expect(setup(20, true).update(0)).resolves.toMatchObject({
      batch: { initialQty: 100, remainingQty: 0 },
      hasTransactions: true,
    });
  });

  it.each([[30, 100], [120, 120]])('cho tăng lên %i trước giao dịch', async (qty, initialQty) => {
    await expect(setup(20, false).update(qty)).resolves.toMatchObject({
      batch: { initialQty, remainingQty: qty },
      hasTransactions: false,
    });
  });
});
