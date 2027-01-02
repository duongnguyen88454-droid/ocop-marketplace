import { getProvinceDisplayName } from '@/constants/vietnamProvinces'

import type {
  BotTrafficAlertItem,
  HighCancelCooperativeAlert,
  LoginAnomalyAlertItem,
} from '../../types/adminDashboard.types'
import { number } from '../../utils/adminDashboard'

// Danh sách dòng cảnh báo HTX có tỷ lệ hủy đơn cao
export function HighCancelAlertRows({
  items,
}: {
  items: HighCancelCooperativeAlert[]
}) {
  const rows = items.slice(0, 5).map((item) => (
    <li
      key={item.coopId}
      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
    >
      <div className="min-w-0">
        <p className="font-semibold text-foreground">{item.cooperativeName}</p>
        <p className="text-muted-foreground">
          {getProvinceDisplayName(item.provinceCode)}
          {item.topReason ? ` · Lý do: ${item.topReason}` : ''}
        </p>
      </div>
      <span className="shrink-0 font-semibold text-destructive tabular-nums">
        {number(item.cancelRate)}% ({item.cancelledCount}/{item.totalSubOrders})
      </span>
    </li>
  ))

  return <ul className="divide-y divide-border/70">{rows}</ul>
}

// Danh sách dòng cảnh báo lưu lượng truy cập nghi vấn bot / click ảo
export function BotTrafficAlertRows({ items }: { items: BotTrafficAlertItem[] }) {
  const rows = items.slice(0, 5).map((item) => (
    <li
      key={`${item.visitorId}-${item.sessionId}`}
      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
    >
      <div className="min-w-0">
        <p className="truncate font-semibold text-foreground">
          {item.visitorId}
        </p>
        <p className="truncate text-muted-foreground">
          Đích: {item.targetPath} · Tổng {number(item.totalEvents)} sự kiện
        </p>
      </div>
      <span className="shrink-0 font-semibold text-cta tabular-nums">
        Đỉnh {number(item.peakPerMinute)} req/phút
      </span>
    </li>
  ))

  return <ul className="divide-y divide-border/70">{rows}</ul>
}

// Danh sách dòng cảnh báo đăng nhập từ nhiều IP hoặc brute-force mật khẩu
export function LoginAnomalyAlertRows({
  items,
}: {
  items: LoginAnomalyAlertItem[]
}) {
  const rows = items.slice(0, 5).map((item) => (
    <li
      key={`${item.source}-${item.identifier}`}
      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
    >
      <div className="min-w-0">
        <p className="truncate font-semibold text-foreground">
          {item.identifier}
        </p>
        <p className="text-muted-foreground">
          {item.source === 'LOGIN_FAILED_BURST'
            ? 'Thử sai mật khẩu liên tiếp'
            : 'Đăng nhập từ nhiều IP'}
          {item.latestIp ? ` · IP: ${item.latestIp}` : ''}
        </p>
      </div>
      <span className="shrink-0 font-semibold text-destructive tabular-nums">
        {number(item.attemptCount)} lần · {number(item.ipCount)} IP
      </span>
    </li>
  ))

  return <ul className="divide-y divide-border/70">{rows}</ul>
}

