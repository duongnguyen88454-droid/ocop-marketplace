interface CooperativeStoryContentProps {
  storySlug?: string | null
}

// Phần nội dung bài viết Câu chuyện thương hiệu của HTX (trái)
export function CooperativeStoryContent({
  storySlug,
}: CooperativeStoryContentProps) {
  return (
    <article className="space-y-3 rounded-xl border border-dashed border-border bg-muted/30 p-6">
      <p className="text-sm font-semibold text-foreground">
        CooperativeStoryContent (Nội dung câu chuyện HTX)
      </p>
      <p className="text-xs text-muted-foreground">
        {storySlug
          ? `API: GET /api/v1/stories/${storySlug}`
          : 'HTX chưa có bài viết câu chuyện thương hiệu'}
      </p>
      <div className="min-h-56 rounded-lg border border-dashed border-border bg-card/60 p-4 text-xs text-muted-foreground">
        Vùng hiển thị tiêu đề, ảnh minh họa vùng nguyên liệu và nội dung câu
        chuyện của Hợp tác xã
      </div>
    </article>
  )
}

