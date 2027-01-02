import { ConflictException, Injectable } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { toAuthUserResponse } from '../../users/mappers/user.mapper.js';
import { UsersCommandRepository } from '../../users/repositories/users-command.repository.js';
import { UsersQueryRepository } from '../../users/repositories/users-query.repository.js';
import { RegisterBuyerDto } from '../dto/register-buyer.dto.js';
import type { AuthUserResponse } from '../interfaces/auth.interface.js';

@Injectable()
export class RegisterBuyerUseCase {
  constructor(
    private readonly usersQueryRepository: UsersQueryRepository,
    private readonly usersCommandRepository: UsersCommandRepository,
  ) {}

  async execute(dto: RegisterBuyerDto): Promise<AuthUserResponse> {
    if (await this.usersQueryRepository.existsByEmail(dto.email)) {
      throw new ConflictException({
        code: 'EMAIL_ALREADY_EXISTS',
        message: 'Email đã được sử dụng',
      });
    }

    if (await this.usersQueryRepository.existsByTaxCode(dto.taxCode)) {
      throw new ConflictException({
        code: 'TAX_CODE_ALREADY_EXISTS',
        message: 'Mã số thuế đã được đăng ký',
      });
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersCommandRepository.createBuyerWithBusiness({
      email: dto.email,
      passwordHash,
      fullName: dto.fullName,
      phone: dto.phone,
      businessName: dto.businessName,
      taxCode: dto.taxCode,
      address: dto.address,
      destLat: dto.destLat,
      destLng: dto.destLng,
      marketingEmailOptIn: dto.marketingEmailOptIn ?? true,
    });

    return toAuthUserResponse(user);
  }
}

