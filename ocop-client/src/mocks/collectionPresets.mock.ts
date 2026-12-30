import type {
  CollectionSeasonTag,
  PublicCollectionProductItem,
} from '@/features/collections/types/collection.types'

export interface CollectionHolidayPreset {
  seasonTag: CollectionSeasonTag
  label: string
  tagline: string
  title: string
  slug: string
  description: string
  bannerUrl: string
  maxProductsPerCoop: number
  minOcopStar: 3 | 4 | 5 | null
  minAvailableStock: number | null
}

// 4 mẫu gợi ý Bộ sưu tập theo dịp lễ (dùng điền nhanh & xem trước giao diện Split View)
export const MOCK_COLLECTION_PRESETS: CollectionHolidayPreset[] = [
  {
    seasonTag: 'TET',
    label: 'Tết Nguyên Đán',
    tagline: 'Quà biếu B2B & giỏ quà OCOP 4–5 sao',
    title: 'Tinh hoa Quà Tết OCOP 3 Miền 2027',
    slug: 'tinh-hoa-qua-tet-ocop-3-mien-2027',
    description:
      'Tuyển chọn đặc sản biếu tặng Tết chuẩn OCOP 4–5 sao từ các Hợp tác xã tiêu biểu Bắc – Trung – Nam với chính sách giá sỉ ưu đãi cho doanh nghiệp.',
    bannerUrl:
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1400&q=80',
    maxProductsPerCoop: 3,
    minOcopStar: 4,
    minAvailableStock: 100,
  },
  {
    seasonTag: 'TRUNG_THU',
    label: 'Trung Thu',
    tagline: 'Trà cổ thụ, mứt truyền thống & bánh đặc sản',
    title: 'Hương vị Trung Thu Truyền Thống OCOP',
    slug: 'huong-vi-trung-thu-truyen-thong-ocop',
    description:
      'Bộ sưu tập trà Shan Tuyết, trà sen, mứt trái cây và đặc sản thưởng trăng mang đậm bản sắc vùng miền dành cho quà tặng đối tác dịp Trung Thu.',
    bannerUrl:
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=1400&q=80',
    maxProductsPerCoop: 3,
    minOcopStar: 3,
    minAvailableStock: 50,
  },
  {
    seasonTag: 'HE',
    label: 'Đặc sản Mùa Hè',
    tagline: 'Trái cây đặc sản, mật hoa & đồ uống giải nhiệt',
    title: 'Giải nhiệt Mùa Hè — Đặc sản Trái cây 3 Miền',
    slug: 'giai-nhiet-mua-he-dac-san-trai-cay-3-mien',
    description:
      'Trái cây tươi VietGAP, mứt sơ ri, mật hoa dừa và các dòng thức uống nông sản sạch giải nhiệt mùa hè, giao nhanh xe lạnh liên tỉnh.',
    bannerUrl:
      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1400&q=80',
    maxProductsPerCoop: 4,
    minOcopStar: 3,
    minAvailableStock: 80,
  },
  {
    seasonTag: 'MUA_VU',
    label: 'Mùa vụ OCOP',
    tagline: 'Nông sản mới thu hoạch tận gốc HTX',
    title: 'Mùa Vụ Nông Sản Sạch OCOP Thu Hoạch Mới',
    slug: 'mua-vu-nong-san-sach-ocop-thu-hoach-moi',
    description:
      'Cập nhật những lô gạo, cà phê, hồ tiêu và nông sản vừa thu hoạch từ các Hợp tác xã đạt chuẩn OCOP kèm mã QR truy xuất nguồn gốc rõ ràng.',
    bannerUrl:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1400&q=80',
    maxProductsPerCoop: 3,
    minOcopStar: null,
    minAvailableStock: 50,
  },
]

// 3 sản phẩm mẫu minh họa trong khung Live Preview Landing Page /collections/:slug
export const MOCK_COLLECTION_PREVIEW_PRODUCTS: PublicCollectionProductItem[] = [
  {
    productId: 'preview-p-1',
    id: 'preview-p-1',
    name: 'Trà Shan Tuyết Cổ Thụ Suối Giàng (Hộp 250g)',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80',
    coopId: 'coop-1',
    cooperativeName: 'HTX Trà Cổ Thụ Suối Giàng',
    provinceCode: '15',
    ocopStar: 5,
    ratingAvg: 4.9,
    soldCount: 940,
    isPerishable: false,
    minUnitPrice: 280000,
    moq: 10,
    availableStock: 260,
    weightKg: 0.25,
    sortOrder: 0,
    stockStatus: 'AVAILABLE',
  },
  {
    productId: 'preview-p-2',
    id: 'preview-p-2',
    name: 'Gạo Nàng Hoa 9 Gò Công Thơm Dẻo (Túi 5kg)',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    coopId: 'coop-2',
    cooperativeName: 'HTX Nông nghiệp Xanh Gò Công',
    provinceCode: '82',
    ocopStar: 4,
    ratingAvg: 4.9,
    soldCount: 1280,
    isPerishable: false,
    minUnitPrice: 145000,
    moq: 10,
    availableStock: 420,
    weightKg: 5,
    sortOrder: 1,
    stockStatus: 'AVAILABLE',
  },
  {
    productId: 'preview-p-3',
    id: 'preview-p-3',
    name: 'Cà Phê Arabica Cầu Đất Rang Mộc (Gói 500g)',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=600&q=80',
    coopId: 'coop-3',
    cooperativeName: 'HTX Nông sản Cao Nguyên Cầu Đất',
    provinceCode: '68',
    ocopStar: 4,
    ratingAvg: 4.8,
    soldCount: 780,
    isPerishable: false,
    minUnitPrice: 195000,
    moq: 10,
    availableStock: 310,
    weightKg: 0.5,
    sortOrder: 2,
    stockStatus: 'AVAILABLE',
  },
]

