import { useEffect, useRef, useState, type ChangeEvent } from 'react'

import { AddressLocationPicker, geocodeVietnamAddress, type Coordinates } from '@/components/map'
import { Field, FieldError, FieldGroup } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'

import type { BuyerFormErrors, BuyerFormValues } from '../../types/auth.types'
import { BUYER_FIELD_CLASS } from '../../utils/validateBuyerForm'

interface BuyerBusinessFieldsProps {
  values: BuyerFormValues
  errors: BuyerFormErrors
  coords: Coordinates | null
  coordsError?: string
  disabled: boolean
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onCoordsChange: (coords: Coordinates) => void
}

// Hiển thị thông tin hộ kinh doanh và tự động định vị địa chỉ trên bản đồ
export const BuyerBusinessFields = ({
  values,
  errors,
  coords,
  coordsError,
  disabled,
  onChange,
  onCoordsChange,
}: BuyerBusinessFieldsProps) => {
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
      <Field data-invalid={!!errors.taxCode}>
        <Input
          id="taxCode"
          name="taxCode"
          type="text"
          value={values.taxCode}
          onChange={onChange}
          aria-invalid={!!errors.taxCode}
          placeholder="Mã số thuế cơ sở kinh doanh của bạn"
          className={BUYER_FIELD_CLASS}
          disabled={disabled}
        />
        {errors.taxCode && <FieldError>{errors.taxCode}</FieldError>}
      </Field>

      <Field data-invalid={!!errors.businessName}>
        <Input
          id="businessName"
          name="businessName"
          type="text"
          value={values.businessName}
          onChange={onChange}
          aria-invalid={!!errors.businessName}
          placeholder="Tên theo giấy phép kinh doanh"
          className={BUYER_FIELD_CLASS}
          disabled={disabled}
        />
        {errors.businessName && <FieldError>{errors.businessName}</FieldError>}
      </Field>

      <Field data-invalid={!!errors.address || !!coordsError}>
        <Input
          id="address"
          name="address"
          type="text"
          value={values.address}
          onChange={onChange}
          aria-invalid={!!errors.address}
          placeholder="Địa chỉ chi tiết mua hàng"
          className={BUYER_FIELD_CLASS}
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
