import { IsBoolean, IsOptional } from 'class-validator';

/**
 * DTO cho endpoint Demo tua nhanh thời gian giải ngân Escrow (`POST /api/v1/demo/payments/sub-orders/:subOrderId/fast-forward-escrow`).
 */
export class FastForwardEscrowDto {
  @IsOptional()
  @IsBoolean({ message: 'autoRelease phải là boolean' })
  autoRelease?: boolean;
}
