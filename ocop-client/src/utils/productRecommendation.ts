import {
  getProvinceRegion,
  getRegionLabel,
  type VietnamRegion,
} from '@/constants/vietnamProvinces'
import type { PublicProductCard } from '@/features/products/types/publicProduct.types'
import type {
  ProductBehaviorSignal,
  RecommendationSignalType,
  RecordProductSignalInput,
} from '@/types'

const STORAGE_KEY_PREFIX = 'ocop_reco_v1_'
const MAX_SIGNALS = 20
const MAX_SIGNAL_AGE_MS = 30 * 24 * 60 * 60 * 1000
const RECENCY_HALF_LIFE_DAYS = 7

const SIGNAL_WEIGHTS: Record<RecommendationSignalType, number> = {
  VIEW: 1.0,
  CART: 2.5,
}

// Danh sách từ phổ thông không mang nghĩa phân loại đặc sản (bỏ khi tách từ khóa)
const STOP_WORDS = new Set([
  'ocop',
  'dac',
  'san',
  'loai',
  'goi',
  'hop',
  'thung',
  'chai',
  'tui',
  'hu',
  'lon',
  'kg',
  'gr',
  'gam',
  'ml',
  'lit',
  'truyen',
  'thong',
  'nguyen',
  'chat',
  'sieu',
  'ngon',
  'sach',
  'tuoi',
  'kho',
])

// Chuẩn hóa tiếng Việt không dấu để so khớp từ khóa giữa tên các sản phẩm
function normalizeVietnamese(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
}

// Tách các từ khóa có nghĩa từ tên sản phẩm (VD: "Cà Phê Arabica Cầu Đất" -> ["ca", "phe", "arabica", "cau", "dat"])
export function extractProductKeywords(name?: string): string[] {
  if (!name?.trim()) return []
  const tokens = normalizeVietnamese(name)
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !/^\d+$/.test(token))
    .filter((token) => !STOP_WORDS.has(token))

  return Array.from(new Set(tokens)).slice(0, 8)
}

function getStorageKey(userId?: string | null): string {
  return `${STORAGE_KEY_PREFIX}${userId ? userId : 'guest'}`
}

// Đọc danh sách hành vi còn hiệu lực (tự loại bỏ mục quá 30 ngày)
export function getRecommendationSignals(
  userId?: string | null,
): ProductBehaviorSignal[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId))
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []

    const cutoff = Date.now() - MAX_SIGNAL_AGE_MS
    return parsed
      .filter(
        (item): item is ProductBehaviorSignal =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as ProductBehaviorSignal).productId === 'string' &&
          typeof (item as ProductBehaviorSignal).timestamp === 'number' &&
          (item as ProductBehaviorSignal).timestamp >= cutoff,
      )
      .slice(0, MAX_SIGNALS)
  } catch {
    return []
  }
}

// Lưu thêm 1 tín hiệu hành vi (xem chi tiết / thêm giỏ) vào localStorage theo từng tài khoản
export function recordProductSignal(
  userId: string | null | undefined,
  input: RecordProductSignalInput,
): void {
  if (typeof window === 'undefined') return
  try {
    const existing = getRecommendationSignals(userId)
    const region = input.provinceCode
      ? getProvinceRegion(input.provinceCode)
      : null

    const nextSignal: ProductBehaviorSignal = {
      productId: input.productId,
      coopId: input.coopId,
      provinceCode: input.provinceCode,
      region,
      isPerishable: input.isPerishable,
      price: input.price,
      keywords: extractProductKeywords(input.name),
      signalType: input.signalType,
      timestamp: Date.now(),
    }

    // Gộp trùng trên cùng (productId + signalType) để giữ hành vi mới nhất ở đầu danh sách
    const deduplicated = existing.filter(
      (item) =>
        !(
          item.productId === nextSignal.productId &&
          item.signalType === nextSignal.signalType
        ),
    )

    const updated = [nextSignal, ...deduplicated].slice(0, MAX_SIGNALS)
    window.localStorage.setItem(getStorageKey(userId), JSON.stringify(updated))
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage (VD: chế độ riêng tư bị khóa quota)
  }
}

