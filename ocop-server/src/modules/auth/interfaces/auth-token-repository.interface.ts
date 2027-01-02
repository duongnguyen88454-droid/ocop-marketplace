export interface CreateAuthTokenInput {
  userId: string;
  passwordHash: string;
  accessToken: string;
  refreshTokenHash: string;
  accessTokenExpiresAt: Date;
  refreshTokenExpiresAt: Date;
  userAgent: string | null;
  ipAddress: string | null;
}
