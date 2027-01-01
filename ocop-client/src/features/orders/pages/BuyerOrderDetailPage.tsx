import { useParams } from 'react-router'

import { BuyerOrderDetailDesktop } from '@/features/orders/components/buyer/desktop/BuyerOrderDetailDesktop'

export function BuyerOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>()

  return <BuyerOrderDetailDesktop key={orderId} orderId={orderId} />
}

