import { ArrowRightIcon, AwardIcon, CalendarIcon, ClockIcon } from 'lucide-react'

import { MOCK_COLLECTION_PREVIEW_PRODUCTS } from '@/mocks'

import type { CollectionSeasonTag } from '../../../types/collection.types'
import {
  COLLECTION_SEASON_LABELS,
  formatShortDateVn,
} from '../../../utils/collectionMeta'

interface AdminCollectionLivePreviewProps {
  title: string
  description: string
  bannerUrl: string
  seasonTag: CollectionSeasonTag
  startDate: string
  endDate: string
  minOcopStar: string
}

function formatPriceVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Khung Live Preview bên phải trên nền trắng ngà (#F8F6F1): xem trước Banner Trang chủ & Landing Page /collections/:slug
export function AdminCollectionLivePreview({
  title,
  description,
  bannerUrl,
  seasonTag,
  startDate,
  endDate,
  minOcopStar,
}: AdminCollectionLivePreviewProps) {
  const displayTitle = title.trim() || 'Tên bộ sưu tập dịp lễ...'
  const displayDesc =
    description.trim() ||
    'Mô tả ngắn hấp dẫn giới thiệu đặc sản OCOP 3 miền cho mùa lễ hội...'

  const previewProductCards = MOCK_COLLECTION_PREVIEW_PRODUCTS.map((item) => (
    <div
      key={item.id}
      className="flex flex-col overflow-hidden rounded-xl bg-card p-2.5 shadow-xs"
    >
      <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted">
        {item.thumbnailUrl && (
          <img
            src={item.thumbnailUrl}
            alt={item.name}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        )}
      </div>
      <div className="mt-2 flex flex-1 flex-col gap-1">
        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#A6822A]">
          <AwardIcon className="size-3" />
          <span>OCOP {item.ocopStar}★</span>
        </span>
        <p className="line-clamp-2 text-xs font-semibold leading-snug text-foreground">
          {item.name}
        </p>
        <p className="mt-auto pt-1 text-xs font-bold text-primary tabular-nums">
          {formatPriceVnd(item.minUnitPrice)}
        </p>
      </div>
    </div>
  ))

  return (
    <div className="h-full space-y-6 overflow-y-auto bg-background p-5">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
            1. Xem trước Banner Trang chủ
          </span>
          <span className="rounded-full bg-card px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground shadow-xs">
            Home Hero
          </span>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-muted shadow-xs">
          <div className="aspect-[21/9] w-full">
            {bannerUrl ? (
              <img
                src={bannerUrl}
                alt={displayTitle}
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
                Chưa có ảnh banner
              </div>
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center p-5 text-white sm:p-6">
            <span className="w-fit rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
              {COLLECTION_SEASON_LABELS[seasonTag]}
            </span>
            <h2 className="mt-2 max-w-md line-clamp-2 text-lg font-bold leading-snug sm:text-xl">
              {displayTitle}
            </h2>
            <p className="mt-1 max-w-sm line-clamp-2 text-xs text-white/85">
              {displayDesc}
            </p>
            <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground">
              <span>Khám phá ngay</span>
              <ArrowRightIcon className="size-3.5" />
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
            2. Xem trước trang /collections/:slug
          </span>
          <span className="rounded-full bg-card px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground shadow-xs">
            Dữ liệu sản phẩm mẫu
          </span>
        </div>

        <div className="space-y-4 rounded-2xl bg-card/70 p-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-card px-4 py-3 shadow-xs">
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground tabular-nums">
              <span className="inline-flex items-center gap-1 font-semibold text-primary">
                <ClockIcon className="size-3.5" />
                <span>Đang diễn ra</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarIcon className="size-3.5" />
                {formatShortDateVn(startDate)} – {formatShortDateVn(endDate)}
              </span>
            </div>
            {minOcopStar && (
              <span className="rounded-full bg-[#A6822A]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#A6822A]">
                Chuẩn từ OCOP {minOcopStar}★
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">{previewProductCards}</div>
        </div>
      </div>
    </div>
  )
}

