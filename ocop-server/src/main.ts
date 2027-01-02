import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { json, urlencoded } from 'express';
import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import paymentConfig from './config/payment.config.js';
import { startVnpayTunnel } from './dev/vnpay-tunnel.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');
  app.use(compression());
  app.use(json({ limit: '10mb' }));
  app.use(urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  const frontendUrls = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map((url) => url.trim())
    : true;

  app.enableCors({
    origin: frontendUrls,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  const server = await app.listen(process.env.PORT ?? 3000);
  if (
    process.env.npm_lifecycle_event === 'start:dev' &&
    process.env.NODE_ENV !== 'production' &&
    process.env.NGROK_ENABLED === 'true'
  ) {
    app.enableShutdownHooks(['SIGINT', 'SIGTERM']);
    void startVnpayTunnel(server, app.get(paymentConfig.KEY));
  }
}

await bootstrap();
