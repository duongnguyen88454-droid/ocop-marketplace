import { SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function WalletEmptyState({
  label,
  onReset,
}: {
  label: string
  onReset: () => void
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <SearchX className="size-7 text-muted-foreground" />
      <p>Không tìm thấy {label} phù hợp.</p>
      <Button variant="outline" onClick={onReset}>
        Xóa bộ lọc
      </Button>
    </div>
  )
}
