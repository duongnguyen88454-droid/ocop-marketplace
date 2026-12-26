import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import type { PublicCooperativeProfile } from './interfaces/cooperative-public.interface.js';
import { GetPublicCooperativeProfileUseCase } from './use-cases/get-public-cooperative-profile.use-case.js';

/**
 * Controller công khai cho hồ sơ gian hàng Hợp tác xã (`/api/v1/cooperatives`).
 * Không gắn `JwtAuthGuard` để khách vãng lai/Buyer xem thông tin HTX trước khi đặt hàng.
 */
@Controller('cooperatives')
export class PublicCooperativesController {
  constructor(
    private readonly getPublicCooperativeProfileUseCase: GetPublicCooperativeProfileUseCase,
  ) {}

  // API #9: GET /api/v1/cooperatives/:coopId
  @Get(':coopId')
  getPublicCooperativeProfile(
    @Param('coopId', ParseUUIDPipe) coopId: string,
  ): Promise<PublicCooperativeProfile> {
    return this.getPublicCooperativeProfileUseCase.execute(coopId);
  }
}
