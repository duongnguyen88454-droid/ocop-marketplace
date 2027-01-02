import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import type { Coordinates } from '@/components/map'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

import { useRegisterBuyer } from '../../hooks/useRegisterBuyer'
import type { BuyerFormErrors, BuyerFormValues, RegisterBuyerPayload } from '../../types/auth.types'
import { validateBuyerForm } from '../../utils/validateBuyerForm'
import { BuyerAccountFields } from './BuyerAccountFields'
import { BuyerBusinessFields } from './BuyerBusinessFields'

//Gom dữ liệu lại để chuẩn bị gọi api
const buildRegisterBuyerPayload = (
  values: BuyerFormValues,
  coords: Coordinates,
  marketingEmailOptIn: boolean,
): RegisterBuyerPayload => ({
  fullName: values.fullName.trim(),
  email: values.email.trim(),
  password: values.password,
  phone: values.phone.trim(),
  taxCode: values.taxCode.trim(),
  businessName: values.businessName.trim(),
  address: values.address.trim(),
  destLat: coords.destLat,
  destLng: coords.destLng,
  marketingEmailOptIn,
})

// Hiển thị form đăng ký tài khoản dành cho người mua
export const BuyerRegisterForm = ({ className, ...props }: React.ComponentProps<'div'>) => {
  const [values, setValues] = useState<BuyerFormValues>({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    taxCode: '',
    businessName: '',
    address: '',
  })
  const [fieldErrors, setFieldErrors] = useState<BuyerFormErrors>({})
  const [coords, setCoords] = useState<Coordinates | null>(null)
  const [coordsError, setCoordsError] = useState<string | undefined>(undefined)
  const [marketingEmailOptIn, setMarketingEmailOptIn] = useState(true)
  const navigate = useNavigate()
  const { isPending, registerBuyer } = useRegisterBuyer()

  // Cập nhật giá trị ô nhập và xóa lỗi tương ứng khi người dùng chỉnh sửa
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    const fieldName = name as keyof BuyerFormValues
    setValues((prev) => ({ ...prev, [fieldName]: value }))
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => ({ ...prev, [fieldName]: undefined }))
    }
  }

  // Lưu tọa độ địa chỉ đã chọn trên bản đồ và xóa lỗi vị trí
  const handleCoordsChange = (nextCoords: Coordinates) => {
    setCoords(nextCoords)
    if (coordsError) setCoordsError(undefined)
  }

  // Kiểm tra dữ liệu, vị trí bản đồ và gửi yêu cầu đăng ký người mua
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationErrors = validateBuyerForm(values)
    const missingCoords = !coords

    if (Object.keys(validationErrors).length > 0 || missingCoords) {
      setFieldErrors(validationErrors)
      setCoordsError(missingCoords ? 'Vui lòng định vị địa chỉ trên bản đồ.' : undefined)
      return
    }

    const user = await registerBuyer(
      buildRegisterBuyerPayload(values, coords, marketingEmailOptIn),
    )
    if (user) {
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className={cn('flex flex-col gap-5', className)} {...props}>
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="gap-3 pb-2">
          <CardTitle className="text-lg font-bold text-foreground">
            Bước 1. Thông tin hộ kinh doanh
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <BuyerBusinessFields
              values={values}
              errors={fieldErrors}
              coords={coords}
              coordsError={coordsError}
              disabled={isPending}
              onChange={handleChange}
              onCoordsChange={handleCoordsChange}
            />

            <h3 className="pt-2 text-lg font-bold text-foreground">
              Bước 2. Thông tin tài khoản
            </h3>

            <BuyerAccountFields
              values={values}
              errors={fieldErrors}
              disabled={isPending}
              onChange={handleChange}
            />

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-muted/40 px-3.5 py-2.5 text-sm text-foreground">
              <input
                type="checkbox"
                checked={marketingEmailOptIn}
                disabled={isPending}
                onChange={(e) => setMarketingEmailOptIn(e.target.checked)}
                className="mt-0.5 size-4 accent-primary"
              />
              <span className="leading-snug">
                Nhận email giới thiệu đặc sản OCOP theo mùa vụ và các bộ sưu tập
                mới trên sàn
              </span>
            </label>

            <div className="flex flex-col items-center gap-3.5 pt-1">
              <Button
                type="submit"
                disabled={isPending}
                className="h-12 w-full rounded-full bg-primary text-base font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                {isPending && <Spinner data-icon="inline-start" />}
                {isPending ? 'Đang gửi thông tin...' : 'Tiếp tục'}
              </Button>
              <p className="text-sm text-foreground">
                Bạn đã có tài khoản?{' '}
                <Link to="/login" className="font-semibold text-primary hover:underline">
                  Đăng nhập
                </Link>
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
