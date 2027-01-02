import { ConflictException, Injectable } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { toAuthUserResponse } from '../../users/mappers/user.mapper.js';
import { UsersCommandRepository } from '../../users/repositories/users-command.repository.js';
import { UsersQueryRepository } from '../../users/repositories/users-query.repository.js';
import { RegisterHtxDto } from '../dto/register-htx.dto.js';
import type { AuthUserResponse } from '../interfaces/auth.interface.js';

@Injectable()
export class RegisterHtxUseCase {
  constructor(
    private readonly usersQueryRepository: UsersQueryRepository,
    private readonly usersCommandRepository: UsersCommandRepository,
  ) {}

  async execute(dto: RegisterHtxDto): Promise<AuthUserResponse> {
    if (await this.usersQueryRepository.existsByEmail(dto.email)) {
      throw new ConflictException({
        code: 'EMAIL_ALREADY_EXISTS',
        message: 'Email đã được sử dụng',
      });
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersCommandRepository.createHtxWithCooperative({
      email: dto.email,
      passwordHash,
      fullName: dto.fullName,
      phone: dto.phone,
      cooperativeName: dto.cooperativeName,
      provinceCode: dto.provinceCode,
      address: dto.address,
      destLat: dto.destLat,
      destLng: dto.destLng,
      businessLicenseUrl: dto.businessLicenseUrl,
    });

    return toAuthUserResponse(user);
  }
}

