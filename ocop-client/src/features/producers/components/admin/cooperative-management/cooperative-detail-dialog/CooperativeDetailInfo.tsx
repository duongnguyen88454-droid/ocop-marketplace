import type { CooperativeDetailInfoProps } from '../../../../types/producer.types'

// Hiển thị thông tin người đại diện (họ tên, SĐT, email) và địa chỉ của HTX
export function CooperativeDetailInfo({ cooperative }: CooperativeDetailInfoProps) {
  return (
    <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
      <div>
        <p className="text-xs text-muted-foreground">Người đại diện</p>
        <p className="font-medium text-foreground">{cooperative.fullName}</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">Số điện thoại</p>
        <p className="font-medium text-foreground">{cooperative.phone ?? '—'}</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">Email</p>
        <p className="font-medium text-foreground">{cooperative.email}</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">Mã tỉnh / thành</p>
        <p className="font-medium text-foreground">{cooperative.provinceCode}</p>
      </div>
      <div className="sm:col-span-2">
        <p className="text-xs text-muted-foreground">Địa chỉ</p>
        <p className="font-medium text-foreground">{cooperative.address}</p>
      </div>
    </div>
  )
}

