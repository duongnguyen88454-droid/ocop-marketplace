import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { useCheckoutFlow } from '../../hooks/useCheckoutFlow'
import {
  CartProgressHeader,
  CartStepCheckout,
  CartStepConfirmed,
  CartStepPayment,
} from '../shared'

// Trang Thanh toán 3 bước dành riêng cho Mobile (/checkout): tái sử dụng 100% useCheckoutFlow & các bước dùng chung
export function CheckoutMobile() {
  const reduce = !!useReducedMotion()
  const {
    stepper,
    quote,
    receiverForm,
    paymentMethod,
    createdOrder,
    setReceiverForm,
    setPaymentMethod,
    goBackToCart,
    goToPayment,
    goBackToShipping,
    submitOrder,
  } = useCheckoutFlow()

  const currentStepId = stepper.current.id

  const transition = reduce
    ? { duration: 0 }
    : { duration: 0.3, ease: [0.16, 1, 0.3, 1] as const }

  return (
    <div className="mx-auto w-full max-w-lg space-y-4 px-3 py-3">
      <CartProgressHeader stepper={stepper} />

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
              paymentMethod={paymentMethod}
              onPaymentMethodChange={setPaymentMethod}
              onBackToShipping={goBackToShipping}
              onConfirmOrder={submitOrder}
            />
          )}

          {currentStepId === 'confirmed' && createdOrder && (
            <CartStepConfirmed
              order={createdOrder}
              onBackToCart={goBackToCart}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

