import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
export function ReportBody<T>({
  report,
  children,
  height = 'h-64',
}: {
  report: { data?: T; error?: boolean; retry: () => void }
  children: (data: T) => ReactNode
  height?: string
}) {
  if (report.error)
    return (
      <div role="alert" className="flex items-center justify-center gap-3 p-6 text-sm">
        Không tải được dữ liệu{' '}
        <Button variant="outline" onClick={report.retry}>
          Thử lại
        </Button>
      </div>
    )
  if (!report.data) return <Skeleton className={height + ' w-full'} />
  return children(report.data)
}
export function ReportPanel({
  title,
  hint,
  children,
  action,
}: {
  title: string
  hint: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <Card className="min-w-0 gap-4 p-4 shadow-xs ring-border @min-[40rem]:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-heading text-base font-semibold">{title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
        </div>
        {action}
      </div>
      <div className="@container min-w-0">{children}</div>
    </Card>
  )
}
export function NoData() {
  return (
    <p className="grid h-64 place-items-center text-sm text-muted-foreground">
      Không có dữ liệu trong phạm vi đã chọn
    </p>
  )
}
