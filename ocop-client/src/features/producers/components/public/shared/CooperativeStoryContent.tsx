import { BookOpenIcon } from 'lucide-react'

interface CooperativeStoryContentProps {
  storySlug?: string | null
}

// Khu vực hiển thị bài viết Câu chuyện thương hiệu của HTX (cột trái trong tab Câu chuyện)
export function CooperativeStoryContent({
  storySlug,
}: CooperativeStoryContentProps) {
  return (
    <article className="flex min-h-64 flex-col items-center justify-center rounded-xl bg-background/70 px-6 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <BookOpenIcon className="size-6" />
      </div>

      <h3 className="mt-4 text-base font-semibold text-foreground">
        {storySlug
          ? 'Câu chuyện thương hiệu đang được biên tập'
          : 'Hợp tác xã chưa đăng tải câu chuyện thương hiệu'}
      </h3>

      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
        Thông tin chi tiết về vùng nguyên liệu, quy trình canh tác và hành trình
        đạt chứng nhận OCOP sẽ sớm được Hợp tác xã cập nhật tại đây.
      </p>
    </article>
  )
}

