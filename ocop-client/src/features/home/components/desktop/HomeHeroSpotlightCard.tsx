import { Link } from 'react-router'

import { cn } from '@/lib/utils'

interface HomeHeroSpotlightCardProps {
  to: string
  badge: string
  title: string
  subtitle: string
  ctaLabel: string
  imageUrl?: string | null
}

// Thẻ Spotlight phụ cho cột phải Hero Bento (góc bo gọn, bỏ pill & icon trang trí)
export function HomeHeroSpotlightCard({
  to,
  badge,
  title,
  subtitle,
  ctaLabel,
  imageUrl,
}: HomeHeroSpotlightCardProps) {
  const hasImage = Boolean(imageUrl)

  return (
    <Link
      to={to}
      className={cn(
        'group relative flex h-full flex-col justify-between overflow-hidden rounded-lg p-5 transition-shadow duration-300 hover:shadow-md',
        !hasImage && 'border border-border bg-card',
      )}
    >
      {hasImage && imageUrl && (
        <>
          <img
            src={imageUrl}
            alt={title}
            loading="eager"
            className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/15" />
        </>
      )}

      <div className="relative z-10">
        <span
          className={cn(
            'text-[11px] font-semibold tracking-wider uppercase',
            hasImage ? 'text-white/90' : 'text-cta',
          )}
        >
          {badge}
        </span>
      </div>

      <div className="relative z-10 space-y-1">
        <h3
          className={cn(
            'line-clamp-2 text-base leading-snug font-bold',
            hasImage ? 'text-white' : 'text-foreground',
          )}
        >
          {title}
        </h3>
        <p
          className={cn(
            'line-clamp-2 text-xs leading-relaxed',
            hasImage ? 'text-white/85' : 'text-muted-foreground',
          )}
        >
          {subtitle}
        </p>
        <span
          className={cn(
            'inline-block pt-1 text-xs font-semibold underline-offset-4 group-hover:underline',
            hasImage ? 'text-white' : 'text-primary',
          )}
        >
          {ctaLabel}
        </span>
      </div>
    </Link>
  )
}
