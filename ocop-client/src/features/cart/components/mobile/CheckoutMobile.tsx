import { LoaderCircleIcon } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { ListRowsSkeleton } from '@/components/skeletons'

import { useCheckoutFlow } from '../../hooks/useCheckoutFlow'
import {
  CartProgressHeader,
  CartStepCheckout,
  CartStepPayment,
} from '../shared'

// Trang Thanh toán 3 bước dành riêng cho Mobile (/checkout): nối API #14 & #15
export function CheckoutMobile() {
  const reduce = !!useReducedMotion()
  const {
    stepper,
    quote,
    isLoadingQuote,
    quoteError,
    receiverForm,
    isSubmitting,
    setReceiverForm,
    goBackToCart,
    goToPayment,
    goBackToShipping,
    submitOrder,
  } = useCheckoutFlow()

  const currentStepId = stepper.current.id

  const transition = reduce
    ? { duration: 0 }
    : { duration: 0.3, ease: [0.16, 1, 0.3, 1] as const }

  if (isLoadingQuote) {
    return (
      <div className="mx-auto w-full max-w-lg px-3 py-3">
        <ListRowsSkeleton rows={3} />
      </div>
    )
  }

  if (!quote) {
    return (
      <div className="mx-auto w-full max-w-lg px-3 py-8 text-center">
        <div className="rounded-xl bg-card p-6 shadow-xs">
          <p className="text-sm font-semibold text-foreground">
            {quoteError ?? 'Không có báo giá đơn hàng'}
          </p>
          <button
            type="button"
            onClick={goBackToCart}
            className="mt-4 inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            Quay lại giỏ hàng
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-lg space-y-4 px-3 py-3">
      <CartProgressHeader stepper={stepper} locked={isSubmitting} />

      <fieldset
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className="relative min-w-0"
      >
        {isSubmitting && (
          <div
            role="status"
            aria-label="Đang xử lý"
            className="absolute inset-0 z-20 flex items-center justify-center rounded-lg bg-background/60 backdrop-blur-[2px]"
          >
            <LoaderCircleIcon className="size-7 animate-spin text-primary" />
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStepId}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -10 }}
            transition={transition}
          >
            {currentStepId === 'shipping' && (
              <CartStepCheckout
                quote={quote}
                form={receiverForm}
                onFormChange={setReceiverForm}
                onBackToCart={goBackToCart}
                onSubmitOrder={goToPayment}
              />
            )}

            {currentStepId === 'payment' && (
              <CartStepPayment
                quote={quote}
                form={receiverForm}
                onBackToShipping={goBackToShipping}
                onConfirmOrder={submitOrder}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </fieldset>
    </div>
  )
}
