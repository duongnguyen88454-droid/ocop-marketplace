import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

export function WalletQueryState({
  error,
  retry,
  className = 'h-72',
}: {
  error: string
  retry: () => void
  className?: string
}) {
  if (!error)
    return (
      <Skeleton
        role="status"
        aria-label="Đang tải dữ liệu ví"
        className={className}
      />
    )

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 p-6 text-center text-sm"
    >
      <p>{error}</p>
      <Button variant="outline" size="sm" onClick={retry}>
        Thử lại
      </Button>
    </div>
  )
}
