import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { OpenDisputeDto } from '../dto/open-dispute.dto.js';
import { ResolveDisputeDto } from '../dto/resolve-dispute.dto.js';
import { imageUrl, verifyDisputeImages } from '../utils/dispute-images.js';

const buyer = '00000000-0000-4000-8000-000000000001';
const proof = 'ocop/disputes/' + buyer + '/' + 'a'.repeat(64) + '.jpg';
const chat = 'ocop/disputes/' + buyer + '/' + 'b'.repeat(64) + '.png';
const pipe = new ValidationPipe({
  transform: true,
  whitelist: true,
  forbidNonWhitelisted: true,
});
const validate = (
  body: unknown,
  metatype: typeof OpenDisputeDto | typeof ResolveDisputeDto,
) => pipe.transform(body, { type: 'body', metatype });

describe('Bằng chứng riêng tư và hợp đồng phân xử', () => {
  const form = () => ({
    reason: 'Hàng bị dập',
    evidenceImageUrls: [imageUrl(proof)],
    chatScreenshotUrls: [imageUrl(chat)],
  });

  it('đường dẫn giữ nguyên sau 15 phút', () => {
    vi.useFakeTimers();
    try {
      const dto = form();
      vi.advanceTimersByTime(3600000);
      expect(form()).toEqual(dto);
      expect(verifyDisputeImages(dto, buyer).chatScreenshotIds).toEqual([chat]);
    } finally {
      vi.useRealTimers();
    }
  });
  it('chỉ lưu định danh ảnh thuộc về Buyer đã tải lên', async () => {
    const dto = await validate(form(), OpenDisputeDto);
    expect(verifyDisputeImages(dto, buyer)).toMatchObject({
      evidenceImageIds: [proof],
      chatScreenshotIds: [chat],
    });
    expect(() => verifyDisputeImages(dto, 'other')).toThrow(
      BadRequestException,
    );
  });
  it('chặn ảnh trùng, đường dẫn ngoài và đường dẫn bị sửa', () => {
    for (const url of [
      imageUrl(proof),
      'https://example.com/chat.jpg',
      imageUrl(chat) + '?foo=bar',
    ]) {
      expect(() =>
        verifyDisputeImages({ ...form(), chatScreenshotUrls: [url] }, buyer),
      ).toThrow(BadRequestException);
    }
  });
  it('từ chối thiếu mô tả, thiếu ảnh, quá 5 ảnh, ảnh trùng và trường ngoài hợp đồng', async () => {
    for (const patch of [
      { reason: ' ' },
      { evidenceImageUrls: [] },
      { chatScreenshotUrls: undefined },
      {
        evidenceImageUrls: Array.from(
          { length: 6 },
          (_, i) => 'https://example.com/' + i,
        ),
      },
      { chatScreenshotUrls: ['https://test', 'https://test'] },
      { evidenceUrl: 'https://test' },
      { buyerId: buyer },
    ]) {
      await expect(
        validate({ ...form(), ...patch }, OpenDisputeDto),
      ).rejects.toThrow(BadRequestException);
    }
  });
  it('chỉ cho nhập số tiền nguyên dương khi hoàn một phần', async () => {
    const data = { decision: 'PARTIAL_REFUND', note: 'Hàng bị dập' };
    await expect(
      validate({ ...data, refundAmount: 100 }, ResolveDisputeDto),
    ).resolves.toMatchObject({ refundAmount: 100 });
    for (const refundAmount of [null, 0, -1, 1.2, '100'])
      await expect(
        validate({ ...data, refundAmount }, ResolveDisputeDto),
      ).rejects.toThrow(BadRequestException);
  });
  it('chặn thiếu lý do, thiếu tiền hoàn một phần và số tiền ngoài hợp đồng', async () => {
    for (const patch of [
      { note: ' ' },
      { decision: 'PARTIAL_REFUND' },
      { refundAmount: 100 },
      { decision: 'RELEASE', refundAmount: 100 },
    ]) {
      await expect(
        validate(
          { decision: 'REFUND', note: 'Hoàn tiền', ...patch },
          ResolveDisputeDto,
        ),
      ).rejects.toThrow(BadRequestException);
    }
  });
});
