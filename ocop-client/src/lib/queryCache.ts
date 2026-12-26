interface CacheEntry<T> {
  value: T
  expiresAt: number
}

const DEFAULT_TTL_MS = 60_000 // Cache 60 giây cho dữ liệu công khai (sản phẩm, gian hàng HTX)
const cacheStore = new Map<string, CacheEntry<unknown>>()
const inFlightStore = new Map<string, Promise<unknown>>()

// Đọc giá trị cache còn hạn (nếu có) để hiển thị tức thì 0ms khi quay lại trang cũ
export function getCachedValue<T>(key: string): T | undefined {
  const entry = cacheStore.get(key)
  if (!entry) return undefined
  if (Date.now() > entry.expiresAt) {
    cacheStore.delete(key)
    return undefined
  }
  return entry.value as T
}

// Gọi API kèm chống trùng request đang chạy (dedupe StrictMode/gọi song song) và cache theo TTL
export function fetchWithCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs = DEFAULT_TTL_MS,
): Promise<T> {
  const cached = getCachedValue<T>(key)
  if (cached !== undefined) {
    return Promise.resolve(cached)
  }

  const existing = inFlightStore.get(key)
  if (existing) {
    return existing as Promise<T>
  }

  const promise = fetcher()
    .then((result) => {
      cacheStore.set(key, { value: result, expiresAt: Date.now() + ttlMs })
      return result
    })
    .finally(() => {
      inFlightStore.delete(key)
    })

  inFlightStore.set(key, promise)
  return promise
}

// Xóa cache theo prefix khi dữ liệu thay đổi (VD: sau khi tạo đơn/cập nhật sản phẩm)
export function invalidateCache(prefix?: string) {
  if (!prefix) {
    cacheStore.clear()
    return
  }
  for (const key of cacheStore.keys()) {
    if (key.startsWith(prefix)) {
      cacheStore.delete(key)
    }
  }
}

