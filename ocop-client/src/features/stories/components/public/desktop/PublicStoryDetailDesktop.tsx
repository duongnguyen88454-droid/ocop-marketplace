import { SeoHead } from '@/components/common/SeoHead'
import { hiddenPage } from '@/config/seo'
import { storySeo } from '@/utils/seo/detailSeo'
import { Link, useParams } from 'react-router'

import { usePublicStoryDetail } from '../../../hooks/public/usePublicStoryDetail'
import {
  StoryDetailArticle,
  StoryDetailLoading,
  StoryDetailNotFound,
  StoryDetailProductsBox,
  StoryDetailRelatedSection,
} from '../shared/detail'

// Giao diện Desktop chi tiết Câu chuyện: nối API thật GET /api/v1/stories/:slug
export function PublicStoryDetailDesktop() {
  const { slug = '' } = useParams<{ slug: string }>()
  const { story, relatedStories, error, isLoading } = usePublicStoryDetail(slug)

  if (isLoading) return <StoryDetailLoading />
  if (error || !story) return (
    <>
      <SeoHead page={hiddenPage} />
      <StoryDetailNotFound error={error} />
    </>
  )

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-5 py-6">
      <SeoHead page={storySeo(story)} />

      <div className="space-y-4">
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

        <StoryDetailArticle story={story} />
      </div>

      <StoryDetailProductsBox
        storyId={story.id}
        storySlug={story.slug}
        products={story.products}
      />

      <StoryDetailRelatedSection stories={relatedStories} />
    </div>
  )
}
