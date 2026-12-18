import { ArrowLeftIcon } from 'lucide-react'
import { Link, useLocation } from 'react-router'

import authBg from '@/assets/images/background_login_updated.webp'

// Hiển thị nội dung giới thiệu dành cho người mua đăng ký tài khoản
function BuyerContext() {
  return (
    <div className="flex max-w-m flex-col gap-2 pt-2">
      <h1 className="text-2xl leading-snug font-bold text-foreground">
        Đăng ký tài khoản mua hàng cho cơ sở kinh doanh, đơn vị mua hàng của bạn
      </h1>
      <p className="text-gray-500">
        Đăng ký tài khoản để trải nghiệm mua hàng ngay hôm nay
      </p>
    </div>
  )
}

// Hiển thị nội dung giới thiệu dành cho hợp tác xã đăng ký bán hàng
function SellerContext() {
  return (
    <div className="flex max-w-m flex-col gap-2 pt-2">
      <h1 className="text-2xl leading-snug font-bold text-foreground">
        Đăng ký tài khoản bán hàng cho hợp tác xã, chủ thể sản xuất OCOP của bạn
      </h1>
      <p className="text-gray-500">
        Đăng ký tài khoản để đưa sản phẩm OCOP tiếp cận đối tác và khách hàng ngay hôm nay
      </p>
    </div>
  )
}

// Hiển thị lời chào mừng dành cho trang đăng nhập
function LoginContext() {
  return (
    <div className="flex max-w-m flex-col gap-2 pt-2">
      <h1 className="text-2xl leading-snug font-bold text-foreground">
        Chào mừng bạn quay lại sàn thương mại điện tử OCOP
      </h1>
      <p className="text-gray-500">
        Đăng nhập để quản lý đơn hàng, sản phẩm và kết nối giao thương mỗi ngày
      </p>
    </div>
  )
}

// Bảng banner bên trái hiển thị ngữ cảnh theo đường dẫn xác thực hiện tại
export function AuthBannerPanel() {
  const { pathname } = useLocation()

  // Chọn nội dung ngữ cảnh phù hợp dựa trên đường dẫn hiện tại
  const renderContext = () => {
    if (pathname.startsWith('/login')) return <LoginContext />
    if (pathname.startsWith('/register/buyer')) return <BuyerContext />
    return <SellerContext />
  }

  return (
    <aside
      className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-primary-light/40 bg-cover bg-bottom bg-no-repeat p-10 lg:col-span-5 lg:flex"
      style={{ backgroundImage: `url(${authBg})` }}
    >
      <div className="relative z-10 flex flex-col gap-4">
        <Link
          to="/"
          className="inline-flex w-fit items-center gap-1.5 text-lg font-medium text-primary transition-opacity hover:opacity-80"
        >
          <ArrowLeftIcon className="size-4" />
          <span>Quay về trang chủ</span>
        </Link>

        {renderContext()}
      </div>
    </aside>
  )
}
