import type { CoopApplicationDetail } from '../types/producer.types'

function createMockLicenseSvg(coopName: string, licenseNo: string, province: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
    <rect width="640" height="420" fill="#fcfaf2"/>
    <rect x="16" y="16" width="608" height="388" rx="6" fill="none" stroke="#b91c1c" stroke-width="3"/>
    <rect x="24" y="24" width="592" height="372" rx="4" fill="none" stroke="#d97706" stroke-width="1" stroke-dasharray="4 3"/>
    <text x="320" y="64" text-anchor="middle" font-family="serif" font-size="13" font-weight="bold" fill="#7f1d1d">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</text>
    <text x="320" y="84" text-anchor="middle" font-family="serif" font-size="12" fill="#44403c">Độc lập - Tự do - Hạnh phúc</text>
    <line x1="230" y1="94" x2="410" y2="94" stroke="#78716c" stroke-width="1"/>
    <text x="320" y="132" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="bold" fill="#991b1b">GIẤY CHỨNG NHẬN ĐĂNG KÝ HỢP TÁC XÃ</text>
    <text x="320" y="158" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#57534e">Mã số HTX: ${licenseNo}</text>
    <text x="64" y="205" font-family="sans-serif" font-size="13" fill="#57534e">Tên Hợp tác xã:</text>
    <text x="190" y="205" font-family="sans-serif" font-size="14" font-weight="bold" fill="#1c1917">${coopName}</text>
    <text x="64" y="240" font-family="sans-serif" font-size="13" fill="#57534e">Tỉnh / Thành phố:</text>
    <text x="190" y="240" font-family="sans-serif" font-size="13" font-weight="600" fill="#1c1917">${province}</text>
    <text x="64" y="275" font-family="sans-serif" font-size="13" fill="#57534e">Lĩnh vực hoạt động:</text>
    <text x="190" y="275" font-family="sans-serif" font-size="13" fill="#1c1917">Sản xuất, chế biến và phân phối nông sản đặc sản OCOP</text>
    <circle cx="490" cy="330" r="38" fill="none" stroke="#dc2626" stroke-width="2.5" opacity="0.75"/>
    <text x="490" y="326" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="bold" fill="#dc2626">SỞ KH &amp; ĐT</text>
    <text x="490" y="340" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="bold" fill="#dc2626">ĐÃ CẤP PHÉP</text>
  </svg>`

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export const MOCK_COOPERATIVES: CoopApplicationDetail[] = [
  {
    coopId: 'c1000001-0000-4000-8000-000000000001',
    userId: 'u1000001-0000-4000-8000-000000000001',
    cooperativeName: 'HTX Mật Ong Rừng Mộc Châu',
    approvalStatus: 'PENDING',
    createdAt: '2026-12-16T08:15:00Z',
    provinceCode: 'SON_LA',
    fullName: 'Phạm Quốc Bảo',
    email: 'htx.matongmocchau@ocop.vn',
    phone: '0978112233',
    address: 'Tiểu khu 14, Thị trấn Mộc Châu, Huyện Mộc Châu, Sơn La',
    businessLicenseUrl: createMockLicenseSvg('HTX Mật Ong Rừng Mộc Châu', '5500612345', 'Sơn La'),
    rejectReason: null,
  },
  {
    coopId: 'c1000001-0000-4000-8000-000000000002',
    userId: 'u1000001-0000-4000-8000-000000000002',
    cooperativeName: 'HTX Chè Đặc Sản Tân Cương',
    approvalStatus: 'APPROVED',
    createdAt: '2026-12-15T10:30:00Z',
    provinceCode: 'THAI_NGUYEN',
    fullName: 'Trần Văn Hùng',
    email: 'htx.tratancuong@ocop.vn',
    phone: '0912345678',
    address: 'Xóm Hồng Thái 2, Xã Tân Cương, TP. Thái Nguyên, Thái Nguyên',
    businessLicenseUrl: createMockLicenseSvg('HTX Chè Đặc Sản Tân Cương', '4600588210', 'Thái Nguyên'),
    rejectReason: null,
  },
  {
    coopId: 'c1000001-0000-4000-8000-000000000003',
    userId: 'u1000001-0000-4000-8000-000000000003',
    cooperativeName: 'HTX Cà Phê Arabica Cầu Đất',
    approvalStatus: 'PENDING',
    createdAt: '2026-12-15T07:45:00Z',
    provinceCode: 'LAM_DONG',
    fullName: 'Lê Minh Tuấn',
    email: 'htx.caphecaudat@ocop.vn',
    phone: '0905123789',
    address: 'Thôn Trường Thọ, Xã Trạm Hành, TP. Đà Lạt, Lâm Đồng',
    businessLicenseUrl: createMockLicenseSvg('HTX Cà Phê Arabica Cầu Đất', '5800923411', 'Lâm Đồng'),
    rejectReason: null,
  },
  {
    coopId: 'c1000001-0000-4000-8000-000000000004',
    userId: 'u1000001-0000-4000-8000-000000000004',
    cooperativeName: 'HTX Gạo ST25 Sóc Trăng',
    approvalStatus: 'APPROVED',
    createdAt: '2026-12-14T14:20:00Z',
    provinceCode: 'SOC_TRANG',
    fullName: 'Võ Thanh Tùng',
    email: 'htx.gaost25@ocop.vn',
    phone: '0945998877',
    address: 'Ấp Hòa Lời, Xã Ngọc Đông, Huyện Mỹ Xuyên, Sóc Trăng',
    businessLicenseUrl: createMockLicenseSvg('HTX Gạo ST25 Sóc Trăng', '2200711902', 'Sóc Trăng'),
    rejectReason: null,
  },
  {
    coopId: 'c1000001-0000-4000-8000-000000000005',
    userId: 'u1000001-0000-4000-8000-000000000005',
    cooperativeName: 'HTX Nước Mắm Truyền Thống Phú Quốc',
    approvalStatus: 'REJECTED',
    createdAt: '2026-12-14T09:10:00Z',
    provinceCode: 'KIEN_GIANG',
    fullName: 'Đặng Minh Khôi',
    email: 'htx.nuocmamphuquoc@ocop.vn',
    phone: '0966778899',
    address: 'Khu phố 1, Phường Dương Đông, TP. Phú Quốc, Kiên Giang',
    businessLicenseUrl: createMockLicenseSvg('HTX Nước Mắm Phú Quốc', '1700441290', 'Kiên Giang'),
    rejectReason: 'Ảnh giấy phép kinh doanh bị mờ số đăng ký và thiếu dấu giáp lai trang 2.',
  },
  {
    coopId: 'c1000001-0000-4000-8000-000000000006',
    userId: 'u1000001-0000-4000-8000-000000000006',
    cooperativeName: 'HTX Bưởi Da Xanh Bến Tre',
    approvalStatus: 'PENDING',
    createdAt: '2026-12-13T16:00:00Z',
    provinceCode: 'BEN_TRE',
    fullName: 'Nguyễn Thị Hạnh',
    email: 'htx.buoidaxanh@ocop.vn',
    phone: '0939445511',
    address: 'Ấp Phước Hậu, Xã Quới Sơn, Huyện Châu Thành, Bến Tre',
    businessLicenseUrl: createMockLicenseSvg('HTX Bưởi Da Xanh Bến Tre', '1300881234', 'Bến Tre'),
    rejectReason: null,
  },
  {
    coopId: 'c1000001-0000-4000-8000-000000000007',
    userId: 'u1000001-0000-4000-8000-000000000007',
    cooperativeName: 'HTX Hạt Điều Bình Phước',
    approvalStatus: 'APPROVED',
    createdAt: '2026-12-12T11:25:00Z',
    provinceCode: 'BINH_PHUOC',
    fullName: 'Hoàng Văn Nam',
    email: 'htx.hatdieubinhphuoc@ocop.vn',
    phone: '0988334422',
    address: 'Thôn 4, Xã Đức Liễu, Huyện Bù Đăng, Bình Phước',
    businessLicenseUrl: createMockLicenseSvg('HTX Hạt Điều Bình Phước', '3800512988', 'Bình Phước'),
    rejectReason: null,
  },
  {
    coopId: 'c1000001-0000-4000-8000-000000000008',
    userId: 'u1000001-0000-4000-8000-000000000008',
    cooperativeName: 'HTX Quế Hữu Cơ Văn Yên',
    approvalStatus: 'PENDING',
    createdAt: '2026-12-11T13:50:00Z',
    provinceCode: 'YEN_BAI',
    fullName: 'Bùi Thị Thảo',
    email: 'htx.quevanyen@ocop.vn',
    phone: '0914667788',
    address: 'Thôn 2, Xã Đại Sơn, Huyện Văn Yên, Yên Bái',
    businessLicenseUrl: createMockLicenseSvg('HTX Quế Hữu Cơ Văn Yên', '5200319876', 'Yên Bái'),
    rejectReason: null,
  },
  {
    coopId: 'c1000001-0000-4000-8000-000000000009',
    userId: 'u1000001-0000-4000-8000-000000000009',
    cooperativeName: 'HTX Miến Dong Bình Liêu',
    approvalStatus: 'APPROVED',
    createdAt: '2026-12-10T09:05:00Z',
    provinceCode: 'QUANG_NINH',
    fullName: 'Nông Văn Thắng',
    email: 'htx.miendongbinhlieu@ocop.vn',
    phone: '0977223344',
    address: 'Xã Húc Động, Huyện Bình Liêu, Quảng Ninh',
    businessLicenseUrl: createMockLicenseSvg('HTX Miến Dong Bình Liêu', '5700654321', 'Quảng Ninh'),
    rejectReason: null,
  },
  {
    coopId: 'c1000001-0000-4000-8000-000000000010',
    userId: 'u1000001-0000-4000-8000-000000000010',
    cooperativeName: 'HTX Tỏi Lý Sơn Đặc Sản',
    approvalStatus: 'REJECTED',
    createdAt: '2026-12-09T15:40:00Z',
    provinceCode: 'QUANG_NGAI',
    fullName: 'Trương Quang Vinh',
    email: 'htx.toilyson@ocop.vn',
    phone: '0909887766',
    address: 'Thôn Đông An Vĩnh, Huyện Lý Sơn, Quảng Ngãi',
    businessLicenseUrl: null,
    rejectReason: 'Chưa đính kèm ảnh giấy phép kinh doanh hợp lệ.',
  },
  {
    coopId: 'c1000001-0000-4000-8000-000000000011',
    userId: 'u1000001-0000-4000-8000-000000000011',
    cooperativeName: 'HTX Yến Sào Khánh Hòa',
    approvalStatus: 'PENDING',
    createdAt: '2026-12-08T10:10:00Z',
    provinceCode: 'KHANH_HOA',
    fullName: 'Phan Thị Mai',
    email: 'htx.yensaokhanhhoa@ocop.vn',
    phone: '0918556677',
    address: 'Phường Vĩnh Nguyên, TP. Nha Trang, Khánh Hòa',
    businessLicenseUrl: createMockLicenseSvg('HTX Yến Sào Khánh Hòa', '4200991122', 'Khánh Hòa'),
    rejectReason: null,
  },
  {
    coopId: 'c1000001-0000-4000-8000-000000000012',
    userId: 'u1000001-0000-4000-8000-000000000012',
    cooperativeName: 'HTX Vải Thiều Lục Ngạn',
    approvalStatus: 'APPROVED',
    createdAt: '2026-12-07T08:00:00Z',
    provinceCode: 'BAC_GIANG',
    fullName: 'Dương Văn Long',
    email: 'htx.vaithieulucngan@ocop.vn',
    phone: '0963112299',
    address: 'Xã Hồng Giang, Huyện Lục Ngạn, Bắc Giang',
    businessLicenseUrl: createMockLicenseSvg('HTX Vải Thiều Lục Ngạn', '2400778899', 'Bắc Giang'),
    rejectReason: null,
  },
]

