import { Spinner } from '@/components/ui/spinner'

// Hiệu ứng tải toàn màn hình dùng chung cho các trang và guard
export function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Spinner className="size-7 text-primary" />
    </div>
  )
}

