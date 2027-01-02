interface CooperativeFilterBarProps {
  coopId: string
}

// Cột bộ lọc bên trái trong tab Sản phẩm của gian hàng HTX
export function CooperativeFilterBar({ coopId }: CooperativeFilterBarProps) {
  return (
    <div className="space-y-3 rounded-xl border border-dashed border-border bg-muted/30 p-4">
      <p className="text-sm font-semibold text-foreground">
        CooperativeFilterBar (Trái)
      </p>
      <p className="text-xs text-muted-foreground">
        Lọc hạng sao OCOP (3 / 4 / 5 sao) · Khoảng giá · Đánh giá · Sắp xếp
        (sortBy)
      </p>
      <p className="truncate text-[11px] text-muted-foreground">
        GET /api/v1/products?coopId={coopId}
      </p>
    </div>
  )
}
