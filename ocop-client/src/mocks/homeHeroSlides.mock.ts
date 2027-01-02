import heroNorthImage from '@/assets/images/background_website.jpeg'
import heroCentralImage from '@/assets/images/hero-central.jpg'
import heroHtxImage from '@/assets/images/hero-htx.jpg'
import heroSouthImage from '@/assets/images/hero-south.jpg'
import type { HomeHeroSlide } from '@/features/home/types/home.types'

// Dữ liệu mẫu danh sách Hero Banner trang chủ theo 3 miền Bắc – Trung – Nam & kênh HTX
export const MOCK_HOME_HERO_SLIDES: HomeHeroSlide[] = [
  {
    id: 'ocop-north',
    title: 'Chè & Nông sản vùng cao chuẩn OCOP',
    subtitle: 'Kết nối trực tiếp Hợp tác xã, bảng giá sỉ bậc thang minh bạch.',
    image: heroNorthImage,
    to: '/products?region=NORTH',
  },
  {
    id: 'ocop-central',
    title: 'Tinh hoa nắng gió miền Trung',
    subtitle: 'Chứng nhận OCOP 3–5 sao, truy xuất nguồn gốc từng lô hàng QR.',
    image: heroCentralImage,
    to: '/products?region=CENTRAL',
  },
  {
    id: 'ocop-south',
    title: 'Nông sản miệt vườn đạt chuẩn xuất khẩu',
    subtitle: 'Giao hàng 3PL nội vùng và gom chuyến xe lạnh liên tỉnh.',
    image: heroSouthImage,
    to: '/products?region=SOUTH',
  },
  {
    id: 'ocop-htx',
    title: 'Mở gian hàng bán sỉ trên sàn OCOP',
    subtitle: 'Quản lý lô hàng FEFO, vận đơn và đối soát doanh thu minh bạch.',
    image: heroHtxImage,
    to: '/register/htx',
  },
]

