import type { PublicStoryDetail } from '../../../../types/story.types'

interface StoryDetailSeoHeadProps {
  story: PublicStoryDetail
}

// Khối thẻ SEO (title, meta description, Open Graph) dùng chung cho Desktop & Mobile
export function StoryDetailSeoHead({ story }: StoryDetailSeoHeadProps) {
  const pageTitle = story.seoTitle || `${story.title} | OCOP 3 Miền`
  const pageDescription =
    story.seoDescription ||
    `Khám phá câu chuyện đặc sản ${story.title} trên sàn OCOP 3 Miền.`

  return (
    <>
      <title>{pageTitle}</title>
      <meta name="description" content={pageDescription} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDescription} />
      {story.coverImage && (
        <meta property="og:image" content={story.coverImage} />
      )}
    </>
  )
}

