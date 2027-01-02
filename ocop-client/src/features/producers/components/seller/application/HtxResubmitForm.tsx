import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'

import { CloudImageUpload, ProvinceSelect } from '@/components/common'
import { AddressLocationPicker } from '@/components/map/AddressLocationPicker'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { useLogout } from '@/features/auth'
import type { Coordinates } from '@/types/geo.types'

import type {
  CoopApplicationDetail,
  ResubmitCooperativePayload,
} from '../../../types/producer.types'
import {
  type HtxResubmitFormErrors,
  validateHtxResubmitForm,
} from '../../../utils/validateHtxResubmitForm'

interface HtxResubmitFormProps {
  application: CoopApplicationDetail
  isSubmitting: boolean
  onSubmit: (payload: ResubmitCooperativePayload) => Promise<void>
}

const DEFAULT_COORDS: Coordinates = { destLat: 21.0285, destLng: 105.8542 }

// Form cho phép HTX bị từ chối chỉnh sửa thông tin và nộp lại hồ sơ (có validate từng trường)
export function HtxResubmitForm({
  application,
  isSubmitting,
  onSubmit,
}: HtxResubmitFormProps) {
  const navigate = useNavigate()
  const { logout } = useLogout()
  const [fullName, setFullName] = useState(application.fullName)
  const [phone, setPhone] = useState(application.phone ?? '')
  const [cooperativeName, setCooperativeName] = useState(
    application.cooperativeName,
  )
  const [provinceCode, setProvinceCode] = useState(application.provinceCode)
  const [address, setAddress] = useState(application.address)
  const [coords, setCoords] = useState<Coordinates>(DEFAULT_COORDS)
  const [businessLicenseUrl, setBusinessLicenseUrl] = useState(
    application.businessLicenseUrl ?? '',
  )
  const [errors, setErrors] = useState<HtxResubmitFormErrors>({})

  const clearFieldError = (field: keyof HtxResubmitFormErrors) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))
  }

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors = validateHtxResubmitForm({
      fullName,
      phone,
      cooperativeName,
      provinceCode,
      address,
      businessLicenseUrl,
    })

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    void onSubmit({
      fullName: fullName.trim(),
      phone: phone.trim(),
      cooperativeName: cooperativeName.trim(),
      provinceCode: provinceCode.trim(),
      address: address.trim(),
      destLat: coords.destLat,
      destLng: coords.destLng,
      businessLicenseUrl: businessLicenseUrl.trim(),
    })
  }

  const handleBackHome = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <form
      noValidate
      onSubmit={handleFormSubmit}
      className="flex flex-col gap-4"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="resubmit-fullName">Họ tên người đại diện</Label>
          <Input
            id="resubmit-fullName"
            maxLength={120}
            aria-invalid={Boolean(errors.fullName)}
            value={fullName}
            onChange={(event) => {
              setFullName(event.target.value)
              clearFieldError('fullName')
            }}
            disabled={isSubmitting}
          />
          {errors.fullName && (
            <p className="text-xs text-destructive">{errors.fullName}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="resubmit-phone">Số điện thoại</Label>
          <Input
            id="resubmit-phone"
            type="tel"
            maxLength={16}
            aria-invalid={Boolean(errors.phone)}
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value)
              clearFieldError('phone')
            }}
            disabled={isSubmitting}
          />
          {errors.phone && (
            <p className="text-xs text-destructive">{errors.phone}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="resubmit-coopName">Tên hợp tác xã</Label>
          <Input
            id="resubmit-coopName"
            maxLength={200}
            aria-invalid={Boolean(errors.cooperativeName)}
            value={cooperativeName}
            onChange={(event) => {
              setCooperativeName(event.target.value)
              clearFieldError('cooperativeName')
            }}
            disabled={isSubmitting}
          />
          {errors.cooperativeName && (
            <p className="text-xs text-destructive">{errors.cooperativeName}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="resubmit-province">Tỉnh / Thành phố</Label>
          <ProvinceSelect
            id="resubmit-province"
            value={provinceCode}
            onChange={(next) => {
              setProvinceCode(next)
              clearFieldError('provinceCode')
            }}
            disabled={isSubmitting}
          />
          {errors.provinceCode && (
            <p className="text-xs text-destructive">{errors.provinceCode}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="resubmit-address">Địa chỉ</Label>
          <Input
            id="resubmit-address"
            maxLength={300}
            aria-invalid={Boolean(errors.address)}
            value={address}
            onChange={(event) => {
              setAddress(event.target.value)
              clearFieldError('address')
            }}
            disabled={isSubmitting}
          />
          {errors.address && (
            <p className="text-xs text-destructive">{errors.address}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Vị trí trên bản đồ</Label>
        <AddressLocationPicker value={coords} onChange={setCoords} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="resubmit-license">Ảnh giấy phép kinh doanh</Label>
        <CloudImageUpload
          id="resubmit-license"
          folder="licenses"
          value={businessLicenseUrl}
          onChange={(next) => {
            setBusinessLicenseUrl(next)
            clearFieldError('businessLicenseUrl')
          }}
          disabled={isSubmitting}
          previewAlt="Ảnh giấy phép kinh doanh"
        />
        {errors.businessLicenseUrl && (
          <p className="text-xs text-destructive">{errors.businessLicenseUrl}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={handleBackHome}
        >
          Quay về trang chủ
        </Button>

        <Button type="submit" disabled={isSubmitting} className="gap-1.5">
          {isSubmitting && <Spinner className="size-4" />}
          <span>{isSubmitting ? 'Đang gửi...' : 'Gửi lại hồ sơ'}</span>
        </Button>
      </div>
    </form>
  )
}
