import { Body, Controller, Get, Patch, Query, UseGuards } from '@nestjs/common';
import { CurrentCooperative } from '../../../common/decorators/current-cooperative.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import type { PaginatedResult } from '../../../common/dto/index.js';
import { Role } from '../../../common/enums/index.js';
import { ApprovedHtxGuard } from '../../../common/guards/approved-htx.guard.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../common/guards/roles.guard.js';
import type { Cooperative } from '../../users/entities/cooperative.entity.js';
import { ListWalletTransactionsQueryDto } from '../dto/list-wallet-transactions.query.dto.js';
import { UpdateHtxBankAccountDto } from '../dto/update-htx-bank-account.dto.js';
import type {
  HtxBankAccountView,
  HtxWalletSummaryResponse,
  WalletTransactionItemResponse,
} from '../interfaces/wallet.interface.js';
import { GetHtxWalletUseCase } from '../use-cases/get-htx-wallet.use-case.js';
import { ListHtxWalletTransactionsUseCase } from '../use-cases/list-htx-wallet-transactions.use-case.js';
import { UpdateHtxBankAccountUseCase } from '../use-cases/update-htx-bank-account.use-case.js';

/**
 * Controller Ví nội bộ & Tài khoản ngân hàng pháp nhân cho HTX đã duyệt (`/api/v1/htx/...`).
 */
@Controller('htx')
@UseGuards(JwtAuthGuard, RolesGuard, ApprovedHtxGuard)
@Roles(Role.HTX)
export class HtxWalletController {
  constructor(
    private readonly getHtxWalletUseCase: GetHtxWalletUseCase,
    private readonly listHtxWalletTransactionsUseCase: ListHtxWalletTransactionsUseCase,
    private readonly updateHtxBankAccountUseCase: UpdateHtxBankAccountUseCase,
  ) {}

  // GET /api/v1/htx/wallet (Số dư ví tạm giữ & khả dụng)
  @Get('wallet')
  getWallet(
    @CurrentCooperative() cooperative: Cooperative,
  ): Promise<HtxWalletSummaryResponse> {
    return this.getHtxWalletUseCase.execute(cooperative.id);
  }

  // GET /api/v1/htx/wallet/transactions?bucket=...&entryType=...&page=1&limit=10
  @Get('wallet/transactions')
  listWalletTransactions(
    @CurrentCooperative() cooperative: Cooperative,
    @Query() query: ListWalletTransactionsQueryDto,
  ): Promise<PaginatedResult<WalletTransactionItemResponse>> {
    return this.listHtxWalletTransactionsUseCase.execute(cooperative.id, query);
  }

  // PATCH /api/v1/htx/bank-account (Khai báo STK ngân hàng pháp nhân HTX nhận chi trả tuần)
  @Patch('bank-account')
  updateBankAccount(
    @CurrentCooperative() cooperative: Cooperative,
    @Body() dto: UpdateHtxBankAccountDto,
  ): Promise<HtxBankAccountView> {
    return this.updateHtxBankAccountUseCase.execute(cooperative.id, dto);
  }
}
