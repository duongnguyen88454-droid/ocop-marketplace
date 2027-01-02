import { useEffect, useState } from 'react'
import { TruckIcon } from 'lucide-react'

// Đếm theo giờ hẹn từ BE. Chỉ BE mới được xác nhận trạng thái đã giao.
export function DeliveryCountdown({ deadline }: { deadline: string | null }) {
  return deadline ? <Timer key={deadline} end={Date.parse(deadline)} /> : null
}

function Timer({ end }: { end: number }) {
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    if (!end) return
    const timer = window.setInterval(() => {
      const time = Date.now()
      setNow(time)
      if (time >= end) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [end])

  if (!end) return null
  const seconds = Math.ceil((end - now) / 1000)
  const remaining = [Math.floor(seconds / 60), seconds % 60]
    .map((value) => String(value).padStart(2, '0'))
    .join(':')

  return (
    <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-primary @[48rem]:justify-center">
      <TruckIcon className="size-3.5 shrink-0" aria-hidden="true" />
      <span role="timer" className="tabular-nums">
        {seconds > 0 ? `Giao sau ${remaining}` : 'Đang cập nhật…'}
      </span>
    </div>
  )
}
