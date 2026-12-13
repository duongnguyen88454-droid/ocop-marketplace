import { Injectable } from '@nestjs/common';
import type { User } from '../../users/entities/user.entity.js';
import { toAuthUserResponse } from '../../users/mappers/user.mapper.js';
import type { AuthUserResponse } from '../interfaces/auth.interface.js';

@Injectable()
export class GetMeUseCase {
  execute(user: User): AuthUserResponse {
    return toAuthUserResponse(user);
  }
}

