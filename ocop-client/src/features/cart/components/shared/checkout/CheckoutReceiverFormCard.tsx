import { ProvinceSelect } from '@/components/common'

import type { CheckoutReceiverForm } from '../../../types/cart.types'

interface CheckoutReceiverFormCardProps {
  form: CheckoutReceiverForm
  onFormChange: (next: CheckoutReceiverForm) => void
}

// Khối nhập thông tin người nhận & địa chỉ giao hàng ở bước Checkout
export function CheckoutReceiverFormCard({
  form,
  onFormChange,
}: CheckoutReceiverFormCardProps) {
  const setField = (key: keyof CheckoutReceiverForm) => (value: string) =>
    onFormChange({ ...form, [key]: value })

  return (
    <div className="space-y-5 rounded-xl bg-card p-6 shadow-xs">
      <h2 className="text-base font-semibold text-foreground">
        Thông tin nhận hàng
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Tên người nhận *
          </span>
          <input
            type="text"
            value={form.receiverName}
            onChange={(e) => setField('receiverName')(e.target.value)}
            placeholder="Nguyễn Văn A"
            className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Số điện thoại nhận hàng *
          </span>
          <input
            type="tel"
            value={form.receiverPhone}
            onChange={(e) => setField('receiverPhone')(e.target.value)}
            placeholder="09xxxxxxxx"
            className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Tỉnh / Thành phố *
          </span>
          <ProvinceSelect
            value={form.provinceCode}
            onChange={setField('provinceCode')}
            placeholder="Chọn tỉnh / thành phố"
            className="h-10 rounded-xl bg-background"
          />
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Địa chỉ giao hàng chi tiết *
          </span>
          <input
            type="text"
            value={form.shippingAddress}
            onChange={(e) => setField('shippingAddress')(e.target.value)}
            placeholder="Số nhà, đường, phường/xã..."
            className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          Ghi chú cho Hợp tác xã (tùy chọn)
        </span>
        <textarea
          rows={3}
          value={form.note}
          onChange={(e) => setField('note')(e.target.value)}
          placeholder="Yêu cầu giờ giao hàng, xuất hóa đơn VAT..."
          className="w-full rounded-xl border border-input bg-background p-3.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </label>
    </div>
  )
}

