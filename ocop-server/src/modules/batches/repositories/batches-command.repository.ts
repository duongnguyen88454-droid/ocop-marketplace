import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { SubOrderItem } from '../../orders/entities/sub-order-item.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { ProductBatch } from '../entities/product-batch.entity.js';
import type {
  CreateProductBatchInput,
  DeletedBatchResult,
} from '../interfaces/batch.interface.js';
import { getTodayIsoDate } from '../mappers/batch.mapper.js';

/**
 * Repository chuyên trách các thao tác GHI (Command) cho bảng `product_batches`.
 */
@Injectable()
export class BatchesCommandRepository {
  constructor(
    @InjectRepository(ProductBatch)
    private readonly batchRepo: Repository<ProductBatch>,
    private readonly dataSource: DataSource,
  ) {}

  async createBatch(input: CreateProductBatchInput): Promise<ProductBatch> {
    const entity = this.batchRepo.create({
      productId: input.productId,
      batchCode: input.batchCode,
      originDate: input.originDate,
      expiryDate: input.expiryDate,
      initialQty: input.initialQty,
      remainingQty: input.remainingQty,
      qrCodeUrl: input.qrCodeUrl,
    });

    return this.batchRepo.save(entity);
  }

  // Điều chỉnh remainingQty trong Transaction có khóa pessimistic_write (FOR UPDATE)
  // giúp tránh race condition với đơn đặt hàng trừ kho FEFO đồng thời
  async updateRemainingQtyWithLock(
    batchId: string,
    coopId: string,
    remainingQty: number,
  ): Promise<{ batch: ProductBatch; hasTransactions: boolean }> {
    return this.dataSource.transaction(async (manager) => {
      // Khóa duy nhất dòng product_batches bằng FOR UPDATE trước khi đọc và cập nhật
      const batch = await manager
        .createQueryBuilder(ProductBatch, 'batch')
        .setLock('pessimistic_write')
        .where('batch.id = :batchId', { batchId })
        .getOne();

      if (!batch) {
        throw new NotFoundException({
          code: 'BATCH_NOT_FOUND',
          message: 'Không tìm thấy lô hàng',
        });
      }

      // Kiểm tra sản phẩm chứa lô có thuộc đúng HTX đang đăng nhập không
      const product = await manager.findOne(Product, {
        where: { id: batch.productId },
        select: { id: true, coopId: true },
      });

      if (!product || product.coopId !== coopId) {
        throw new ForbiddenException({
          code: 'BATCH_FORBIDDEN',
          message: 'Bạn không có quyền chỉnh sửa lô hàng của hợp tác xã khác',
        });
      }

      // Chặn chỉnh sửa lô đã quá hạn sử dụng
      const normalizedExpiry = String(batch.expiryDate).slice(0, 10);
      if (normalizedExpiry < getTodayIsoDate()) {
        throw new ConflictException({
          code: 'BATCH_EXPIRED',
          message: 'Lô hàng đã hết hạn sử dụng, không thể chỉnh sửa',
        });
      }

      // Đọc lịch sử sau khi khóa lô để thấy cả đơn vừa đặt và đơn đã hoàn kho.
      const hasTransactions = await manager.existsBy(SubOrderItem, { batchId });
      if (hasTransactions && remainingQty > batch.remainingQty) {
        throw new ConflictException({
          code: 'BATCH_QTY_INCREASE_FORBIDDEN',
          message: 'Lô đã phát sinh giao dịch, chỉ được giảm tồn kho.',
        });
      }

      if (!hasTransactions && remainingQty > batch.initialQty) {
        batch.initialQty = remainingQty;
      }
      batch.remainingQty = remainingQty;
      return { batch: await manager.save(ProductBatch, batch), hasTransactions };
    });
  }

  // Xóa lô hàng nhập sai trong Transaction có khóa pessimistic_write (FOR UPDATE)
  // Chỉ cho phép xóa khi chưa phát sinh xuất bán (remainingQty === initialQty)
  async deleteBatchWithLock(
    batchId: string,
    coopId: string,
  ): Promise<DeletedBatchResult> {
    return this.dataSource.transaction(async (manager) => {
      const batch = await manager
        .createQueryBuilder(ProductBatch, 'batch')
        .setLock('pessimistic_write')
        .where('batch.id = :batchId', { batchId })
        .getOne();

      if (!batch) {
        throw new NotFoundException({
          code: 'BATCH_NOT_FOUND',
          message: 'Không tìm thấy lô hàng',
        });
      }

      const product = await manager.findOne(Product, {
        where: { id: batch.productId },
        select: { id: true, coopId: true },
      });

      if (!product || product.coopId !== coopId) {
        throw new ForbiddenException({
          code: 'BATCH_FORBIDDEN',
          message: 'Bạn không có quyền xóa lô hàng của hợp tác xã khác',
        });
      }

      // Nếu remainingQty khác initialQty tức là đã có đơn hàng trừ kho -> chặn xóa (409)
      if (batch.remainingQty !== batch.initialQty) {
        throw new ConflictException({
          code: 'BATCH_ALREADY_USED',
          message: 'Lô hàng đã phát sinh xuất bán, không thể xóa',
        });
      }

      await manager.delete(ProductBatch, { id: batch.id });

      return {
        id: batch.id,
        batchCode: batch.batchCode,
      };
    });
  }
}

