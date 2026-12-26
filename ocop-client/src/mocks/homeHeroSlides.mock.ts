import tempImage from '@/assets/images/tempImage.png'
import type { HomeHeroSlide } from '@/features/home/types/home.types'

// Dữ liệu mẫu danh sách Hero Banner trang chủ (sẽ thay bằng API banner thật)
export const MOCK_HOME_HERO_SLIDES: HomeHeroSlide[] = [
  {
    id: 'ocop-north',
    title: 'Chè & Nông sản vùng cao chuẩn OCOP',
    subtitle: 'Kết nối trực tiếp Hợp tác xã, bảng giá sỉ bậc thang minh bạch.',
    image: tempImage,
    to: '/products?region=NORTH',
  },
  {
    id: 'ocop-central',
    title: 'Tinh hoa nắng gió miền Trung',
    subtitle: 'Chứng nhận OCOP 3–5 sao, truy xuất nguồn gốc từng lô hàng QR.',
    image: tempImage,
    to: '/products?region=CENTRAL',
  },
  {
    id: 'ocop-south',
    title: 'Nông sản miệt vườn đạt chuẩn xuất khẩu',
    subtitle: 'Giao hàng 3PL nội vùng và gom chuyến xe lạnh liên tỉnh.',
    image: tempImage,
    to: '/products?region=SOUTH',
  },
  {
    id: 'ocop-htx',
    title: 'Mở gian hàng bán sỉ trên sàn OCOP',
    subtitle: 'Quản lý lô hàng FEFO, vận đơn và đối soát doanh thu minh bạch.',
    image: tempImage,
    to: '/register/htx',
  },
]

