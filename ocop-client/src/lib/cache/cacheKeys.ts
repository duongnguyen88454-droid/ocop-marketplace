// Tập trung toàn bộ Prefix, TTL và hàm tạo khóa cache cho toàn app (tránh gõ nhầm chuỗi giữa các module)

export const CACHE_PREFIX = {
  STORIES: 'stories:',
  COLLECTIONS: 'collections:',
  HTX_PRODUCTS: 'htx-products:',
  PUBLIC_PRODUCTS: 'public-products:',
  PUBLIC_COOPERATIVES: 'public-cooperatives:',
} as const

export const CACHE_TTL = {
  PUBLIC_DEFAULT: 60_000, // 60s — dữ liệu công khai (sản phẩm, HTX, câu chuyện, chiến dịch)
  MANAGE_DEFAULT: 45_000, // 45s — danh sách quản lý Admin/HTX
  MANAGE_FAST: 30_000, // 30s — dữ liệu quản lý hay thay đổi (bài viết đang duyệt, danh sách nộp chiến dịch)
} as const

export const cacheKeys = {
  stories: {
    publicList: (params: unknown) =>
      `${CACHE_PREFIX.STORIES}public:list:${JSON.stringify(params)}`,
    publicSlug: (slug: string) => `${CACHE_PREFIX.STORIES}public:slug:${slug}`,
    manageList: (params: unknown) =>
      `${CACHE_PREFIX.STORIES}manage:list:${JSON.stringify(params)}`,
    manageById: (storyId: string) =>
      `${CACHE_PREFIX.STORIES}manage:id:${storyId}`,
  },
  collections: {
    publicList: () => `${CACHE_PREFIX.COLLECTIONS}public:list`,
    publicSlug: (slug: string) =>
      `${CACHE_PREFIX.COLLECTIONS}public:slug:${slug}`,
    htxList: () => `${CACHE_PREFIX.COLLECTIONS}htx:list`,
    adminList: (params: unknown) =>
      `${CACHE_PREFIX.COLLECTIONS}admin:list:${JSON.stringify(params)}`,
    adminDetail: (collectionId: string) =>
      `${CACHE_PREFIX.COLLECTIONS}admin:detail:${collectionId}`,
    adminSubmissions: (collectionId: string, status?: string) =>
      `${CACHE_PREFIX.COLLECTIONS}admin:submissions:${collectionId}:${status ?? 'ALL'}`,
  },
  htxProducts: {
    list: (params: unknown) =>
      `${CACHE_PREFIX.HTX_PRODUCTS}list:${JSON.stringify(params)}`,
    detail: (productId: string) =>
      `${CACHE_PREFIX.HTX_PRODUCTS}detail:${productId}`,
  },
  publicProducts: {
    list: (params: unknown) =>
      `${CACHE_PREFIX.PUBLIC_PRODUCTS}list:${JSON.stringify(params)}`,
    detail: (productId: string) =>
      `${CACHE_PREFIX.PUBLIC_PRODUCTS}detail:${productId}`,
  },
  publicCooperatives: {
    profile: (coopId: string) =>
      `${CACHE_PREFIX.PUBLIC_COOPERATIVES}profile:${coopId}`,
  },
} as const

