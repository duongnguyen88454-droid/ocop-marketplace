import type { ReactNode } from 'react'

import { Card, CardContent } from '@/components/ui/card'

export function DashboardLayout({
  action,
  children,
}: {
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex min-h-full min-w-0 flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="@container flex min-w-0 flex-1 flex-col gap-4 p-4">
          {action && <div className="flex justify-end">{action}</div>}
          {children}
        </CardContent>
      </Card>
    </div>
  )
}
