import { ShieldAlert, ChevronRight } from 'lucide-react'
import { useAdminReport } from '../../hooks/admin/useAdminReport'
import type { Filters, Detail, AnalyticsSecurityCategory } from '../../types/adminDashboard.types'
import { number } from '../../utils/adminDashboard'
import { ReportPanel, ReportBody } from '../shared/ReportPanel'
export function SecurityPanel({ filters, open }: { filters: Filters; open: (d: Detail) => void }) {
  const report = useAdminReport('security-alerts', filters)
  return (
    <ReportPanel
      title="An toàn vận hành"
      hint="Thanh toán và đăng nhập tính trên toàn sàn theo khoảng ngày. Chọn nhóm để xem chi tiết."
    >
      <ReportBody report={report} height="h-28">
        {({ paymentSummary: p, botTrafficAlerts, highCancelCooperatives, loginAnomalyAlerts }) => {
          const card = (
            label: string,
            value: string,
            title: string,
            alertCategory: AnalyticsSecurityCategory,
            warning: boolean,
          ) => (
            <button
              onClick={() => open({ title, type: 'security', alertCategory })}
              className="flex items-center gap-3 rounded-xl bg-muted/50 p-4 text-left hover:bg-muted"
            >
              <ShieldAlert className={warning ? 'text-amber-700' : 'text-primary'} />
              <span className="flex-1 text-xs text-muted-foreground">
                {label}
                <b className="mt-1 block text-xl text-foreground">{value}</b>
              </span>
              <ChevronRight className="size-4" />
            </button>
          )
          return (
            <div className="grid gap-3 @min-[28rem]:grid-cols-2 @min-[56rem]:grid-cols-4">
              {card(
                'Tỷ lệ lỗi thanh toán',
                p.totalAttempts ? number(p.errorRate) + '%' : 'Chưa phát sinh',
                'Giao dịch lỗi',
                'payment_failed',
                p.errorRate > 0,
              )}
              {card(
                'HTX cảnh báo hủy đơn',
                number(highCancelCooperatives.length),
                'Đơn con đã hủy',
                'order_cancelled',
                !!highCancelCooperatives.length,
              )}
              {card(
                'Cảnh báo truy cập ảo',
                number(botTrafficAlerts.length),
                'Lưu lượng bất thường',
                'bot_traffic',
                !!botTrafficAlerts.length,
              )}
              {card(
                'Cảnh báo đăng nhập',
                number(loginAnomalyAlerts.length),
                'Nhật ký đăng nhập thất bại',
                'login_anomaly',
                !!loginAnomalyAlerts.length,
              )}
            </div>
          )
        }}
      </ReportBody>
    </ReportPanel>
  )
}
