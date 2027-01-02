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

const REGION_TABS: { value: VietnamRegion | null; label: string }[] = [
  { value: null, label: 'Cả 3 Miền' },
  ...VIETNAM_REGION_OPTIONS.map((r) => ({
    value: r.value,
    label: r.shortLabel,
  })),
]

// Giao diện Mobile Tạp chí Câu chuyện Đặc sản 3 Miền: nối API thật GET /api/v1/stories
export function PublicStoriesCatalogMobile() {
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

  const regionButtons = REGION_TABS.map((tab) => {
    const active = region === tab.value
    return (
      <button
        key={tab.label}
        type="button"
        onClick={() => setRegion(tab.value)}
        className={cn(
          'shrink-0 cursor-pointer rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors',
          active
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border bg-card text-muted-foreground',
        )}
      >
        {tab.label}
      </button>
    )
  })

  const storyCards = stories.map((story) => (
    <StoryCard key={story.id} story={story} />
  ))

  return (
    <div className="space-y-4 px-4 py-4">
      <header className="space-y-1 border-b border-border pb-3">
        <p className="text-[11px] font-semibold tracking-wider text-primary uppercase">
          Tạp chí đặc sản OCOP
        </p>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Câu chuyện Đặc sản 3 Miền
        </h1>
      </header>

      <div className="space-y-2.5">
        <SearchBar
          value={keyword}
          onValueChange={setKeyword}
          onSearch={setKeyword}
          placeholder="Tìm câu chuyện, tên HTX..."
          enableShortcut={false}
          shortcut=""
        />

        <div className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {regionButtons}
        </div>
      </div>

      {isLoading ? (
        <StoriesPageSkeleton />
      ) : stories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card px-5 py-12 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <BookOpenTextIcon className="size-6" />
          </span>
          <h2 className="text-sm font-semibold text-foreground">
            Chưa có câu chuyện nào phù hợp
          </h2>
          <Link
            to="/products"
            className="mt-4 inline-flex h-9 items-center justify-center rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            Khám phá sản phẩm OCOP
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <section
            aria-label="Danh sách câu chuyện"
            className="grid grid-cols-1 gap-4"
          >
            {storyCards}
          </section>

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
