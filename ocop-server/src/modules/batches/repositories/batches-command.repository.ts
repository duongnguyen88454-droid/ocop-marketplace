import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductBatch } from '../entities/product-batch.entity.js';
import type { CreateProductBatchInput } from '../interfaces/batch.interface.js';

/**
 * Repository chuyên trách các thao tác GHI (Command) cho bảng `product_batches`.
 */
@Injectable()
export class BatchesCommandRepository {
  constructor(
    @InjectRepository(ProductBatch)
    private readonly batchRepo: Repository<ProductBatch>,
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
}

