import type { PublicProductCertificate } from '../../../../../types/publicProduct.types'

interface ProductCertificateTabProps {
  certificate: PublicProductCertificate
}

// Nội dung tab Chứng nhận OCOP của sản phẩm
export function ProductCertificateTab({
  certificate,
}: ProductCertificateTabProps) {
  return (
    <div className="max-w-xl space-y-2 text-sm">
      <p>
        <span className="text-muted-foreground">Hạng sao OCOP: </span>
        <strong className="font-semibold text-primary">
          OCOP {certificate.starRating} sao
        </strong>
      </p>
      <p>
        <span className="text-muted-foreground">Số quyết định: </span>
        <span className="font-medium text-foreground">
          {certificate.decisionNumber}
        </span>
      </p>
      <p>
        <span className="text-muted-foreground">Thời hạn hiệu lực: </span>
        <span className="text-foreground">
          {certificate.issueDate} – {certificate.expiryDate}
        </span>
      </p>
    </div>
  )
}

