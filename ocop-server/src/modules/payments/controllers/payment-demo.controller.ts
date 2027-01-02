import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { Role } from '../../../common/enums/index.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../common/guards/roles.guard.js';
import { FastForwardEscrowDto } from '../dto/fast-forward-escrow.dto.js';
import { PaymentDemoEnabledGuard } from '../guards/payment-demo-enabled.guard.js';
import type { DemoFastForwardEscrowResponse } from '../interfaces/payout-batch.interface.js';
import { DemoFastForwardEscrowUseCase } from '../use-cases/demo-fast-forward-escrow.use-case.js';
import {
  type DemoCronRunSummary,
  DemoRunCronUseCase,
} from '../use-cases/demo-run-cron.use-case.js';

/**
 * Công cụ quản trị tại /api/v1/demo/payments để tua nhanh Escrow và chạy cron.
 * PaymentDemoEnabledGuard -> JwtAuthGuard -> RolesGuard(ADMIN).
 */
@Controller('demo/payments')
@UseGuards(PaymentDemoEnabledGuard, JwtAuthGuard, RolesGuard)
export class PaymentDemoController {
  constructor(
    private readonly demoFastForwardEscrowUseCase: DemoFastForwardEscrowUseCase,
    private readonly demoRunCronUseCase: DemoRunCronUseCase,
  ) {}

  // POST /api/v1/demo/payments/sub-orders/:subOrderId/fast-forward-escrow (Tua nhanh 48h Escrow về quá khứ)
  @Post('sub-orders/:subOrderId/fast-forward-escrow')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  fastForwardEscrow(
    @Param('subOrderId', ParseUUIDPipe) subOrderId: string,
    @Body() dto: FastForwardEscrowDto,
  ): Promise<DemoFastForwardEscrowResponse> {
    return this.demoFastForwardEscrowUseCase.execute(subOrderId, dto);
  }

  // POST /api/v1/demo/payments/cron/run (Chạy tay ngay 4 Cronjob Payment/SLA/Escrow phục vụ Demo)
  @Post('cron/run')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  runCronNow(): Promise<DemoCronRunSummary> {
    return this.demoRunCronUseCase.execute();
  }
}
