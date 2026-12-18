import { useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useLogout } from '@/features/auth'

interface HtxApplicationPendingProps {
  cooperativeName: string
}

// Hiển thị màn hình thông báo hồ sơ HTX đang chờ quản trị viên xét duyệt (PENDING)
export function HtxApplicationPending({
  cooperativeName,
}: HtxApplicationPendingProps) {
  const navigate = useNavigate()
  const { logout } = useLogout()

  // Điều hướng về trang chủ trước để unmount RoleRoute, sau đó xóa toàn bộ phiên đăng nhập
  const handleBackHome = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/20 p-4">
      <Card className="min-h-[240px] w-full max-w-md justify-between px-3 py-7 text-center">
        <CardHeader className="justify-items-center gap-3">
          <CardTitle className="text-xl">{cooperativeName}</CardTitle>
          <CardDescription className="leading-relaxed">
            Hồ sơ hợp tác xã của bạn đang chờ quản trị viên xét duyệt. Bạn sẽ
            truy cập được Kênh HTX ngay sau khi hồ sơ được phê duyệt.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleBackHome}
            className="h-10 w-full"
          >
            Quay về trang chủ
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

