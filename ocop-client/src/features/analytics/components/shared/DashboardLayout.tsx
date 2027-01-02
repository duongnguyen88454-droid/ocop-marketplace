import type { ReactNode } from 'react'
import { Card, CardContent } from '@/components/ui/card'

export function DashboardLayout({
  title,
  description,
  action,
  children,
}: {
  title: string
  description: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex min-h-full min-w-0 flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="@container flex min-w-0 flex-1 flex-col gap-4 p-4">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">{title}</h1>
              <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
            </div>
            {action}
          </header>
          {children}
        </CardContent>
      </Card>
    </div>
  )
}
