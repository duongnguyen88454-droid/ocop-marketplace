import { PieChart, Pie, Tooltip, Funnel, FunnelChart, LabelList } from 'recharts'
import { ChartContainer } from '@/components/ui/chart'
import type { AdminAnalyticsFunnelResponse } from '../../types/adminDashboard.types'
import { number } from '../../utils/adminDashboard'
import { ReportPanel, ReportBody, NoData } from '../shared/ReportPanel'
const colors = ['#16634c', '#189384', '#4277ad', '#db952f', '#9a5a99', '#cc6150']
export function ConversionCharts({
  report,
  select,
}: {
  report: { data?: AdminAnalyticsFunnelResponse; error?: boolean; retry: () => void }
  select: (channel: string) => void
}) {
  return (
    <>
      <ReportPanel title="Phễu chuyển đổi" hint="Số phiên theo hành vi · Từ truy cập đến đặt hàng">
        <ReportBody report={report}>
          {({ steps }) => {
            const rows = steps.map((s, i) => ({ ...s, fill: colors[i] }))
            if (!rows.some((r) => r.sessionCount)) return <NoData />
            const labels = rows.map((s) => (
              <li key={s.step} className="flex justify-between gap-2">
                <span>
                  <span style={{ color: s.fill }}>● </span>
                  {s.label}
                </span>
                <b>{number(s.sessionCount)}</b>
              </li>
            ))
            return (
              <div className="grid items-center gap-3 @min-[32rem]:grid-cols-2">
                <ChartContainer config={{}} className="aspect-auto h-52 w-full">
                  <FunnelChart>
                    <Tooltip
                      content={({ payload }) => {
                        const p = rows.find((r) => r.step === payload?.[0]?.payload.step)
                        return p ? (
                          <div className="rounded-lg border bg-card p-3 shadow-sm">
                            {p.label}
                            <p>{p.eventCount} sự kiện</p>
                            <p>{p.conversionFromPrev}% so với bước trước</p>
                          </div>
                        ) : null
                      }}
                    />
                    <Funnel
                      data={rows}
                      nameKey="label"
                      dataKey="sessionCount"
                      lastShapeType="rectangle"
                    >
                      <LabelList dataKey="sessionCount" position="center" fill="#fff" />
                    </Funnel>
                  </FunnelChart>
                </ChartContainer>
                <ul className="space-y-3 text-xs">{labels}</ul>
              </div>
            )
          }}
        </ReportBody>
      </ReportPanel>
      <ReportPanel title="Kênh tiếp cận" hint="Tỷ trọng sự kiện · Chọn kênh để lọc báo cáo">
        <ReportBody report={report}>
          {({ channels }) => {
            const rows = channels
              .filter((c) => c.eventCount)
              .map((c, i) => ({ ...c, fill: colors[i % colors.length] }))
            if (!rows.length) return <NoData />
            const labels = rows.map((c) => (
              <button
                key={c.channel}
                className="flex w-full justify-between gap-2 rounded p-1 text-left hover:bg-muted"
                onClick={() => select(c.channel)}
              >
                <span>
                  <span style={{ color: c.fill }}>● </span>
                  {c.label}
                </span>
                <b>{number(c.eventCount)}</b>
              </button>
            ))
            return (
              <div className="grid items-center gap-3 @min-[32rem]:grid-cols-2">
                <ChartContainer config={{}} className="aspect-auto h-52 w-full">
                  <PieChart>
                    <Tooltip
                      content={({ payload }) => {
                        const p = rows.find((r) => r.channel === payload?.[0]?.payload.channel)
                        return p ? (
                          <div className="rounded-lg border bg-card p-3 shadow-sm">
                            <b>{p.label}</b>
                            <p>
                              {p.sessionCount} phiên · {p.orderCompleteCount} phiên đặt hàng
                            </p>
                          </div>
                        ) : null
                      }}
                    />
                    <Pie
                      data={rows}
                      dataKey="eventCount"
                      nameKey="label"
                      innerRadius="60%"
                      outerRadius="90%"
                      paddingAngle={2}
                      cursor="pointer"
                      onClick={(_, i) => select(rows[i].channel)}
                    />
                  </PieChart>
                </ChartContainer>
                <div className="max-h-52 overflow-auto text-xs">{labels}</div>
              </div>
            )
          }}
        </ReportBody>
      </ReportPanel>
    </>
  )
}
