import type { PublicCooperativeProfile } from '../../../types/publicCooperative.types'

interface CooperativeBasicInfoProps {
  cooperative: PublicCooperativeProfile
}

// Phần thông tin cơ bản của HTX: vị trí, ngày tham gia, pháp lý & giấy tờ xác thực (phải)
export function CooperativeBasicInfo({
  cooperative,
}: CooperativeBasicInfoProps) {
  return (
    <aside className="space-y-4 rounded-xl border border-dashed border-border bg-muted/30 p-5">
      <p className="text-sm font-semibold text-foreground">
        CooperativeBasicInfo (Thông tin cơ bản &amp; Pháp lý)
      </p>

      <div className="space-y-2.5 text-xs text-muted-foreground">
        <div className="rounded-lg border border-dashed border-border bg-card/60 p-3">
          <p className="font-semibold text-foreground">Vị trí &amp; Địa chỉ</p>
          <p className="mt-1">
            {cooperative.address} ({cooperative.provinceCode})
          </p>
        </div>

        <div className="rounded-lg border border-dashed border-border bg-card/60 p-3">
          <p className="font-semibold text-foreground">Pháp lý &amp; Giấy tờ</p>
          <p className="mt-1">
            Trạng thái xác thực HTX OCOP · Ngày tham gia:{' '}
            {cooperative.createdAt.slice(0, 10)}
          </p>
        </div>
      </div>
    </aside>
  )
}

