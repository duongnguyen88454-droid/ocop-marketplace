import { Server } from 'node:http';
import { Logger } from '@nestjs/common';
import paymentConfig from '../config/payment.config.js';
import { startVnpayTunnel } from './vnpay-tunnel.js';

const forward = vi.hoisted(() => vi.fn());
vi.mock('@ngrok/ngrok', () => ({ default: { forward } }));

describe('Tunnel IPN VNPay Sandbox', () => {
  let server: Server;
  const log = vi.fn();
  const warn = vi.fn();

  beforeEach(() => {
    server = new Server();
    vi.spyOn(server, 'address').mockReturnValue({
      address: '127.0.0.1',
      family: 'IPv4',
      port: 3100,
    });
    vi.spyOn(server, 'listening', 'get').mockReturnValue(true);
    vi.spyOn(Logger.prototype, 'log').mockImplementation(log);
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(warn);
    vi.stubEnv('NGROK_AUTHTOKEN', 'token-for-test');
    vi.stubEnv('VNPAY_TMN_CODE', 'TEST1234');
    vi.stubEnv('VNPAY_HASH_SECRET', 'secret-for-test');
    vi.stubEnv(
      'VNPAY_PAYMENT_URL',
      'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html',
    );
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    log.mockClear();
    warn.mockClear();
    forward.mockReset();
  });

  it.each([
    ['NGROK_AUTHTOKEN', ''],
    ['VNPAY_TMN_CODE', 'OCOPTEST'],
    ['VNPAY_HASH_SECRET', ''],
    ['VNPAY_HASH_SECRET', 'change-me-vnpay-hash-secret'],
    ['VNPAY_PAYMENT_URL', 'https://example.com/'],
  ])('không mở tunnel với cấu hình %s không hợp lệ', async (key, value) => {
    vi.stubEnv(key, value);
    await startVnpayTunnel(server, paymentConfig());
    expect(forward).not.toHaveBeenCalled();
  });

  it('chuyển tiếp IPN qua HTTPS đến đúng cổng Nest và đóng khi dừng BE', async () => {
    const close = vi.fn().mockResolvedValue(undefined);
    forward.mockResolvedValue({ url: () => 'https://example.com', close });
    await startVnpayTunnel(server, paymentConfig());
    expect(forward).toHaveBeenCalledWith({
      addr: 'http://127.0.0.1:3100',
      schemes: ['https'],
      authtoken_from_env: true,
      traffic_policy: expect.stringContaining(
        "req.method != 'GET' || req.url.path != '/api/v1/payments/vnpay/ipn'",
      ),
    });
    expect(log).toHaveBeenCalledWith(
      'VNPay IPN URL: https://example.com/api/v1/payments/vnpay/ipn',
    );
    server.emit('close');
    expect(close).toHaveBeenCalledOnce();
  });

  it('không dừng BE hoặc ghi token vào log khi SDK lỗi', async () => {
    forward.mockRejectedValue(new Error('ERR_NGROK_105 token-for-test'));
    await startVnpayTunnel(server, paymentConfig());
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('ERR_NGROK_105'));
    expect(warn).not.toHaveBeenCalledWith(
      expect.stringContaining('token-for-test'),
    );
  });
});
