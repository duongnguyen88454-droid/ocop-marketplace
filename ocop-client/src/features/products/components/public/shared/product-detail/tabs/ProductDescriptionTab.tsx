interface ProductDescriptionTabProps {
  description: string
}

// Nội dung tab Mô tả sản phẩm OCOP
export function ProductDescriptionTab({
  description,
}: ProductDescriptionTabProps) {
  return (
    <div className="max-w-3xl text-sm leading-relaxed whitespace-pre-line text-foreground/90">
      {description}
    </div>
  )
}

