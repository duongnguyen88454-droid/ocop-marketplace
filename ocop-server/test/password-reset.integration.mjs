import 'reflect-metadata';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { PasswordResetController } from '../dist/modules/auth/password-reset.controller.js';
import { PasswordResetService } from '../dist/modules/auth/services/password-reset.service.js';
import { PasswordResetMailService } from '../dist/modules/auth/services/password-reset-mail.service.js';
import { PasswordResetCommandRepository } from '../dist/modules/auth/repositories/password-reset-command.repository.js';
import { ForgotPasswordUseCase } from '../dist/modules/auth/use-cases/forgot-password.use-case.js';
import { VerifyResetOtpUseCase } from '../dist/modules/auth/use-cases/verify-reset-otp.use-case.js';
import { ResetPasswordUseCase } from '../dist/modules/auth/use-cases/reset-password.use-case.js';
import { HttpExceptionFilter } from '../dist/common/filters/http-exception.filter.js';

// Chạy sau npm run build. Chỉ dùng bảng tạm trên cùng một kết nối, không gửi thư thật.
const db = await new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
}).initialize();
const runner = db.createQueryRunner();
let app;
try {
  await runner.startTransaction();
  const query = runner.query.bind(runner);
  await query('SET LOCAL search_path TO pg_temp');
  await query(
    'CREATE TEMP TABLE users (id integer,email text,account_status text,password_hash text,updated_at timestamptz,reset_otp_hash varchar(64),reset_otp_expires_at timestamptz,reset_token_hash varchar(64),reset_token_expires_at timestamptz)',
  );
  await query(
    'CREATE TEMP TABLE auth_tokens (user_id int,is_revoked boolean, updated_at timestamptz)',
  );
  const email = 'buyer@example.org';
  await query(
    "INSERT INTO users(id,email,account_status) VALUES(1,$1,'ACTIVE'),(2,'locked@example.org','SUSPENDED')",
    [email],
  );
  await query('INSERT INTO auth_tokens VALUES (1,false),(1,false),(2,false)');
  let otp,
    sent = 0,
    notified = false;
  const mod = await Test.createTestingModule({
    controllers: [PasswordResetController],
    providers: [
      ForgotPasswordUseCase,
      VerifyResetOtpUseCase,
      ResetPasswordUseCase,
      PasswordResetCommandRepository,
      PasswordResetService,
      { provide: ConfigService, useValue: new ConfigService() },
      { provide: DataSource, useValue: runner.manager },
      {
        provide: PasswordResetMailService,
        useValue: {
          sendOtp(to, code) {
            assert.equal(to, email);
            sent++;
            otp = code;
          },
          notifyChanged(to) {
            notified = to === email;
          },
        },
      },
    ],
  }).compile();
  app = mod.createNestApplication();
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.init();
  const post = (path, body, status) =>
    request(app.getHttpServer())
      .post('/api/v1/auth/' + path)
      .send(body)
      .expect(status);
  const forgot = (address) => post('forgot-password', { email: address }, 202);
  const verify = (code, status) =>
    post('verify-reset-otp', { email, otp: code }, status);
  const wrongCase = await mod.get(ForgotPasswordUseCase).execute({
    email: 'Buyer@example.org',
  });
  assert.equal(sent, 0);
  const first = await forgot(email);
  assert.deepEqual(first.body, wrongCase);
  await assert.rejects(
    mod.get(VerifyResetOtpUseCase).execute({ email: email.toUpperCase(), otp }),
    (error) => error.getResponse().code === 'RESET_OTP_INVALID_OR_EXPIRED',
  );
  assert.match(otp, /^\d{6}$/);
  assert.equal(first.body.expiresIn, 300);
  for (const address of [email, 'locked@example.org', 'missing@example.org'])
    assert.deepEqual((await forgot(address)).body, first.body);
  assert.equal(sent, 1);
  await verify(123456, 400);
  assert.equal(
    (await verify(otp === '000000' ? '111111' : '000000', 400)).body.code,
    'RESET_OTP_INVALID_OR_EXPIRED',
  );
  await query(
    "UPDATE users SET reset_otp_expires_at=now()-interval '1 minute' WHERE id=1",
  );
  await verify(otp, 400);
  await forgot(email);
  assert.equal(sent, 2);
  const verified = await verify(otp, 200);
  assert.equal(verified.headers['cache-control'], 'no-store');
  await verify(otp, 400);
  const { resetToken } = verified.body;
  assert.match(resetToken, /^[a-f0-9]{64}$/);
  const newPassword = 'example-password';
  await post('reset-password', { resetToken, newPassword: 'short' }, 400);
  await post('reset-password', { resetToken, newPassword }, 200);
  assert(notified);
  const [user] = await query('SELECT * FROM users WHERE id=1');
  assert(await bcrypt.compare(newPassword, user.password_hash));
  for (const key of Object.keys(user).filter((k) => k.startsWith('reset_')))
    assert.equal(user[key], null);
  assert.deepEqual(
    await query('SELECT user_id FROM auth_tokens WHERE NOT is_revoked'),
    [{ user_id: 2 }],
  );
  await post('reset-password', { resetToken, newPassword }, 400);
  await forgot(email);
  const expired = (await verify(otp, 200)).body.resetToken;
  await query(
    "UPDATE users SET reset_token_expires_at=now()-interval '1 minute' WHERE id=1",
  );
  await assert.rejects(
    mod.get(ResetPasswordUseCase).execute({ resetToken: expired, newPassword }),
    (error) => error.getResponse().code === 'RESET_TOKEN_INVALID_OR_EXPIRED',
  );
  const limited = await post(
    'reset-password',
    { resetToken: expired, newPassword },
    429,
  );
  assert(Number(limited.headers['retry-after']) > 0);
  console.log('HTTP password reset OK');
} finally {
  await app?.close();
  if (runner.isTransactionActive) await runner.rollbackTransaction();
  await runner.release();
  await db.destroy();
}
