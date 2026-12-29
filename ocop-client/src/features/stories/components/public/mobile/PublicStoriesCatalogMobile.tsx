import { BookOpenTextIcon } from 'lucide-react'
import { Link } from 'react-router'

import { PaginationBar } from '@/components/ui/pagination-bar'
import { SearchBar } from '@/components/ui/search-bar'
import {
  VIETNAM_REGION_OPTIONS,
  type VietnamRegion,
} from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

import { usePublicStories } from '../../../hooks/usePublicStories'
import { StoriesPageSkeleton } from '../shared/StoriesPageSkeleton'
import { StoryCard } from '../shared/StoryCard'

const REGION_TABS: { value: VietnamRegion | null; label: string }[] = [
  { value: null, label: 'Cả 3 Miền' },
  ...VIETNAM_REGION_OPTIONS.map((r) => ({
    value: r.value,
    label: r.shortLabel,
  })),
]

// Giao diện Mobile Tạp chí Câu chuyện Đặc sản 3 Miền: gọn gàng 1 cột tối ưu đọc trên điện thoại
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
          'shrink-0 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors',
          active
            ? 'bg-primary text-primary-foreground shadow-xs'
            : 'bg-card text-muted-foreground shadow-xs',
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
      <header className="space-y-1.5">
        <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
          Tạp chí đặc sản OCOP
        </span>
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
        <div className="flex flex-col items-center justify-center rounded-2xl bg-card px-5 py-12 text-center shadow-xs">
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

