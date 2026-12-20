import { Badge } from '@/components/ui/badge'

import type { OcopCertificateDetail } from '../../../../types/producer.types'

interface CertificateProductOverviewProps {
  certificate: OcopCertificateDetail
}

// Hiển thị ảnh, khối lượng, loại bảo quản và mô tả sản phẩm trong mục "Thông tin sản phẩm"
export function CertificateProductOverview({
  certificate,
}: CertificateProductOverviewProps) {
  const images = certificate.productImages ?? []

  const imageCards = images.map((img, index) => (
    <div
      key={img.id}
      className="relative overflow-hidden rounded-lg border border-border bg-muted/20"
    >
      <img
        src={img.imageUrl}
        alt={`Ảnh sản phẩm ${index + 1}`}
        className="h-24 w-full object-cover"
      />
      {index === 0 && (
        <Badge className="absolute bottom-1 left-1 px-1.5 py-0 text-[10px]">
          Ảnh bìa
        </Badge>
      )}
    </div>
  ))

  return (
    <div className="flex flex-col gap-3 text-sm">
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {imageCards}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">Khối lượng</p>
          <p className="font-medium text-foreground">
            {certificate.productWeightKg !== undefined
              ? `${certificate.productWeightKg} kg`
              : '—'}
          </p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground">Loại bảo quản</p>
          <p className="font-medium text-foreground">
            {certificate.productIsPerishable
              ? 'Hàng tươi sống / cần bảo quản lạnh'
              : 'Hàng thường'}
          </p>
        </div>
      </div>

      {certificate.productDescription && (
        <div>
          <p className="text-xs text-muted-foreground">Mô tả sản phẩm</p>
          <p className="mt-0.5 whitespace-pre-line text-sm text-foreground">
            {certificate.productDescription}
          </p>
        </div>
      )}
    </div>
  )
}