export interface ScoredRecommendationsResult {
  isPersonalized: boolean
  items: PublicProductCard[]
  topRegionLabel: string | null
}

// Chấm điểm và sắp xếp danh sách sản phẩm theo hồ sơ hành vi cục bộ của người mua
export function scoreProductsForUser(
  products: PublicProductCard[],
  signals: ProductBehaviorSignal[],
): ScoredRecommendationsResult {
  if (signals.length === 0 || products.length === 0) {
    return {
      isPersonalized: false,
      items: products,
      topRegionLabel: null,
    }
  }

  const now = Date.now()
  const regionScores = new Map<VietnamRegion, number>()
  const cartProductIds = new Set(
    signals.filter((s) => s.signalType === 'CART').map((s) => s.productId),
  )

  for (const signal of signals) {
    if (!signal.region) continue
    const ageDays = Math.max(0, (now - signal.timestamp) / 86_400_000)
    const decay = Math.exp(-ageDays / RECENCY_HALF_LIFE_DAYS)
    const weight = SIGNAL_WEIGHTS[signal.signalType] * decay
    regionScores.set(
      signal.region,
      (regionScores.get(signal.region) ?? 0) + weight,
    )
  }

  const scored = products.map((product) => {
    const productRegion = getProvinceRegion(product.provinceCode)
    const productKeywords = new Set(extractProductKeywords(product.name))
    let affinityScore = 0

    for (const signal of signals) {
      const ageDays = Math.max(0, (now - signal.timestamp) / 86_400_000)
      const decay = Math.exp(-ageDays / RECENCY_HALF_LIFE_DAYS)
      const baseWeight = SIGNAL_WEIGHTS[signal.signalType] * decay

      if (signal.productId === product.id) {
        // Giảm nhẹ ưu tiên sản phẩm đã nằm sẵn trong giỏ để gợi ý sản phẩm liên quan mới mẻ hơn
        affinityScore +=
          signal.signalType === 'CART' ? 0.2 * decay : 1.0 * decay
        continue
      }

      if (signal.coopId && signal.coopId === product.coopId) {
        affinityScore += 4.0 * baseWeight
      }
      if (signal.provinceCode && signal.provinceCode === product.provinceCode) {
        affinityScore += 3.5 * baseWeight
      } else if (signal.region && signal.region === productRegion) {
        affinityScore += 2.0 * baseWeight
      }

      if (
        signal.isPerishable !== undefined &&
        signal.isPerishable === product.isPerishable
      ) {
        affinityScore += 1.0 * baseWeight
      }

      if (signal.price && signal.price > 0 && product.minUnitPrice > 0) {
        const ratioDiff =
          Math.abs(product.minUnitPrice - signal.price) / signal.price
        if (ratioDiff <= 0.4) {
          affinityScore += 1.5 * baseWeight
        }
      }

      let matchedKeywords = 0
      for (const kw of signal.keywords) {
        if (productKeywords.has(kw)) matchedKeywords += 1
      }
      if (matchedKeywords > 0) {
        affinityScore += Math.min(matchedKeywords, 3) * 3.0 * baseWeight
      }
    }

    // Cộng điểm nền theo chất lượng sản phẩm (đánh giá + độ phổ biến) làm tie-breaker
    const qualityScore =
      product.ratingAvg * 0.6 + Math.log1p(product.soldCount) * 0.4
    const inCartPenalty = cartProductIds.has(product.id) ? -1.0 : 0

    return {
      product,
      totalScore: affinityScore + qualityScore + inCartPenalty,
    }
  })

  scored.sort((a, b) => b.totalScore - a.totalScore)

  let topRegion: VietnamRegion | null = null
  let maxRegionScore = 0
  for (const [region, score] of regionScores.entries()) {
    if (score > maxRegionScore) {
      maxRegionScore = score
      topRegion = region
    }
  }

  return {
    isPersonalized: true,
    items: scored.map((entry) => entry.product),
    topRegionLabel: topRegion ? getRegionLabel(topRegion) : null,
  }
}

