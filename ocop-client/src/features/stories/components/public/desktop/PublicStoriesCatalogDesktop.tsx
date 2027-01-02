import { BookOpenTextIcon } from 'lucide-react'
import { Link } from 'react-router'

import { PaginationBar } from '@/components/common'
import { SearchBar } from '@/components/common'
import {
  VIETNAM_REGION_OPTIONS,
  type VietnamRegion,
} from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

import { usePublicStories } from '../../../hooks/public/usePublicStories'
import { StoriesPageSkeleton } from '../shared/StoriesPageSkeleton'
import { StoryCard } from '../shared/StoryCard'
import { StoryFeaturedCard } from '../shared/StoryFeaturedCard'

const REGION_TABS: { value: VietnamRegion | null; label: string }[] = [
  { value: null, label: 'Cả 3 Miền' },
  ...VIETNAM_REGION_OPTIONS.map((r) => ({
    value: r.value,
    label: r.shortLabel,
  })),
]

// Giao diện Desktop Tạp chí Câu chuyện Đặc sản 3 Miền: nối API thật GET /api/v1/stories
export function PublicStoriesCatalogDesktop() {
  const {
    stories,
    region,
    keyword,
    page,
    totalPages,
    isLoading,
    setRegion,
    setKeyword,
    setPage,
  } = usePublicStories()

  const showFeaturedLayout = page === 1 && !keyword.trim() && stories.length >= 2
  const featuredStories = showFeaturedLayout ? stories.slice(0, 2) : []
  const gridStories = showFeaturedLayout ? stories.slice(2) : stories

  const regionButtons = REGION_TABS.map((tab) => {
    const active = region === tab.value
    return (
      <button
        key={tab.label}
        type="button"
        onClick={() => setRegion(tab.value)}
        className={cn(
          'shrink-0 cursor-pointer rounded-md border px-4 py-2 text-sm font-semibold transition-colors',
          active
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border bg-card text-muted-foreground hover:text-foreground',
        )}
      >
        {tab.label}
      </button>
    )
  })

  const featuredCards = featuredStories.map((story, index) => (
    <StoryFeaturedCard
      key={story.id}
      story={story}
      variant={index === 0 ? 'primary' : 'secondary'}
    />
  ))

  const gridCards = gridStories.map((story) => (
    <StoryCard key={story.id} story={story} />
  ))

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-5 py-6">
      <header className="space-y-1.5 border-b border-border pb-4">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          Tạp chí đặc sản OCOP
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Câu chuyện Đặc sản 3 Miền
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Khám phá hành trình vùng nguyên liệu, bí quyết chế biến truyền thống
          và con người đứng sau mỗi sản phẩm OCOP đạt chuẩn trên khắp cả nước.
        </p>
      </header>

      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-2">{regionButtons}</div>

        <div className="w-72">
          <SearchBar
            value={keyword}
            onValueChange={setKeyword}
            onSearch={setKeyword}
            placeholder="Tìm câu chuyện, tên HTX..."
            enableShortcut={false}
            shortcut=""
          />
        </div>
      </div>

      {isLoading ? (
        <StoriesPageSkeleton />
      ) : stories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-16 text-center">
          <span className="mb-3 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <BookOpenTextIcon className="size-7" />
          </span>
          <h2 className="text-base font-semibold text-foreground">
            Chưa có câu chuyện nào phù hợp
          </h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Các Hợp tác xã đang cập nhật thêm những câu chuyện đặc sản mới. Bạn
            có thể khám phá danh mục sản phẩm OCOP 3 miền ngay bây giờ.
          </p>
          <Link
            to="/products"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            Khám phá sản phẩm OCOP
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {featuredCards.length > 0 && (
            <section
              aria-label="Câu chuyện nổi bật"
              className="grid grid-cols-12 gap-4"
            >
              {featuredCards}
            </section>
          )}

          {gridCards.length > 0 && (
            <section
              aria-label="Danh sách câu chuyện"
              className="grid grid-cols-3 gap-4"
            >
              {gridCards}
            </section>
          )}

          {totalPages > 1 && (
            <PaginationBar
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          )}
        </div>
      )}
    </div>
  )
}
