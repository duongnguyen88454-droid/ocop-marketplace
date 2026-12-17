import { Card, CardContent } from '@/components/ui/card'

interface UserStatsCardsProps {
  totalUsers: number
  activeCount: number
  suspendedCount: number
}

export function UserStatsCards({
  totalUsers,
  activeCount,
  suspendedCount,
}: UserStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card className="rounded-xl py-4 shadow-xs">
        <CardContent className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Tổng người dùng
          </span>
          <span className="text-2xl font-bold text-foreground">{totalUsers}</span>
        </CardContent>
      </Card>

      <Card className="rounded-xl py-4 shadow-xs">
        <CardContent className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Đang hoạt động
          </span>
          <span className="text-2xl font-bold text-emerald-600">{activeCount}</span>
        </CardContent>
      </Card>

      <Card className="rounded-xl py-4 shadow-xs">
        <CardContent className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Đang bị cấm
          </span>
          <span className="text-2xl font-bold text-destructive">{suspendedCount}</span>
        </CardContent>
      </Card>
    </div>
  )
}

