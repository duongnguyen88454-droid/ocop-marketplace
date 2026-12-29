import {
  ArrowLeftIcon,
  CalendarIcon,
  MapPinIcon,
  StoreIcon,
} from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Skeleton } from '@/components/ui/skeleton'
import {
  getProvinceDisplayName,
  getRegionLabel,
} from '@/constants/vietnamProvinces'

import { usePublicStoryDetail } from '../../../hooks/usePublicStoryDetail'
import { StoryMarkdownRenderer } from '../../shared/StoryMarkdownRenderer'
import { StoryProductLinkCard } from '../shared/StoryProductLinkCard'

function formatDateVn(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('vi-VN')
}

// Giao diện Mobile chi tiết Câu chuyện: ưu tiên đọc mượt 1 cột + khối sản phẩm gắn kèm bên dưới
export function PublicStoryDetailMobile() {
  const { slug = '' } = useParams<{ slug: string }>()
  const { story, error, isLoading } = usePublicStoryDetail(slug)

  if (isLoading) {
    return (
      <div className="space-y-4 px-4 py-4">
        <Skeleton className="aspect-[16/9] w-full rounded-xl" />
        <Skeleton className="h-7 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    )
  }

  if (error || !story) {
    return (
      <div className="px-4 py-12 text-center">
        <div className="rounded-2xl bg-card p-6 shadow-xs">
          <h1 className="text-base font-bold text-foreground">
            {error ?? 'Không tìm thấy câu chuyện'}
          </h1>
          <Link
            to="/stories"
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            <ArrowLeftIcon className="size-3.5" />
            <span>Quay lại danh sách</span>
          </Link>
        </div>
      </div>
    )
  }

  const pageTitle = story.seoTitle || `${story.title} | OCOP 3 Miền`
  const pageDescription =
    story.seoDescription ||
    `Khám phá câu chuyện đặc sản ${story.title} trên sàn OCOP 3 Miền.`

  const productCards = story.products.map((product) => (
    <StoryProductLinkCard key={product.id} product={product} />
  ))

  return (
    <div className="space-y-4 px-4 py-4">
      <title>{pageTitle}</title>
      <meta name="description" content={pageDescription} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDescription} />
      {story.coverImage && (
        <meta property="og:image" content={story.coverImage} />
      )}

      <Link
        to="/stories"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
      >
        <ArrowLeftIcon className="size-3.5" />
        <span>Tất cả câu chuyện</span>
      </Link>

      <article className="rounded-2xl bg-card p-4 shadow-xs">
        {story.coverImage && (
          <div className="mb-4 aspect-[16/9] w-full overflow-hidden rounded-xl bg-muted">
            <img
              src={story.coverImage}
              alt={story.title}
              className="size-full object-cover"
            />
          </div>
        )}

        <div className="mb-2.5 flex flex-wrap items-center gap-2 text-[11px]">
          {story.region && (
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">
              {getRegionLabel(story.region)}
            </span>
          )}
          {story.provinceCode && (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <MapPinIcon className="size-3 text-primary" />
              {getProvinceDisplayName(story.provinceCode)}
            </span>
          )}
          {story.publishedAt && (
            <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums">
              <CalendarIcon className="size-3" />
              {formatDateVn(story.publishedAt)}
            </span>
          )}
        </div>

        <h1 className="mb-4 text-xl font-bold leading-snug text-foreground">
          {story.title}
        </h1>

        {story.coopId && story.cooperativeName && (
          <Link
            to={`/cooperatives/${story.coopId}`}
            className="mb-5 flex items-center justify-between gap-2 rounded-xl bg-background px-3 py-2.5"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <StoreIcon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] text-muted-foreground">Hợp tác xã</p>
                <p className="truncate text-xs font-bold text-foreground">
                  {story.cooperativeName}
                </p>
              </div>
            </div>
            <span className="shrink-0 text-xs font-semibold text-primary">
              Gian hàng →
            </span>
          </Link>
        )}

        <StoryMarkdownRenderer markdown={story.content} />
      </article>

      {productCards.length > 0 && (
        <section className="space-y-3 rounded-2xl bg-card p-4 shadow-xs">
          <h2 className="text-sm font-bold text-foreground">
            Đặc sản trong câu chuyện này
          </h2>
          <div className="space-y-2.5">{productCards}</div>
        </section>
      )}
    </div>
  )
}

