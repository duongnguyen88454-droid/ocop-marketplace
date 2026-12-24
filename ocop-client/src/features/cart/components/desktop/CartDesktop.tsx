import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { useCartFlow } from '../../hooks/useCartFlow'
import {
  CartProgressHeader,
  CartStepCheckout,
  CartStepConfirmed,
  CartStepItems,
} from '../shared'

// Giao diện Giỏ hàng & Đặt hàng 3 bước dành riêng cho Laptop / Desktop
export function CartDesktop() {
  const reduce = !!useReducedMotion()
  const {
    step,
    cart,
    selectedIds,
    selectedSummary,
    receiverForm,
    quote,
    createdOrder,
    setStep,
    setReceiverForm,
    toggleItem,
    toggleGroup,
    updateItemQuantity,
    removeItem,
    proceedToCheckout,
    submitOrder,
  } = useCartFlow()

  const transition = reduce
    ? { duration: 0 }
    : { duration: 0.35, ease: [0.16, 1, 0.3, 1] as const }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-8 lg:px-8">
      <CartProgressHeader step={step} />

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -12 }}
          transition={transition}
        >
          {step === 1 && (
            <CartStepItems
              cart={cart}
              selectedIds={selectedIds}
              selectedCount={selectedSummary.count}
              selectedSubtotal={selectedSummary.subtotal}
              onToggleGroup={toggleGroup}
              onToggleItem={toggleItem}
              onUpdateQuantity={updateItemQuantity}
              onRemoveItem={removeItem}
              onProceedToCheckout={proceedToCheckout}
            />
          )}

          {step === 2 && quote && (
            <CartStepCheckout
              quote={quote}
              form={receiverForm}
              onFormChange={setReceiverForm}
              onBackToCart={() => setStep(1)}
              onSubmitOrder={submitOrder}
            />
          )}

          {step === 3 && createdOrder && (
            <CartStepConfirmed
              order={createdOrder}
              onBackToCart={() => setStep(1)}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

