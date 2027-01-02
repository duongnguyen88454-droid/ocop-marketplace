import { ArrowUpRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import { cn } from '@/lib/utils'

interface HomeHeroSpotlightCardProps {
  to: string
  badge: string
  title: string
  subtitle: string
  ctaLabel: string
  imageUrl?: string | null
  tone?: 'green' | 'gold'
}

// Thẻ Spotlight phụ cho cột phải bố cục Hero Bento (Desktop)
export function HomeHeroSpotlightCard({
  to,
  badge,
  title,
  subtitle,
  ctaLabel,
  imageUrl,
  tone = 'green',
}: HomeHeroSpotlightCardProps) {
  const hasImage = Boolean(imageUrl)

  return (
    <Link
      to={to}
      className={cn(
        'group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5 shadow-xs transition-all duration-300 hover:shadow-md',
        !hasImage &&
          (tone === 'gold'
            ? 'bg-gradient-to-br from-[#faf3e0] via-card to-card ring-1 ring-[#A6822A]/20'
            : 'bg-gradient-to-br from-emerald-50 via-card to-card ring-1 ring-primary/15'),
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

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className={cn(
            'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
            hasImage
              ? 'bg-white/20 text-white backdrop-blur-xs'
              : tone === 'gold'
                ? 'bg-[#A6822A]/15 text-[#8c6b1c]'
                : 'bg-primary/12 text-primary',
          )}
        >
          {badge}
        </span>

        <span
          className={cn(
            'flex size-7 items-center justify-center rounded-full transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
            hasImage
              ? 'bg-white/20 text-white'
              : tone === 'gold'
                ? 'bg-[#A6822A]/15 text-[#8c6b1c]'
                : 'bg-primary/12 text-primary',
          )}
        >
          <ArrowUpRightIcon className="size-4" />
        </span>
      </div>

      <div className="relative z-10 space-y-1">
        <h3
          className={cn(
            'line-clamp-2 text-base font-bold leading-snug',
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
            'inline-block pt-1 text-xs font-semibold',
            hasImage
              ? 'text-emerald-200'
              : tone === 'gold'
                ? 'text-[#8c6b1c]'
                : 'text-primary',
          )}
        >
          {ctaLabel} →
        </span>
      </div>
    </Link>
  )
}

