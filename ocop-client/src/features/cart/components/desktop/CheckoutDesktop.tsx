import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { useCheckoutFlow } from '../../hooks/useCheckoutFlow'
import {
  CartProgressHeader,
  CartStepCheckout,
  CartStepConfirmed,
  CartStepPayment,
} from '../shared'

// Trang Thanh toán (/checkout): thể hiện từng bước thanh toán bằng @stepperize/react
export function CheckoutDesktop() {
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
    : { duration: 0.35, ease: [0.16, 1, 0.3, 1] as const }

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 lg:px-5">
      <CartProgressHeader stepper={stepper} />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStepId}
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -12 }}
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

