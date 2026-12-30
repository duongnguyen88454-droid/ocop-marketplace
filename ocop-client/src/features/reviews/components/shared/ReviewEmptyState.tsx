// Trạng thái trống khi sản phẩm chưa có đánh giá nào
export function ReviewEmptyState() {
  return (
    <div className="mt-4 border-t border-border/60 py-10 text-center">
      <p className="text-sm text-muted-foreground">
        Chưa có đánh giá nào cho sản phẩm này.
      </p>
    </div>
  )
}
