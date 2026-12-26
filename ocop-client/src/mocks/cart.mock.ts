import tempImage from '@/assets/images/tempImage.png'
import type {
  CartResponse,
  PaymentMethodOption,
} from '@/features/cart/types/cart.types'
import type { CheckoutQuote } from '@/features/orders/types/order.types'

// Danh sách phương thức thanh toán mẫu cho bước Thanh toán (/checkout)
export const MOCK_PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'BANK_TRANSFER_ESCROW',
    title: 'Chuyển khoản ngân hàng (QR Escrow 48h)',
    description:
      'Tiền được giữ an toàn 48h sau khi giao hàng để đảm bảo chất lượng OCOP & chứng từ.',
    badge: 'Khuyên dùng',
  },
  {
    id: 'COD',
    title: 'Thanh toán khi nhận hàng (COD)',
    description:
      'Kiểm tra quy cách, tem truy xuất nguồn gốc QR trước khi thanh toán cho đơn vị vận chuyển.',
  },
  {
    id: 'E_WALLET',
    title: 'Ví điện tử / Cổng thanh toán trực tuyến',
    description:
      'Xác nhận giao dịch tức thì, tự động phát hành đơn xuất kho FEFO tới các Hợp tác xã.',
  },
]

// Dữ liệu mẫu giỏ hàng gom theo từng HTX (khớp 100% schema CartResponse của GET /api/v1/cart)
export const MOCK_CART_RESPONSE: CartResponse = {
  groups: [
    {
      coopId: 'coop-1',
      cooperativeName: 'HTX Chè Tân Cương Thái Nguyên',
      subtotal: 4370000,
      items: [
        {
          itemId: 'ci-1',
          productId: 'cat-1',
          productName: 'Chè Tân Cương Thái Nguyên Đặc Biệt (Hộp 500g)',
          thumbnailUrl: tempImage,
          quantity: 10,
          moq: 10,
          availableStock: 420,
          unitPrice: 185000,
          lineTotal: 1850000,
          isAvailable: true,
          unavailableReason: null,
        },
        {
          itemId: 'ci-2',
          productId: 'cat-2',
          productName: 'Mật Ong Hoa Rừng Tây Bắc Nguyên Chất (Chai 500ml)',
          thumbnailUrl: tempImage,
          quantity: 12,
          moq: 12,
          availableStock: 310,
          unitPrice: 210000,
          lineTotal: 2520000,
          isAvailable: true,
          unavailableReason: null,
        },
      ],
    },
    {
      coopId: 'coop-7',
      cooperativeName: 'HTX Nước Mắm Khải Hoàn Phú Quốc',
      subtotal: 1950000,
      items: [
        {
          itemId: 'ci-3',
          productId: 'cat-7',
          productName: 'Nước Mắm Cốt Nhĩ Phú Quốc 40 Độ Đạm (Thùng 6 chai)',
          thumbnailUrl: tempImage,
          quantity: 5,
          moq: 5,
          availableStock: 180,
          unitPrice: 390000,
          lineTotal: 1950000,
          isAvailable: true,
          unavailableReason: null,
        },
      ],
    },
  ],
  totalItems: 3,
  estimatedSubtotal: 6320000,
}

// Tạo báo giá tạm mẫu cho các món được chọn (khớp 100% schema CheckoutQuote của POST /api/v1/checkout/preview)
export function buildMockCheckoutQuote(
  cart: CartResponse,
  selectedIds: string[],
): CheckoutQuote {
  const selectedSet = new Set(selectedIds)

  const subOrders = cart.groups
    .map((group) => {
      const picked = group.items.filter(
        (item) => item.isAvailable && selectedSet.has(item.itemId),
      )
      if (picked.length === 0) return null

      const subTotal = picked.reduce((sum, item) => sum + item.lineTotal, 0)
      const shippingFee = 45000
      return {
        coopId: group.coopId,
        cooperativeName: group.cooperativeName,
        subTotal,
        shippingFee,
        totalAmount: subTotal + shippingFee,
        shippingMethod: 'STANDARD_3PL' as const,
        distanceKm: 120,
        totalWeightKg: picked.reduce((sum, item) => sum + item.quantity * 0.5, 0),
        estimatedDays: 2,
        isHighShippingRatio: false,
        distanceSource: 'HAVERSINE_ESTIMATED' as const,
        feeSource: 'ESTIMATED_SIMULATION' as const,
        isFallback: false,
        shippingNote: 'Giao tiêu chuẩn 3PL (ước tính theo khoảng cách & khối lượng)',
      }
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)

  const subTotal = subOrders.reduce((sum, s) => sum + s.subTotal, 0)
  const shippingFee = subOrders.reduce((sum, s) => sum + s.shippingFee, 0)

  return {
    quoteId: `QT-${Date.now().toString().slice(-6)}`,
    subTotal,
    shippingFee,
    totalAmount: subTotal + shippingFee,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    shippingAddress: '128 Nguyễn Thị Minh Khai, Quận 3',
    provinceCode: 'TP. Hồ Chí Minh',
    destLat: 10.7769,
    destLng: 106.7009,
    subOrders,
  }
}

