import type { AuthUserResponse } from '../../auth/interfaces/auth.interface.js';
import type { User } from '../entities/user.entity.js';

export function toAuthUserResponse(user: User): AuthUserResponse {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    accountStatus: user.accountStatus,
  };
}

