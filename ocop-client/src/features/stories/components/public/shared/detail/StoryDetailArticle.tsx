import { CalendarIcon, MapPinIcon, StoreIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  getProvinceDisplayName,
  getRegionLabel,
} from '@/constants/vietnamProvinces'
import { trackEvent } from '@/features/analytics'

import type { PublicStoryDetail } from '../../../../types/story.types'
import { StoryMarkdownRenderer } from '../../../shared/StoryMarkdownRenderer'

interface StoryDetailArticleProps {
  story: PublicStoryDetail
}

function formatDateVn(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('vi-VN')
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

// Khối bài viết thống nhất 1 trục liền mạch trên nền trắng bg-card (Tiêu đề -> Tác giả -> Ảnh bìa -> Nội dung)
export function StoryDetailArticle({ story }: StoryDetailArticleProps) {
  const authorName = story.cooperativeName ?? 'OCOP 3 Miền'
  const publishedDate = formatDateVn(story.publishedAt)

  return (
    <article className="overflow-hidden rounded-2xl bg-card shadow-xs">
      <div className="space-y-5 px-6 pt-7 pb-6 sm:px-10 sm:pt-9">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {story.region && (
            <span className="rounded-full bg-primary/10 px-3 py-1 font-semibold text-primary">
              {getRegionLabel(story.region)}
            </span>
          )}
          {story.provinceCode && (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <MapPinIcon className="size-3.5 text-primary" />
              {getProvinceDisplayName(story.provinceCode)}
            </span>
          )}
          {publishedDate && (
            <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums">
              <CalendarIcon className="size-3.5" />
              {publishedDate}
            </span>
          )}
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-pretty text-foreground sm:text-3xl lg:text-4xl lg:leading-tight">
          {story.title}
        </h1>

        {story.seoDescription && (
          <p className="text-base leading-relaxed text-muted-foreground">
            {story.seoDescription}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border/60 py-3.5">
          <div className="flex items-center gap-3">
            <Avatar className="size-10 border border-border/60">
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {getInitials(authorName) || <StoreIcon className="size-4" />}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-xs text-muted-foreground">
                Câu chuyện từ Hợp tác xã
              </p>
              <p className="text-sm font-semibold text-foreground">
                {authorName}
              </p>
            </div>
          </div>

          {story.coopId && (
            <Link
              to={`/cooperatives/${story.coopId}`}
              onClick={() =>
                trackEvent({
                  eventType: 'STORY_COOP_CLICK',
                  coopId: story.coopId ?? undefined,
                  provinceCode: story.provinceCode ?? undefined,
                  metadata: { storyId: story.id, slug: story.slug },
                })
              }
              className="inline-flex h-9 items-center rounded-xl bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              Xem gian hàng HTX →
            </Link>
          )}
        </div>

        {story.coverImage && (
          <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-muted">
            <img
              src={story.coverImage}
              alt={story.title}
              className="size-full object-cover"
            />
          </div>
        )}
      </div>

      <div className="px-6 pt-1 pb-8 sm:px-10 sm:pb-10">
        <StoryMarkdownRenderer markdown={story.content} />
      </div>
    </article>
  )
}
