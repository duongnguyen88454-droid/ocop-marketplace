import { useEffect, useRef, useState, type ChangeEvent } from 'react'

import { AddressLocationPicker, geocodeVietnamAddress, type Coordinates } from '@/components/map'
import { Field, FieldError, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { ProvinceSelect } from '@/components/ui/province-select'
import { Spinner } from '@/components/ui/spinner'
import { Base64ImageUpload } from '@/components/upload'

import type { HtxFormErrors, HtxFormValues } from '../../types/auth.types'
import { HTX_FIELD_CLASS } from '../../utils/validateHtxForm'

interface HtxCooperativeFieldsProps {
  values: HtxFormValues
  errors: HtxFormErrors
  coords: Coordinates | null
  coordsError?: string
  disabled: boolean
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onProvinceChange: (provinceCode: string) => void
  onCoordsChange: (coords: Coordinates) => void
  onLicenseChange: (base64: string) => void
}

// Hiển thị thông tin hợp tác xã, tải giấy phép và định vị địa chỉ
export const HtxCooperativeFields = ({
  values,
  errors,
  coords,
  coordsError,
  disabled,
  onChange,
  onProvinceChange,
  onCoordsChange,
  onLicenseChange,
}: HtxCooperativeFieldsProps) => {
  const [locating, setLocating] = useState(false)
  const [locateError, setLocateError] = useState<string | null>(null)
  const onCoordsChangeRef = useRef(onCoordsChange)

  useEffect(() => {
    onCoordsChangeRef.current = onCoordsChange
  }, [onCoordsChange])

  useEffect(() => {
    const trimmed = values.address.trim()
    if (trimmed.length < 5) return

    let active = true
    const timer = setTimeout(async () => {
      setLocating(true)
      setLocateError(null)
      try {
        const result = await geocodeVietnamAddress(trimmed)
        if (!active) return
        if (!result) {
          setLocateError('Không tìm thấy vị trí phù hợp tại Việt Nam.')
          return
        }
        onCoordsChangeRef.current(result)
      } catch {
        if (active) setLocateError('Không thể định vị địa chỉ.')
      } finally {
        if (active) setLocating(false)
      }
    }, 700)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [values.address])

  return (
    <FieldGroup className="gap-3.5">
      <Field data-invalid={!!errors.cooperativeName}>
        <Input
          id="cooperativeName"
          name="cooperativeName"
          type="text"
          value={values.cooperativeName}
          onChange={onChange}
          aria-invalid={!!errors.cooperativeName}
          placeholder="Tên hợp tác xã cơ sở sản xuất OCOP"
          className={HTX_FIELD_CLASS}
          disabled={disabled}
        />
        {errors.cooperativeName && <FieldError>{errors.cooperativeName}</FieldError>}
      </Field>

      <Field data-invalid={!!errors.provinceCode}>
        <ProvinceSelect
          id="provinceCode"
          value={values.provinceCode}
          onChange={onProvinceChange}
          invalid={!!errors.provinceCode}
          placeholder="Chọn tỉnh / thành phố"
          className={HTX_FIELD_CLASS}
          disabled={disabled}
        />
        {errors.provinceCode && <FieldError>{errors.provinceCode}</FieldError>}
      </Field>

      <Base64ImageUpload
        id="businessLicenseUrl"
        folder="licenses"
        value={values.businessLicenseUrl}
        error={errors.businessLicenseUrl}
        disabled={disabled}
        placeholder="Ảnh giấy phép kinh doanh "
        previewAlt="Ảnh giấy phép kinh doanh"
        onChange={onLicenseChange}
      />

      <Field data-invalid={!!errors.address || !!coordsError}>
        <Input
          id="address"
          name="address"
          type="text"
          value={values.address}
          onChange={onChange}
          aria-invalid={!!errors.address}
          placeholder="Địa chỉ chi tiết hợp tác xã"
          className={HTX_FIELD_CLASS}
          disabled={disabled}
        />
        {errors.address && <FieldError>{errors.address}</FieldError>}

        {values.address.trim().length >= 5 && locating && (
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Spinner />
            Đang định vị trên bản đồ...
          </p>
        )}

        {values.address.trim().length >= 5 && locateError && (
          <FieldError>{locateError}</FieldError>
        )}

        {coords && <AddressLocationPicker value={coords} onChange={onCoordsChange} />}

        {coordsError && <FieldError>{coordsError}</FieldError>}
      </Field>
    </FieldGroup>
  )
}
