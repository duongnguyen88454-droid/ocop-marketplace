import { ChevronRight, ShieldAlert } from 'lucide-react'

import { useAdminReport } from '../../hooks/admin/useAdminReport'
import type {
  AnalyticsSecurityCategory,
  Detail,
  Filters,
} from '../../types/adminDashboard.types'
import { number } from '../../utils/adminDashboard'
import { ReportBody, ReportPanel } from '../shared/ReportPanel'
import { PaymentHealthChart } from './PaymentHealthChart'
import { SecurityAlertsList } from './SecurityAlertsList'

// Khu vực Giám sát An toàn Vận hành: 4 thẻ tổng quan + Stacked Bar thanh toán + 3 bảng cảnh báo trực tiếp
export function SecurityPanel({
  filters,
  open,
}: {
  filters: Filters
  open: (d: Detail) => void
}) {
  const report = useAdminReport('security-alerts', filters)

  return (
    <ReportPanel
      title="An toàn vận hành & thanh toán"
      hint="Theo dõi sức khỏe thanh toán theo ngày, hủy đơn bất thường, bot burst và đăng nhập lạ."
    >
      <ReportBody report={report} height="h-56">
        {({
          paymentSummary: p,
          botTrafficAlerts,
          highCancelCooperatives,
          loginAnomalyAlerts,
        }) => {
          const cards: {
            label: string
            value: string
            title: string
            alertCategory: AnalyticsSecurityCategory
            warning: boolean
          }[] = [
            {
              label: 'Tỷ lệ lỗi thanh toán',
              value: p.totalAttempts
                ? `${number(p.errorRate)}%`
                : 'Chưa phát sinh',
              title: 'Giao dịch thanh toán lỗi',
              alertCategory: 'payment_failed',
              warning: p.errorRate > 0,
            },
            {
              label: 'HTX cảnh báo hủy đơn',
              value: number(highCancelCooperatives.length),
              title: 'Đơn con đã hủy',
              alertCategory: 'order_cancelled',
              warning: highCancelCooperatives.length > 0,
            },
            {
              label: 'Cảnh báo truy cập ảo',
              value: number(botTrafficAlerts.length),
              title: 'Lưu lượng bất thường',
              alertCategory: 'bot_traffic',
              warning: botTrafficAlerts.length > 0,
            },
            {
              label: 'Cảnh báo đăng nhập',
              value: number(loginAnomalyAlerts.length),
              title: 'Nhật ký đăng nhập bất thường',
              alertCategory: 'login_anomaly',
              warning: loginAnomalyAlerts.length > 0,
            },
          ]

          const cardButtons = cards.map((item) => (
            <button
              key={item.alertCategory}
              type="button"
              onClick={() =>
                open({
                  title: item.title,
                  type: 'security',
                  alertCategory: item.alertCategory,
                })
              }
              className="flex cursor-pointer items-center gap-3 rounded-xl bg-muted/50 p-4 text-left transition-colors hover:bg-muted"
            >
              <ShieldAlert
                className={item.warning ? 'text-cta' : 'text-primary'}
              />
              <span className="flex-1 text-xs text-muted-foreground">
                {item.label}
                <b className="mt-1 block text-xl text-foreground tabular-nums">
                  {item.value}
                </b>
              </span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>
          ))

          return (
            <div className="space-y-4">
              <div className="grid gap-3 @min-[28rem]:grid-cols-2 @min-[56rem]:grid-cols-4">
                {cardButtons}
              </div>

              <div className="grid gap-4 @min-[56rem]:grid-cols-2">
                <PaymentHealthChart
                  daily={p.daily}
                  totalAttempts={p.totalAttempts}
                  errorRate={p.errorRate}
                />
                <SecurityAlertsList
                  highCancelCooperatives={highCancelCooperatives}
                  botTrafficAlerts={botTrafficAlerts}
                  loginAnomalyAlerts={loginAnomalyAlerts}
                  open={open}
                />
              </div>
            </div>
          )
        }}
      </ReportBody>
    </ReportPanel>
  )
}
