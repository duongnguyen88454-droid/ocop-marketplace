interface CooperativeBreadcrumbProps {
  cooperativeName: string
}

// Lớp Breadcrumb điều hướng đầu trang gian hàng HTX
export function CooperativeBreadcrumb({
  cooperativeName,
}: CooperativeBreadcrumbProps) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-card/60 px-4 py-2.5 text-xs text-muted-foreground">
      <span className="font-semibold text-foreground">
        [CooperativeBreadcrumb]
      </span>{' '}
      Trang chủ / Hợp tác xã / {cooperativeName}
    </div>
  )
}
