import { registerAs } from '@nestjs/config';

export type CookieSameSite = 'lax' | 'strict' | 'none';

export interface JwtAuthConfig {
  accessSecret: string;
  refreshSecret: string;
  accessExpiresInSeconds: number;
  refreshExpiresInSeconds: number;
  cookieName: string;
  cookiePath: string;
  cookieSecure: boolean;
  cookieSameSite: CookieSameSite;
}

export default registerAs('jwt', (): JwtAuthConfig => {
  const isProd = process.env.NODE_ENV === 'production';

  const accessSecret =
    process.env.JWT_ACCESS_SECRET ??
    (isProd ? '' : 'dev-ocop-access-secret-change-me');
  const refreshSecret =
    process.env.JWT_REFRESH_SECRET ??
    (isProd ? '' : 'dev-ocop-refresh-secret-change-me');

  if (!accessSecret || !refreshSecret) {
    throw new Error(
      'Missing required environment variables: JWT_ACCESS_SECRET / JWT_REFRESH_SECRET',
    );
  }

  const sameSiteEnv = process.env.COOKIE_SAME_SITE?.toLowerCase();
  const cookieSameSite: CookieSameSite =
    sameSiteEnv === 'lax' || sameSiteEnv === 'strict' || sameSiteEnv === 'none'
      ? sameSiteEnv
      : isProd
        ? 'none'
        : 'lax';

  return {
    accessSecret,
    refreshSecret,
    accessExpiresInSeconds: Number(
      process.env.JWT_ACCESS_EXPIRES_IN_SECONDS ?? 900,
    ),
    refreshExpiresInSeconds: Number(
      process.env.JWT_REFRESH_EXPIRES_IN_SECONDS ?? 10800,
    ),
    cookieName: 'refreshToken',
    cookiePath: '/api/v1/auth',
    cookieSecure: isProd,
    cookieSameSite,
  };
});

