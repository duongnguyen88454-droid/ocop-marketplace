import { useState } from 'react'

import { Button } from '@/components/ui/button'

import type {
  AnalyticsSecurityCategory,
  BotTrafficAlertItem,
  Detail,
  HighCancelCooperativeAlert,
  LoginAnomalyAlertItem,
} from '../../types/adminDashboard.types'
import {
  BotTrafficAlertRows,
  HighCancelAlertRows,
  LoginAnomalyAlertRows,
} from './SecurityAlertRows'

interface SecurityAlertsListProps {
  highCancelCooperatives: HighCancelCooperativeAlert[]
  botTrafficAlerts: BotTrafficAlertItem[]
  loginAnomalyAlerts: LoginAnomalyAlertItem[]
  open: (d: Detail) => void
}

type AlertTabKey = 'cancel' | 'bot' | 'login'

// 3 tab danh sách cảnh báo an ninh hiển thị trực tiếp kèm nút mở Drawer Drill-down
export function SecurityAlertsList({
  highCancelCooperatives,
  botTrafficAlerts,
  loginAnomalyAlerts,
  open,
}: SecurityAlertsListProps) {
  const [tab, setTab] = useState<AlertTabKey>('cancel')

  const tabs: {
    key: AlertTabKey
    label: string
    count: number
    category: AnalyticsSecurityCategory
    drillTitle: string
  }[] = [
    {
      key: 'cancel',
      label: 'HTX hủy đơn cao',
      count: highCancelCooperatives.length,
      category: 'order_cancelled',
      drillTitle: 'Đơn con đã hủy bất thường',
    },
    {
      key: 'bot',
      label: 'Truy cập ảo / Bot',
      count: botTrafficAlerts.length,
      category: 'bot_traffic',
      drillTitle: 'Lưu lượng truy cập nghi vấn bot',
    },
    {
      key: 'login',
      label: 'Đăng nhập bất thường',
      count: loginAnomalyAlerts.length,
      category: 'login_anomaly',
      drillTitle: 'Nhật ký đăng nhập bất thường',
    },
  ]

  const activeMeta = tabs.find((item) => item.key === tab) ?? tabs[0]
  const tabButtons = tabs.map((item) => (
    <Button
      key={item.key}
      type="button"
      size="sm"
      variant={tab === item.key ? 'default' : 'outline'}
      aria-pressed={tab === item.key}
      onClick={() => setTab(item.key)}
      className="h-8 px-2.5 text-xs"
    >
      {item.label} ({item.count})
    </Button>
  ))

  const emptyMessage = (
    <p className="py-8 text-center text-xs text-muted-foreground">
      Không ghi nhận cảnh báo nào trong nhóm này.
    </p>
  )

  return (
    <div className="rounded-xl border border-border/70 bg-background/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">{tabButtons}</div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-8 text-xs font-semibold text-primary"
          onClick={() =>
            open({
              type: 'security',
              title: activeMeta.drillTitle,
              alertCategory: activeMeta.category,
            })
          }
        >
          Xem chi tiết
        </Button>
      </div>

      <div className="mt-2 max-h-48 overflow-y-auto">
        {activeMeta.count === 0 ? (
          emptyMessage
        ) : tab === 'cancel' ? (
          <HighCancelAlertRows items={highCancelCooperatives} />
        ) : tab === 'bot' ? (
          <BotTrafficAlertRows items={botTrafficAlerts} />
        ) : (
          <LoginAnomalyAlertRows items={loginAnomalyAlerts} />
        )}
      </div>
    </div>
  )
}
