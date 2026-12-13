import type { AccountStatus, Role } from '../../../common/enums/index.js';

export interface AuthUserResponse {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  accountStatus: AccountStatus;
}

export interface TokenResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: AuthUserResponse;
}

export interface LoginResult {
  tokenResponse: TokenResponse;
  refreshToken: string;
}

export interface LoginMeta {
  userAgent?: string | null;
  ipAddress?: string | null;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
  jti: string;
}

