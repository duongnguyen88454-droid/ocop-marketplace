import type { LucideIcon } from 'lucide-react'
import { ArrowRightIcon, PlusIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface MarketingToolCardProps {
  icon: LucideIcon
  iconWrapClass: string
  title: string
  description: string
  statusBadge: string
  statusBadgeClass: string
  manageTo?: string
  manageLabel?: string
  createTo?: string
  createLabel?: string
  onUnavailableClick?: () => void
}

// Thẻ công cụ quảng bá dạng Card Grid chuẩn Kênh Marketing (Shopee / TikTok Shop)
export function MarketingToolCard({
  icon: Icon,
  iconWrapClass,
  title,
  description,
  manageTo,
  manageLabel = 'Quản lý',
  createTo,
  createLabel = 'Tạo mới',
  onUnavailableClick,
}: MarketingToolCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-xl bg-card p-5 shadow-xs ring-1 ring-border/50 transition-shadow hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-3">
          <span
            className={cn(
              'flex size-11 shrink-0 items-center justify-center rounded-xl',
              iconWrapClass,
            )}
          >
            <Icon className="size-5" />
          </span>
        </div>

        <h3 className="mt-4 text-base font-bold text-foreground">{title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-border/40 pt-4">
        {manageTo ? (
          <>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 rounded-lg"
              nativeButton={false}
              render={<Link to={manageTo} />}
            >
              <span>{manageLabel}</span>
              <ArrowRightIcon className="size-3.5" />
            </Button>

            {createTo && (
              <Button
                size="sm"
                className="rounded-lg"
                nativeButton={false}
                render={<Link to={createTo} />}
              >
                <PlusIcon className="size-3.5" />
                <span>{createLabel}</span>
              </Button>
            )}
          </>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full rounded-lg text-muted-foreground"
            onClick={onUnavailableClick}
          >
            Đang lên kế hoạch triển khai
          </Button>
        )}
      </div>
    </article>
  )
}

