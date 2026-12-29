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

// Giao diện Desktop chi tiết Câu chuyện: 8/12 bài viết + 4/12 sticky sản phẩm gắn kèm
export function PublicStoryDetailDesktop() {
  const { slug = '' } = useParams<{ slug: string }>()
  const { story, error, isLoading } = usePublicStoryDetail(slug)

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1440px] space-y-5 px-5 py-6">
        <Skeleton className="h-5 w-48" />
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-8 space-y-4">
            <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
          <div className="col-span-4 space-y-3">
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !story) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl bg-card p-8 shadow-xs">
          <h1 className="text-lg font-bold text-foreground">
            {error ?? 'Không tìm thấy câu chuyện'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Bài viết có thể chưa được xuất bản hoặc đường dẫn không còn tồn tại.
          </p>
          <Link
            to="/stories"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            <ArrowLeftIcon className="size-4" />
            <span>Quay lại danh sách câu chuyện</span>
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
    <div className="mx-auto max-w-[1440px] space-y-5 px-5 py-6">
      <title>{pageTitle}</title>
      <meta name="description" content={pageDescription} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDescription} />
      {story.coverImage && (
        <meta property="og:image" content={story.coverImage} />
      )}

      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs text-muted-foreground"
      >
        <Link to="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <span>/</span>
        <Link to="/stories" className="hover:text-primary">
          Câu chuyện
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-foreground">
          {story.title}
        </span>
      </nav>

      <div className="grid grid-cols-12 gap-6">
        <article className="col-span-8 rounded-2xl bg-card p-7 shadow-xs">
          {story.coverImage && (
            <div className="mb-6 aspect-[16/9] w-full overflow-hidden rounded-xl bg-muted">
              <img
                src={story.coverImage}
                alt={story.title}
                className="size-full object-cover"
              />
            </div>
          )}

          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            {story.region && (
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">
                {getRegionLabel(story.region)}
              </span>
            )}
            {story.provinceCode && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <MapPinIcon className="size-3.5 text-primary" />
                {getProvinceDisplayName(story.provinceCode)}
              </span>
            )}
            {story.publishedAt && (
              <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums">
                <CalendarIcon className="size-3.5" />
                {formatDateVn(story.publishedAt)}
              </span>
            )}
          </div>

          <h1 className="mb-5 text-3xl font-bold leading-snug text-foreground">
            {story.title}
          </h1>

          {story.coopId && story.cooperativeName && (
            <div className="mb-6 flex items-center justify-between gap-3 rounded-xl bg-background px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <StoreIcon className="size-4" />
                </span>
                <div>
                  <p className="text-xs text-muted-foreground">
                    Câu chuyện từ Hợp tác xã
                  </p>
                  <p className="text-sm font-bold text-foreground">
                    {story.cooperativeName}
                  </p>
                </div>
              </div>
              <Link
                to={`/cooperatives/${story.coopId}`}
                className="shrink-0 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                Xem gian hàng →
              </Link>
            </div>
          )}

          <StoryMarkdownRenderer markdown={story.content} />
        </article>

        <aside className="col-span-4">
          <div className="sticky top-20 space-y-4 rounded-2xl bg-card p-5 shadow-xs">
            <h2 className="text-base font-bold text-foreground">
              Đặc sản trong câu chuyện này
            </h2>

            {productCards.length > 0 ? (
              <div className="space-y-2.5">{productCards}</div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Chưa có sản phẩm đính kèm trong bài viết này.
              </p>
            )}

            <Link
              to="/products"
              className="flex h-10 w-full items-center justify-center rounded-xl bg-primary text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              Xem thêm đặc sản OCOP 3 Miền
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}

