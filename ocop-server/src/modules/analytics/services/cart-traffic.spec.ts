import type { AnalyticsRepository } from '../repositories/analytics.repository.js';
import { IngestTrafficEventsUseCase } from '../use-cases/ingest-traffic-events.use-case.js';
import { AnalyticsBufferService } from './analytics-buffer.service.js';

describe('Phân bổ lượt thêm giỏ cho HTX', () => {
  const event = {
    eventType: 'ADD_TO_CART',
    visitorId: 'visitor',
    sessionId: 'session',
    deviceType: 'MOBILE',
    path: '/products',
    productId: 'abcdef01-1234-4567-89ab-123456789abc',
  } as const;

  it('tra một lần cho mỗi lô, sửa HTX sai và không đổi sự kiện khác', async () => {
    const findCartProductOwners = vi.fn().mockResolvedValue([
      { productId: event.productId, coopId: 'owner' },
    ]);
    const bulkInsertEvents = vi.fn();
    const buffer = new AnalyticsBufferService({
      findCartProductOwners,
      bulkInsertEvents,
    } as unknown as AnalyticsRepository);
    new IngestTrafficEventsUseCase(buffer).execute({
      events: [
        event,
        { ...event, productId: event.productId.toUpperCase(), coopId: 'wrong' },
        { ...event, productId: '00000000-0000-4000-8000-000000000000', coopId: 'wrong' },
        { ...event, eventType: 'PRODUCT_VIEW', coopId: 'original' },
      ],
    });
    await buffer.flush();
    expect(findCartProductOwners).toHaveBeenCalledExactlyOnceWith([
      event.productId,
      '00000000-0000-4000-8000-000000000000',
    ]);
    expect(bulkInsertEvents.mock.calls[0][0]).toMatchObject([
      { coopId: 'owner' },
      { coopId: 'owner' },
      { coopId: null },
      { coopId: 'original' },
    ]);
  });

  it('không truy vấn sản phẩm khi lô không có lượt thêm giỏ', async () => {
    const findCartProductOwners = vi.fn();
    const bulkInsertEvents = vi.fn();
    const buffer = new AnalyticsBufferService({
      findCartProductOwners,
      bulkInsertEvents,
    } as unknown as AnalyticsRepository);
    new IngestTrafficEventsUseCase(buffer).execute({
      events: [{ ...event, eventType: 'PRODUCT_VIEW' }],
    });
    await buffer.flush();
    expect(findCartProductOwners).not.toHaveBeenCalled();
    expect(bulkInsertEvents).toHaveBeenCalledOnce();
  });
});
