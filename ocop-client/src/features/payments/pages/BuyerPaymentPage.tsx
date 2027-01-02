import { Link, useParams, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { usePaymentStatus } from '../hooks/usePaymentStatus'
import { PendingPaymentView } from '../components/buyer/PendingPaymentView'
import { PaidOrderView } from '../components/buyer/PaidOrderView'

export function BuyerPaymentPage() {
  const { orderId } = useParams()
  const [query] = useSearchParams()
  const reference = query.get('vnp_TxnRef')
  const id =
    orderId ?? (reference && sessionStorage.getItem('vnpay:' + reference))

  if (!id) {
    return (
      <div className="mx-auto my-8 max-w-xl space-y-4 rounded-xl bg-card p-6 text-center shadow-xs">
        <p>
          Không tìm thấy đơn hàng trong phiên này. Hãy kiểm tra trạng thái đơn
          trước khi thanh toán lại.
        </p>
        <Link className="font-semibold text-primary" to="/orders">
          Xem đơn hàng của tôi
        </Link>
      </div>
    )
  }
  return <PaymentView key={id} orderId={id} returning={!orderId} />
}

function PaymentView({
  orderId,
  returning,
}: {
  orderId: string
  returning: boolean
}) {
  const { status, error, refresh } = usePaymentStatus(orderId)
  if (!error && status?.paymentStatus === 'PAID') {
    return <PaidOrderView orderId={orderId} />
  }
  return (
    <div className="mx-auto w-full max-w-3xl px-3 py-6 sm:px-5">
      <section className="space-y-5 rounded-xl bg-card p-5 shadow-xs sm:p-8">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">Thanh toán đơn hàng</h1>
          <span className="text-sm text-muted-foreground">
            {status?.orderCode}
          </span>
        </header>
        {error ? (
          <div className="space-y-4">
            <p role="alert">{error}</p>
            <Button onClick={refresh}>Kiểm tra lại</Button>
          </div>
        ) : !status ? (
          <Skeleton className="h-72 w-full" />
        ) : status.paymentStatus === 'UNPAID' ||
          status.paymentStatus === 'PENDING' ? (
          <PendingPaymentView
            status={status}
            refresh={refresh}
            returning={returning}
          />
        ) : (
          <p role="status">
            {status.paymentStatus === 'FAILED'
              ? 'Thanh toán không thành công hoặc đã hết hạn.'
              : 'Đơn hàng đã được ghi nhận hoàn tiền một phần hoặc toàn bộ.'}
          </p>
        )}
        <footer className="flex flex-wrap justify-between gap-3 border-t pt-4 text-sm font-semibold text-primary">
          <Link to={'/orders/' + orderId}>Xem chi tiết đơn hàng</Link>
          <Link to="/products">Tiếp tục mua sắm</Link>
        </footer>
      </section>
    </div>
  )
}
