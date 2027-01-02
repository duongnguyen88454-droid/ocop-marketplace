import { useEffect, useState } from 'react'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  fetchVietnamProvincesV2,
  getProvinceDisplayName,
  normalizeProvinceCode,
  VIETNAM_PROVINCES_V2,
  VIETNAM_REGION_OPTIONS,
  type VietnamProvinceV2,
} from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

interface ProvinceSelectProps {
  id?: string
  value: string
  onChange: (provinceCode: string) => void
  disabled?: boolean
  invalid?: boolean
  placeholder?: string
  className?: string
}

// Dropdown dùng chung chọn 34 Tỉnh/Thành phố (chuẩn hành chính v2 từ provinces.open-api.vn) phân nhóm theo 3 Miền
export function ProvinceSelect({
  id,
  value,
  onChange,
  disabled = false,
  invalid = false,
  placeholder = 'Chọn tỉnh / thành phố',
  className,
}: ProvinceSelectProps) {
  const [provinces, setProvinces] = useState<readonly VietnamProvinceV2[]>(
    VIETNAM_PROVINCES_V2,
  )

  useEffect(() => {
    let active = true
    void fetchVietnamProvincesV2().then((list) => {
      if (active) setProvinces(list)
    })
    return () => {
      active = false
    }
  }, [])

  const normalizedValue = normalizeProvinceCode(value)
  const selectedLabel = normalizedValue
    ? getProvinceDisplayName(normalizedValue, false)
    : undefined

  const regionGroups = VIETNAM_REGION_OPTIONS.map((region) => {
    const regionProvinces = provinces.filter((p) => p.region === region.value)
    const optionItems = regionProvinces.map((province) => (
      <SelectItem key={province.code} value={province.code}>
        {province.name}
      </SelectItem>
    ))

    return (
      <SelectGroup key={region.value}>
        {optionItems}
      </SelectGroup>
    )
  })

  return (
    <Select
      value={normalizedValue}
      onValueChange={(next) => onChange(next ?? '')}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        aria-invalid={invalid || undefined}
        className={cn(
          'w-full min-w-0 justify-between',
          !selectedLabel && 'text-muted-foreground',
          className,
        )}
      >
        <SelectValue placeholder={placeholder}>
          {selectedLabel ?? placeholder}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="max-h-72">{regionGroups}</SelectContent>
    </Select>
  )
}

