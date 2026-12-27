import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'

import { AddressLocationPicker } from '@/components/map/AddressLocationPicker'
import type { Coordinates } from '@/types/geo.types'
import { Base64ImageUpload } from '@/components/upload/Base64ImageUpload'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ProvinceSelect } from '@/components/ui/province-select'
import { Spinner } from '@/components/ui/spinner'
import { useLogout } from '@/features/auth'

import type {
  CoopApplicationDetail,
  ResubmitCooperativePayload,
} from '../../../types/producer.types'

interface HtxResubmitFormProps {
  application: CoopApplicationDetail
  isSubmitting: boolean
  onSubmit: (payload: ResubmitCooperativePayload) => Promise<void>
}

const DEFAULT_COORDS: Coordinates = { destLat: 21.0285, destLng: 105.8542 }

// Form đơn giản cho phép HTX bị từ chối chỉnh sửa thông tin và nộp lại hồ sơ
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
  const [formError, setFormError] = useState('')

  // Kiểm tra dữ liệu tối thiểu và gửi yêu cầu nộp lại hồ sơ
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (
      !fullName.trim() ||
      !phone.trim() ||
      !cooperativeName.trim() ||
      !provinceCode.trim() ||
      !address.trim() ||
      !businessLicenseUrl
    ) {
      setFormError('Vui lòng điền đầy đủ thông tin và tải ảnh giấy phép kinh doanh.')
      return
    }

    setFormError('')
    void onSubmit({
      fullName: fullName.trim(),
      phone: phone.trim(),
      cooperativeName: cooperativeName.trim(),
      provinceCode: provinceCode.trim(),
      address: address.trim(),
      destLat: coords.destLat,
      destLng: coords.destLng,
      businessLicenseUrl,
    })
  }

  // Điều hướng về trang chủ trước để unmount RoleRoute, sau đó xóa toàn bộ phiên đăng nhập
  const handleBackHome = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="resubmit-fullName">Họ tên người đại diện</Label>
          <Input
            id="resubmit-fullName"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="resubmit-phone">Số điện thoại</Label>
          <Input
            id="resubmit-phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="resubmit-coopName">Tên hợp tác xã</Label>
          <Input
            id="resubmit-coopName"
            value={cooperativeName}
            onChange={(event) => setCooperativeName(event.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="resubmit-province">Tỉnh / Thành phố</Label>
          <ProvinceSelect
            id="resubmit-province"
            value={provinceCode}
            onChange={setProvinceCode}
            disabled={isSubmitting}
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="resubmit-address">Địa chỉ</Label>
          <Input
            id="resubmit-address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Vị trí trên bản đồ</Label>
        <AddressLocationPicker value={coords} onChange={setCoords} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="resubmit-license">Ảnh giấy phép kinh doanh</Label>
        <Base64ImageUpload
          id="resubmit-license"
          folder="licenses"
          value={businessLicenseUrl}
          onChange={setBusinessLicenseUrl}
          disabled={isSubmitting}
          previewAlt="Ảnh giấy phép kinh doanh"
        />
      </div>

      {formError && <p className="text-sm text-destructive">{formError}</p>}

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
