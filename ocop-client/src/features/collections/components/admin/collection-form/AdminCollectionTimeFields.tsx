import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import type { AdminCollectionFormValues } from '../../../types/collection.types'

interface AdminCollectionTimeFieldsProps {
  isEditMode: boolean
  values: Pick<
    AdminCollectionFormValues,
    'registrationStart' | 'registrationDeadline' | 'startDate' | 'endDate'
  >
  onChange: <K extends keyof AdminCollectionFormValues>(
    field: K,
    value: AdminCollectionFormValues[K],
  ) => void
}

// Khối chọn 4 mốc thời gian: Mở ĐK <= Hạn ĐK < Bắt đầu chạy < Kết thúc
export function AdminCollectionTimeFields({
  isEditMode,
  values,
  onChange,
}: AdminCollectionTimeFieldsProps) {
  return (
    <div className="space-y-3 border-t border-border/60 pt-4">
      <p className="text-xs font-bold text-foreground">
        Lịch mở đăng ký &amp; thời gian hiển thị
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="col-reg-start" className="text-[11px] font-semibold">
            Mở đăng ký HTX
          </Label>
          <Input
            id="col-reg-start"
            type="datetime-local"
            value={values.registrationStart}
            disabled={isEditMode}
            onChange={(e) => onChange('registrationStart', e.target.value)}
            className="h-9 rounded-xl text-xs tabular-nums"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="col-reg-end" className="text-[11px] font-semibold">
            Hạn chót đăng ký
          </Label>
          <Input
            id="col-reg-end"
            type="datetime-local"
            value={values.registrationDeadline}
            disabled={isEditMode}
            onChange={(e) => onChange('registrationDeadline', e.target.value)}
            className="h-9 rounded-xl text-xs tabular-nums"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="col-start" className="text-[11px] font-semibold">
            Bắt đầu chạy (LIVE)
          </Label>
          <Input
            id="col-start"
            type="datetime-local"
            value={values.startDate}
            disabled={isEditMode}
            onChange={(e) => onChange('startDate', e.target.value)}
            className="h-9 rounded-xl text-xs tabular-nums"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="col-end" className="text-[11px] font-semibold">
            Kết thúc chiến dịch
          </Label>
          <Input
            id="col-end"
            type="datetime-local"
            value={values.endDate}
            disabled={isEditMode}
            onChange={(e) => onChange('endDate', e.target.value)}
            className="h-9 rounded-xl text-xs tabular-nums"
          />
        </div>
      </div>
    </div>
  )
}

