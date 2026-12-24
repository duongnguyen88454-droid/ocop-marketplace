interface ProductPriceSummaryProps {
  unitPrice: number
}

// Thẻ hiển thị đơn giá sỉ hiện tại
export function ProductPriceSummary({ unitPrice }: ProductPriceSummaryProps) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="mt-0.5 text-3xl font-bold text-primary tabular-nums sm:text-3xl">
            {unitPrice.toLocaleString('vi-VN')}đ
            <span className="ml-1 text-sm font-normal text-muted-foreground">
              / SP
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}

