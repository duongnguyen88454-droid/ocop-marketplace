import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

import { useLogin } from '../../hooks/useLogin'
import type { LoginFormErrors, LoginFormValues, LoginPayload } from '../../types/auth.types'
import { validateLoginForm } from '../../utils/validateLoginForm'
import { LoginFields } from './LoginFields'

// Chuẩn hóa dữ liệu đăng nhập trước khi gửi lên API
const buildLoginPayload = (values: LoginFormValues): LoginPayload => ({
  email: values.email.trim(),
  password: values.password,
})

// Hiển thị form đăng nhập và điều hướng người dùng theo vai trò
export const LoginForm = ({ className, ...props }: React.ComponentProps<'div'>) => {
  const [values, setValues] = useState<LoginFormValues>({
    email: '',
    password: '',
  })
  const [fieldErrors, setFieldErrors] = useState<LoginFormErrors>({})
  const navigate = useNavigate()
  const { isPending, login } = useLogin()

  // Cập nhật giá trị ô nhập và xóa thông báo lỗi tương ứng
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    const fieldName = name as keyof LoginFormValues
    setValues((prev) => ({ ...prev, [fieldName]: value }))
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => ({ ...prev, [fieldName]: undefined }))
    }
  }

  // Kiểm tra dữ liệu, gọi API đăng nhập và chuyển trang khi thành công
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationErrors = validateLoginForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      return
    }

    const result = await login(buildLoginPayload(values))
    if (result) {
      const targetPath =
        result.user.role === 'ADMIN'
          ? '/admin'
          : result.user.role === 'HTX'
            ? '/seller'
            : '/'
      navigate(targetPath, { replace: true })
    }
  }

  return (
    <div className={cn('flex flex-col gap-6 bg-transparent', className)} {...props}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
        <LoginFields
          values={values}
          errors={fieldErrors}
          disabled={isPending}
          onChange={handleChange}
        />

        <div className="-mt-4 flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-primary hover:underline"
          >
            Quên mật khẩu?
          </Link>
        </div>

        <div className="flex flex-col items-center gap-4 pt-6">
          <Button
            type="submit"
            disabled={isPending}
            className="h-12 w-full rounded-full bg-primary text-base font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            {isPending && <Spinner data-icon="inline-start" />}
            {isPending ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </Button>

          <p className="text-center text-sm text-foreground">
            Bạn chưa có tài khoản?
            <br />
            <Link to="/register/buyer" className="font-semibold text-primary hover:underline">
              Đăng ký mua hàng
            </Link>
            {' / '}
            <Link to="/register/htx" className="font-semibold text-primary hover:underline">
              Đăng ký HTX
            </Link>
          </p>
        </div>
      </form>
    </div>
  )
}

