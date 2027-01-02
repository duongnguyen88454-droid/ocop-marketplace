import { SeoHead } from '@/components/common/SeoHead'
import { hiddenPage } from '@/config/seo'
import { storySeo } from '@/utils/seo/detailSeo'
import { ArrowLeftIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { usePublicStoryDetail } from '../../../hooks/public/usePublicStoryDetail'
import { StoryMarkdownRenderer } from '../../shared/StoryMarkdownRenderer'
import {
  StoryDetailCoopBanner,
  StoryDetailLoading,
  StoryDetailMetaBadges,
  StoryDetailNotFound,
  StoryDetailProductsBox,
  StoryDetailRelatedSection,
} from '../shared/detail'

// Giao diện Mobile chi tiết Câu chuyện: nối API thật GET /api/v1/stories/:slug
export function PublicStoryDetailMobile() {
  const { slug = '' } = useParams<{ slug: string }>()
  const { story, relatedStories, error, isLoading } = usePublicStoryDetail(slug)

  if (isLoading) return <StoryDetailLoading compact />
  if (error || !story) return (
    <>
      <SeoHead page={hiddenPage} />
      <StoryDetailNotFound error={error} compact />
    </>
  )

  return (
    <div className="space-y-5 px-4 py-4">
      <SeoHead page={storySeo(story)} />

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

        <StoryDetailMetaBadges
          region={story.region}
          provinceCode={story.provinceCode}
          publishedAt={story.publishedAt}
          compact
        />

        <h1 className="mb-4 text-xl font-bold leading-snug text-foreground">
          {story.title}
        </h1>

        <StoryDetailCoopBanner
          coopId={story.coopId}
          cooperativeName={story.cooperativeName}
          compact
        />

        <StoryMarkdownRenderer markdown={story.content} />
      </article>

      <StoryDetailProductsBox
        storyId={story.id}
        storySlug={story.slug}
        products={story.products}
        compact
      />

      <StoryDetailRelatedSection stories={relatedStories} />
    </div>
  )
}
