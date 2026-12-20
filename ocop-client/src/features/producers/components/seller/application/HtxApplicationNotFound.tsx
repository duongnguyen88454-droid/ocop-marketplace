import { useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { useLogout } from '@/features/auth'

// Hiển thị khi không tìm thấy dữ liệu hồ sơ HTX
export function HtxApplicationNotFound() {
  const navigate = useNavigate()
  const { logout } = useLogout()

  // Điều hướng về trang chủ trước để unmount RoleRoute, sau đó xóa toàn bộ phiên đăng nhập
  const handleBackHome = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="flex h-[480px] flex-col items-center justify-center gap-4 bg-muted/20 p-4 py-8">
      <p className="text-sm text-muted-foreground">
        Không tìm thấy thông tin hồ sơ hợp tác xã.
      </p>
      <Button type="button" variant="outline" onClick={handleBackHome}>
        Quay về trang chủ
      </Button>
    </div>
  )
}