import { useId } from 'react'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { formatDate } from '@/utils'
import type { dailyBalances } from '../../../utils/walletActivity'
import { formatMoney } from '../../../utils/walletFormat'

import { balanceConfig, balanceKeys } from '../../../utils/walletChart'

export function BalanceAreaChart({
  points,
}: {
  points: ReturnType<typeof dailyBalances>
}) {
  const id = useId()
  const gradients = balanceKeys.map((key) => (
    <linearGradient key={key} id={id + key} x1="0" y1="0" x2="0" y2="1">
      <stop
        offset="0%"
        stopColor={balanceConfig[key].color}
        stopOpacity={0.23}
      />
      <stop
        offset="100%"
        stopColor={balanceConfig[key].color}
        stopOpacity={0.01}
      />
    </linearGradient>
  ))
  const areas = balanceKeys.map((key) => (
    <Area
      key={key}
      type="linear"
      dataKey={key}
      stroke={balanceConfig[key].color}
      strokeWidth={2.25}
      fill={'url(#' + id + key + ')'}
      isAnimationActive={false}
      activeDot={{ r: 4 }}
    />
  ))

  return (
    <ChartContainer
      config={balanceConfig}
      className="aspect-auto h-48 min-h-48 w-full flex-1"
    >
      <AreaChart
        accessibilityLayer
        data={points}
        margin={{ left: 0, right: 14, top: 8, bottom: 0 }}
      >
        <defs>{gradients}</defs>
        <CartesianGrid
          vertical={false}
          strokeDasharray="4 4"
          stroke="var(--border)"
        />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={14}
          tickFormatter={(date) => formatDate(date).slice(0, 5)}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          width={47}
          tickFormatter={(value) =>
            value ? (value / 1000000).toLocaleString('vi-VN') + ' tr' : '0'
          }
        />
        <ChartTooltip
          cursor={{ stroke: 'var(--border)' }}
          content={
            <ChartTooltipContent
              labelFormatter={(date) => formatDate(String(date))}
              formatter={(value, key) => (
                <div className="flex w-full justify-between gap-5">
                  <span>
                    {balanceConfig[key as keyof typeof balanceConfig].label}
                  </span>
                  <strong>{formatMoney(Number(value))}</strong>
                </div>
              )}
            />
          }
        />
        {areas}
      </AreaChart>
    </ChartContainer>
  )
}
