import { ChevronRightIcon, HomeIcon } from 'lucide-react'
import { Link } from 'react-router'

interface CooperativeBreadcrumbProps {
  cooperativeName: string
}

// Thanh điều hướng Breadcrumb đầu trang gian hàng HTX
export function CooperativeBreadcrumb({
  cooperativeName,
}: CooperativeBreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
    >
      <Link
        to="/"
        className="inline-flex items-center gap-1 transition-colors hover:text-primary"
      >
        <HomeIcon className="size-3.5" />
        <span>Trang chủ</span>
      </Link>

      <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground/60" />

      <Link
        to="/products"
        className="transition-colors hover:text-primary"
      >
        Sản phẩm OCOP
      </Link>

      <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground/60" />

      <span className="truncate font-medium text-foreground">
        {cooperativeName}
      </span>
    </nav>
  )
}
