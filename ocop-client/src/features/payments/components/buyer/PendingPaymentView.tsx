import { useEffect, useRef, useState } from 'react'
import { Clock3Icon, LoaderCircleIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { getApiErrorMessage } from '@/utils/apiError'
import type { OrderPaymentStatusResponse } from '../../types/payment.types'
import { openVnpay, startPayment } from '../../utils/startPayment'

interface Props {
  status: OrderPaymentStatusResponse
  refresh: () => void
  returning: boolean
}

export function PendingPaymentView({ status, refresh, returning }: Props) {
  const payment = status.latestPayment
  const deadline = status.paymentExpiresAt ?? payment?.expiresAt
  const [now, setNow] = useState(Date.now)
  const [busy, setBusy] = useState(false)
  const submitting = useRef(false)
  const seconds = deadline
    ? Math.ceil((Date.parse(deadline) - now) / 1000)
    : null
  const expired = seconds !== null && seconds <= 0
  const pending = payment?.status === 'PENDING'
  const vnpayUrl = payment?.paymentUrl

  useEffect(() => {
    if (!deadline || expired) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [deadline, expired])

  async function retry() {
    if (submitting.current) return
    submitting.current = true
    setBusy(true)
    try {
      await startPayment(status.orderId)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể mở phiên thanh toán'))
    } finally {
      submitting.current = false
      setBusy(false)
      refresh()
    }
  }

  if (expired)
    return (
      <p role="status">
        Đã hết thời gian thanh toán. Vui lòng không chuyển thêm tiền. Đang kiểm
        tra kết quả với hệ thống.
      </p>
    )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary/5 p-4 text-primary">
        <strong className="text-2xl">
          {payment
            ? payment.amount.toLocaleString('vi-VN') + ' đ'
            : 'Chờ thanh toán'}
        </strong>
        {seconds !== null && (
          <span className="flex items-center gap-2 text-sm font-semibold tabular-nums">
            <Clock3Icon className="size-4" /> Còn {Math.floor(seconds / 60)}:
            {String(seconds % 60).padStart(2, '0')}
          </span>
        )}
      </div>
      {pending ? (
        <div className="space-y-3 text-center">
          <p
            className="flex items-center justify-center gap-2 text-sm"
            role="status"
          >
            <LoaderCircleIcon className="size-4 animate-spin text-primary" />
            {returning
              ? 'Đang xác minh kết quả từ VNPay…'
              : 'Đang chờ xác nhận thanh toán…'}
          </p>
          {vnpayUrl && (
            <Button
              onClick={() => {
                try {
                  openVnpay(status.orderId, vnpayUrl)
                } catch {
                  toast.error(
                    'Không mở được VNPay. Hãy kiểm tra liên kết và quyền lưu phiên.',
                  )
                }
              }}
            >
              Tiếp tục với VNPay
            </Button>
          )}
          <p className="text-xs text-muted-foreground">
            Nếu đã thanh toán, vui lòng chờ xác nhận và không chuyển tiền lần
            nữa.
          </p>
        </div>
      ) : (
        <div className="space-y-4 text-center">
          <p>
            {payment
              ? 'Giao dịch chưa thành công.'
              : 'Đơn đã tạo. Tiếp tục thanh toán qua VNPay.'}
          </p>
          <Button disabled={busy} onClick={() => void retry()}>
            Mở VNPay
          </Button>
        </div>
      )}
    </div>
  )
}
