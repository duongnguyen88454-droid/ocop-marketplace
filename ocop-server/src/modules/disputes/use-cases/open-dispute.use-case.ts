import { UploadsService } from '../../uploads/uploads.service.js';
import { verifyDisputeImages } from '../utils/dispute-images.js';
import { Injectable } from '@nestjs/common';
import type { OpenDisputeDto } from '../dto/open-dispute.dto.js';
import type { DisputeResponse } from '../interfaces/dispute.interface.js';
import { DisputesCommandRepository } from '../repositories/disputes-command.repository.js';

/**
 * Use Case: Buyer mở khiếu nại ODR trên 1 đơn con đã giao (`POST /api/v1/sub-orders/:subOrderId/disputes`).
 */
@Injectable()
export class OpenDisputeUseCase {
  constructor(
    private readonly uploads: UploadsService,
    private readonly disputesCommandRepository: DisputesCommandRepository,
  ) {}

  async execute(
    buyerId: string,
    subOrderId: string,
    dto: OpenDisputeDto,
  ): Promise<DisputeResponse> {
    // Bước 1: Kiểm tra ảnh thực sự có trong kho riêng trước khi khóa tiền.
    const input = verifyDisputeImages(dto, buyerId);
    await this.uploads.checkDisputeImages([
      ...input.evidenceImageIds,
      ...input.chatScreenshotIds,
    ]);
    // Bước 2: Mở hồ sơ trong giao dịch của đơn con.
    return this.disputesCommandRepository.openDisputeWithLock(
      buyerId,
      subOrderId,
      input,
    );
  }
}
