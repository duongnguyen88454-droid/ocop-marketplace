import { Injectable } from '@nestjs/common';
import type { UpdateHtxBankAccountDto } from '../dto/update-htx-bank-account.dto.js';
import type { HtxBankAccountView } from '../interfaces/wallet.interface.js';
import { PaymentsCommandRepository } from '../repositories/payments-command.repository.js';

/**
 * Use Case: HTX cập nhật tài khoản ngân hàng pháp nhân nhận chi trả tuần (`PATCH /api/v1/htx/bank-account`).
 */
@Injectable()
export class UpdateHtxBankAccountUseCase {
  constructor(
    private readonly paymentsCommandRepository: PaymentsCommandRepository,
  ) {}

  execute(
    coopId: string,
    dto: UpdateHtxBankAccountDto,
  ): Promise<HtxBankAccountView> {
    return this.paymentsCommandRepository.updateHtxBankAccount(coopId, dto);
  }
}
