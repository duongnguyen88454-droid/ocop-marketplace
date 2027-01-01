import { createOrderPayment } from '../api/paymentsApi'

export function openVnpay(orderId: string, url: string) {
  const target = new URL(url)
  const reference = target.searchParams.get('vnp_TxnRef')
  if (!reference || target.protocol !== 'https:') {
    throw new Error('Liên kết VNPay không hợp lệ')
  }
  sessionStorage.setItem('vnpay:' + reference, orderId)
  window.location.replace(target.href)
}

export async function startPayment(orderId: string) {
  const payment = await createOrderPayment(orderId, { method: 'VNPAY' })
  openVnpay(orderId, payment.paymentUrl)
}
