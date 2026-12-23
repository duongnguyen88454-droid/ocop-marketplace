import { motion, useReducedMotion } from 'motion/react'

interface PriceRangeFilterProps {
  buckets: number[]
  maxBucket: number
  maxPrice: number
  step: number
  range: [number, number]
  onRangeChange: (next: [number, number]) => void
}

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Bộ lọc khoảng giá kèm biểu đồ phân bố giá và thanh trượt 2 đầu
export function PriceRangeFilter({
  buckets,
  maxBucket,
  maxPrice,
  step,
  range,
  onRangeChange,
}: PriceRangeFilterProps) {
  const reduce = !!useReducedMotion()

  const histogramBars = buckets.map((count, index) => {
    const inside =
      (index * maxPrice) / buckets.length >=
        range[0] - maxPrice / buckets.length + 0.01 &&
      ((index + 1) * maxPrice) / buckets.length <=
        range[1] + maxPrice / buckets.length - 0.01

    return (
      <motion.span
        key={index}
        className="flex-1 rounded-t-xs"
        animate={{
          height: `${Math.max(8, (count / maxBucket) * 100)}%`,
          backgroundColor: inside ? 'var(--primary)' : 'var(--border)',
        }}
        transition={{ duration: reduce ? 0 : 0.18 }}
      />
    )
  })

  const leftPercent = maxPrice > 0 ? (range[0] / maxPrice) * 100 : 0
  const rightPercent = maxPrice > 0 ? 100 - (range[1] / maxPrice) * 100 : 0

  return (
    <div>
      <div className="flex h-12 items-end gap-1" aria-hidden="true">
        {histogramBars}
      </div>

      <div className="relative mt-2 h-5">
        <span className="absolute top-1/2 right-0 left-0 h-1 -translate-y-1/2 rounded-full bg-border" />
        <span
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-primary"
          style={{ left: `${leftPercent}%`, right: `${rightPercent}%` }}
        />

        <input
          type="range"
          min={0}
          max={maxPrice}
          step={step}
          value={range[0]}
          aria-label="Giá tối thiểu"
          aria-valuetext={formatPriceVnd(range[0])}
          onChange={(event) => {
            const nextMin = Number(event.target.value)
            onRangeChange([Math.min(nextMin, range[1] - step), range[1]])
          }}
          className="pf-range pointer-events-none absolute inset-0 h-5 w-full cursor-pointer appearance-none bg-transparent"
        />

        <input
          type="range"
          min={0}
          max={maxPrice}
          step={step}
          value={range[1]}
          aria-label="Giá tối đa"
          aria-valuetext={formatPriceVnd(range[1])}
          onChange={(event) => {
            const nextMax = Number(event.target.value)
            onRangeChange([range[0], Math.max(nextMax, range[0] + step)])
          }}
          className="pf-range pointer-events-none absolute inset-0 h-5 w-full cursor-pointer appearance-none bg-transparent"
        />
      </div>

      <div className="mt-2 flex justify-between text-xs font-medium text-muted-foreground tabular-nums">
        <span>{formatPriceVnd(range[0])}</span>
        <span>{formatPriceVnd(range[1])}</span>
      </div>
    </div>
  )
}

