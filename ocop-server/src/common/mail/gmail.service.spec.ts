import { GmailService } from './gmail.service.js';
import { CampaignMailService } from '../../modules/email-campaigns/services/campaign-mail.service.js';
import { PasswordResetMailService } from '../../modules/auth/services/password-reset-mail.service.js';

const config = {
  provider: 'gmail' as const,
  fromName: 'Sàn OCOP',
  fromEmail: 'sender@example.com',
  clientId: 'test-client',
  clientSecret: 'fake-secret',
  refreshToken: 'fake-refresh',
};
const input = {
  to: 'buyer@example.com',
  subject: 'OCOP',
  text: 'Hello',
  html: '<p>Hello</p>',
};

function setup() {
  const gmail = new GmailService(config);
  const request = vi.fn();
  vi.stubGlobal('fetch', request);
  return { gmail, request };
}

afterEach(() => vi.unstubAllGlobals());

describe('Gmail API qua HTTPS', () => {
  it('dùng chung token cho OTP và email HTML, trả về ID của Gmail', async () => {
    const { gmail, request } = setup();
    request.mockImplementation(async (url: string) =>
      url === 'https://oauth2.googleapis.com/token'
        ? Response.json({ access_token: 'fake-access', expires_in: 3600 })
        : Response.json({ id: 'id-1' }),
    );
    const [result] = await Promise.all([
      new CampaignMailService(gmail).sendMail(input),
      new PasswordResetMailService(gmail).sendOtp(input.to, '123456'),
    ]);
    expect(result).toEqual({ provider: 'gmail', messageId: 'id-1' });
    expect(request).toHaveBeenCalledTimes(3);
    expect(request.mock.calls[0][1].body.get('refresh_token')).toBe(
      config.refreshToken,
    );
    const messages = request.mock.calls.slice(1).map(([url, options]) => {
      expect(url).toBe(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
      );
      expect(options.headers.Authorization).toBe('Bearer fake-access');
      return Buffer.from(JSON.parse(options.body).raw, 'base64url').toString();
    });
    expect(messages.join('')).toContain('text/html');
    expect(messages.join('')).toContain('text/plain');
    expect(messages.join('')).toContain('buyer@example.com');
  });

  it('chỉ thử lại một lần khi token bị từ chối', async () => {
    const { gmail, request } = setup();
    for (const token of ['old', 'new']) {
      request
        .mockResolvedValueOnce(
          Response.json({ access_token: token, expires_in: 3600 }),
        )
        .mockResolvedValueOnce(new Response(null, { status: 401 }));
    }
    await expect(gmail.send(input)).rejects.toThrow('401');
    expect(request).toHaveBeenCalledTimes(4);
    expect(request.mock.calls[3][1].headers.Authorization).toBe('Bearer new');
  });

  it('không gửi khi xác thực thất bại và không lộ nội dung lỗi', async () => {
    const { gmail, request } = setup();
    request.mockResolvedValueOnce(
      Response.json(
        { error: 'unauthorized_client', error_description: 'private' },
        { status: 401 },
      ),
    );
    await expect(gmail.send(input)).rejects.toThrow('unauthorized_client');
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('không gọi Google trong chế độ mô phỏng', async () => {
    const { request } = setup();
    const result = await new GmailService({ provider: 'console' }).send(input);
    expect(result.provider).toBe('console');
    expect(request).not.toHaveBeenCalled();
  });
});
