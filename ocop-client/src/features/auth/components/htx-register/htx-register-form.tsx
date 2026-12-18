import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import type { Coordinates } from '@/components/map'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

import { useRegisterHtx } from '../../hooks/useRegisterHtx'
import type { HtxFormErrors, HtxFormValues, RegisterHtxPayload } from '../../types/auth.types'
import { validateHtxForm } from '../../utils/validateHtxForm'
import { HtxAccountFields } from './htx-account-fields'
import { HtxCooperativeFields } from './htx-cooperative-fields'

const buildRegisterHtxPayload = (values: HtxFormValues, coords: Coordinates): RegisterHtxPayload => ({
  fullName: values.fullName.trim(),
  email: values.email.trim(),
  password: values.password,
  phone: values.phone.trim(),
  cooperativeName: values.cooperativeName.trim(),
  provinceCode: values.provinceCode.trim(),
  businessLicenseUrl: values.businessLicenseUrl.trim(),
  address: values.address.trim(),
  destLat: coords.destLat,
  destLng: coords.destLng,
})

export const HtxRegisterForm = ({ className, ...props }: React.ComponentProps<'div'>) => {
  const [values, setValues] = useState<HtxFormValues>({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    cooperativeName: '',
    provinceCode: '',
    businessLicenseUrl: '',
    address: '',
  })
  const [fieldErrors, setFieldErrors] = useState<HtxFormErrors>({})
  const [coords, setCoords] = useState<Coordinates | null>(null)
  const [coordsError, setCoordsError] = useState<string | undefined>(undefined)
  const navigate = useNavigate()
  const { isPending, registerHtx } = useRegisterHtx()

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    const fieldName = name as keyof HtxFormValues
    setValues((prev) => ({ ...prev, [fieldName]: value }))
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => ({ ...prev, [fieldName]: undefined }))
    }
  }

  const handleCoordsChange = (nextCoords: Coordinates) => {
    setCoords(nextCoords)
    if (coordsError) setCoordsError(undefined)
  }

  const handleLicenseChange = (base64: string) => {
    setValues((prev) => ({ ...prev, businessLicenseUrl: base64 }))
    if (fieldErrors.businessLicenseUrl) {
      setFieldErrors((prev) => ({ ...prev, businessLicenseUrl: undefined }))
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationErrors = validateHtxForm(values)
    const missingCoords = !coords

    if (Object.keys(validationErrors).length > 0 || missingCoords) {
      setFieldErrors(validationErrors)
      setCoordsError(missingCoords ? 'Vui lòng định vị địa chỉ trên bản đồ.' : undefined)
      return
    }

    const user = await registerHtx(buildRegisterHtxPayload(values, coords))
    if (user) {
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className={cn('flex flex-col gap-5', className)} {...props}>
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="gap-3 pb-2">
          <CardTitle className="text-lg font-bold text-foreground">
            Bước 1. Thông tin hợp tác xã
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <HtxCooperativeFields
              values={values}
              errors={fieldErrors}
              coords={coords}
              coordsError={coordsError}
              disabled={isPending}
              onChange={handleChange}
              onCoordsChange={handleCoordsChange}
              onLicenseChange={handleLicenseChange}
            />

            <h3 className="pt-2 text-lg font-bold text-foreground">
              Bước 2. Thông tin tài khoản
            </h3>

            <HtxAccountFields
              values={values}
              errors={fieldErrors}
              disabled={isPending}
              onChange={handleChange}
            />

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

