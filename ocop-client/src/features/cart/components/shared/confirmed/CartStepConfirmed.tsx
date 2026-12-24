import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'

import type { MasterOrder } from '@/features/orders/types/order.types'

interface CartStepConfirmedProps {
  order: MasterOrder
  onBackToCart: () => void
}

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Bước 3: Xác nhận đặt hàng thành công kèm tóm tắt các đơn con đã tách theo HTX
export function CartStepConfirmed({
  order,
  onBackToCart,
}: CartStepConfirmedProps) {
  const reduce = !!useReducedMotion()
  const subOrders = order.subOrders ?? []

  const subOrderCards = subOrders.map((sub) => (
    <div
      key={sub.id}
      className="flex items-center justify-between gap-3 border-b border-border py-2.5 text-sm last:border-b-0"
    >
      <div className="min-w-0 text-left">
        <p className="truncate font-semibold text-foreground">
          {sub.cooperativeName}
        </p>
        <p className="text-xs text-muted-foreground">
          Mã đơn con: {sub.id} · {sub.items.length} sản phẩm
        </p>
      </div>
      <span className="shrink-0 font-bold text-primary tabular-nums">
        {formatPriceVnd(sub.subTotal + sub.shippingFee)}
      </span>
    </div>
  ))

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center">
      <svg
        width="76"
        height="76"
        viewBox="0 0 76 76"
        fill="none"
        aria-hidden="true"
        className="mx-auto mb-5 block text-primary"
      >
        <motion.circle
          cx="38"
          cy="38"
          r="35"
          stroke="currentColor"
          strokeWidth="3.5"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.path
          d="M24 39.5l9.5 9.5L53 28"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>

      <h2 className="text-2xl font-bold tracking-tight text-foreground">
        Đặt hàng sỉ thành công!
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Đơn hàng tổng{' '}
        <strong className="font-semibold text-foreground">{order.id}</strong> đã
        được ghi nhận và tách tự động tới {subOrders.length} Hợp tác xã để xác
        nhận xuất kho.
      </p>

      <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4">
        <p className="mb-2 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Tóm tắt đơn hàng
        </p>
        <div>{subOrderCards}</div>
        <div className="mt-3 flex items-baseline justify-between border-t border-border pt-3">
          <span className="text-sm font-semibold text-foreground">
            Tổng cộng
          </span>
          <span className="text-xl font-bold text-primary tabular-nums">
            {formatPriceVnd(order.totalAmount)}
          </span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/products"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Tiếp tục mua sắm
        </Link>
        <button
          type="button"
          onClick={onBackToCart}
          className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
        >
          Quay lại giỏ hàng
        </button>
      </div>
    </div>
  )
}

