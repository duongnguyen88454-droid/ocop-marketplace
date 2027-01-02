import { cn } from '@/lib/utils'

import type { PromoBannerBlockProps } from '../../../../types/collectionPageBuilder.types'

// Block 4: Banner quảng bá ngang / Chính sách vận chuyển & ưu đãi sỉ
export function PromoBannerBlock({
  badge,
  title,
  description,
  imageUrl,
  tone,
}: PromoBannerBlockProps) {
  const isEmerald = tone === 'emerald'

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6">
      <div
        className={cn(
          'grid overflow-hidden rounded-2xl shadow-xs md:grid-cols-12',
          isEmerald
            ? 'bg-primary text-primary-foreground'
            : 'bg-card text-foreground',
        )}
      >
        <div className="flex flex-col justify-center gap-2.5 p-6 sm:p-8 md:col-span-7">
          {badge && (
            <span
              className={cn(
                'w-fit rounded-full px-3 py-0.5 text-xs font-semibold',
                isEmerald
                  ? 'bg-white/15 text-white'
                  : 'bg-primary/10 text-primary',
              )}
            >
              {badge}
            </span>
          )}
          <h3 className="text-xl font-bold tracking-tight sm:text-2xl">
            {title || 'Ưu đãi vận chuyển & kết nối sỉ trực tiếp'}
          </h3>
          {description && (
            <p
              className={cn(
                'text-sm leading-relaxed',
                isEmerald ? 'text-white/85' : 'text-muted-foreground',
              )}
            >
              {description}
            </p>
          )}
        </div>

        <div className="relative min-h-[180px] bg-muted md:col-span-5">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-xs text-muted-foreground">
              Chưa gắn ảnh minh họa
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
