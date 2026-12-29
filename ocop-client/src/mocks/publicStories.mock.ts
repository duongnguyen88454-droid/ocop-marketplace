import type { PublicProductCard } from '@/features/products/types/publicProduct.types'
import type {
  PublicStoryDetail,
  PublicStorySummary,
} from '@/features/stories/types/story.types'

const MOCK_STORY_PRODUCTS: PublicProductCard[] = [
  {
    id: 'cat-1',
    name: 'Gạo Nàng Hoa 9 Gò Công Thơm Dẻo (Túi 5kg)',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    coopId: '88c5a2e9-d8a3-4c8d-97f0-64db7a9e1183',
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
  },
  {
    id: 'cat-2',
    name: 'Mứt Sơ Ri Gò Công Sên Đường Phèn (Hũ 500g)',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
    coopId: '88c5a2e9-d8a3-4c8d-97f0-64db7a9e1183',
    cooperativeName: 'HTX Nông nghiệp Xanh Gò Công',
    provinceCode: '82',
    ocopStar: 4,
    ratingAvg: 4.8,
    soldCount: 860,
    isPerishable: false,
    minUnitPrice: 95000,
    moq: 12,
    availableStock: 310,
    weightKg: 0.5,
  },
  {
    id: 'cat-3',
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
  },
  {
    id: 'cat-4',
    name: 'Cà Phê Arabica Cầu Đất Rang Mộc (Gói 500g)',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=600&q=80',
    coopId: 'coop-4',
    cooperativeName: 'HTX Nông sản Cao Nguyên Cầu Đất',
    provinceCode: '68',
    ocopStar: 4,
    ratingAvg: 4.9,
    soldCount: 1520,
    isPerishable: false,
    minUnitPrice: 195000,
    moq: 10,
    availableStock: 380,
    weightKg: 0.5,
  },
  {
    id: 'cat-5',
    name: 'Mật Hoa Dừa Hữu Cơ Trà Vinh (Chai 375ml)',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80',
    coopId: 'coop-2',
    cooperativeName: 'HTX Mật Hoa Dừa Trà Vinh',
    provinceCode: '84',
    ocopStar: 4,
    ratingAvg: 4.8,
    soldCount: 720,
    isPerishable: false,
    minUnitPrice: 135000,
    moq: 12,
    availableStock: 400,
    weightKg: 0.5,
  },
]

// Dữ liệu mẫu chi tiết các Câu chuyện Đặc sản 3 Miền (khớp 100% schema PublicStoryDetail)
export const MOCK_PUBLIC_STORY_DETAILS: PublicStoryDetail[] = [
  {
    id: 'pub-story-1',
    title: 'Hành trình hạt Gạo Nàng Hoa 9 từ cánh đồng phù sa Gò Công',
    slug: 'hanh-trinh-hat-gao-nang-hoa-9-go-cong',
    coverImage:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1200&q=80',
    region: 'SOUTH',
    provinceCode: '82',
    isPinned: true,
    pinOrder: 1,
    coopId: '88c5a2e9-d8a3-4c8d-97f0-64db7a9e1183',
    cooperativeName: 'HTX Nông nghiệp Xanh Gò Công',
    seoTitle: 'Gạo Nàng Hoa 9 Gò Công OCOP 4 sao — Hành trình từ đồng phù sa',
    seoDescription:
      'Khám phá quy trình canh tác hữu cơ và hương thơm lá dứa tự nhiên của hạt Gạo Nàng Hoa 9 đặc sản vùng ven biển Gò Công, Tiền Giang.',
    publishedAt: '2026-12-20T08:00:00.000Z',
    content: `## Hương lúa phù sa vùng ven biển Gò Công

Mỗi mùa lúa trổ đòng, gió biển mang theo hơi mặn nhẹ hòa cùng phù sa sông Tiền tạo nên hương vị đặc trưng không lẫn vào đâu được của **Gạo Nàng Hoa 9 OCOP 4 sao**.

> "Làm nông sạch tuy vất vả hơn gấp đôi, nhưng khi thấy hạt gạo thơm dẻo trên mâm cơm mỗi gia đình, bà con xã viên ai cũng thấy tự hào." — *Ông Nguyễn Văn Hai, Giám đốc HTX Gò Công*

### Quy trình 3 sạch đạt chuẩn OCOP

- **Giống thuần chủng:** Tuyển chọn hạt giống xác nhận đầu vụ, tỷ lệ nảy mầm trên 95%.
- **Canh tác sinh học:** Bón phân hữu cơ vi sinh, tuyệt đối không tồn dư thuốc bảo vệ thực vật.
- **Sấy lạnh bảo toàn dưỡng chất:** Xay xát theo đơn đặt hàng B2B, giữ trọn lớp cám giàu vitamin B1.

### Cam kết chất lượng cho đối tác mua sỉ

Mỗi lô hàng xuất kho đều có mã QR truy xuất nguồn gốc rõ ràng về ngày thu hoạch, hạn sử dụng và chứng nhận OCOP còn hiệu lực.`,
    products: [MOCK_STORY_PRODUCTS[0], MOCK_STORY_PRODUCTS[1]],
  },
  {
    id: 'pub-story-2',
    title: 'Bí quyết sao trà Shan Tuyết cổ thụ trên đỉnh Suối Giàng',
    slug: 'bi-quyet-sao-tra-shan-tuyet-suoi-giang',
    coverImage:
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1200&q=80',
    region: 'NORTH',
    provinceCode: '15',
    isPinned: false,
    pinOrder: null,
    coopId: 'coop-1',
    cooperativeName: 'HTX Trà Cổ Thụ Suối Giàng',
    seoTitle: 'Trà Shan Tuyết cổ thụ Suối Giàng OCOP 5 sao — Tinh hoa mây núi',
    seoDescription:
      'Những cây chè cổ thụ hàng trăm năm tuổi ở độ cao 1.400m được nghệ nhân người Mông hái tay và sao bằng chảo gang giữ trọn lớp tuyết trắng.',
    publishedAt: '2026-12-22T09:30:00.000Z',
    content: `## Rừng chè cổ thụ giữa biển mây Tây Bắc

Ở độ cao gần 1.400 mét so với mực nước biển, những gốc chè Shan Tuyết hàng trăm năm tuổi hút trọn sương sớm và nắng gió vùng cao Yên Bái.

### Nghệ thuật sao chảo gang thủ công

1. **Hái búp 1 tôm 1 lá** vào sáng sớm khi sương vừa tan.
2. **Làm héo tự nhiên** trên nong tre thoáng gió suốt 6 giờ.
3. **Sao diệt men bằng lửa củi** — nghệ nhân cảm nhận độ nóng trực tiếp bằng đôi tay trần để giữ nguyên lớp lông tơ trắng muốt.

Nước trà pha ra có màu vàng mật ong trong vắt, vị chát dịu đầu lưỡi và hậu ngọt kéo dài bền bỉ.`,
    products: [MOCK_STORY_PRODUCTS[2], MOCK_STORY_PRODUCTS[3]],
  },
  {
    id: 'pub-story-3',
    title: 'Cà phê Arabica Cầu Đất rang mộc theo mẻ nhỏ thủ công',
    slug: 'ca-phe-arabica-cau-dat-rang-moc-thu-cong',
    coverImage:
      'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80',
    region: 'CENTRAL',
    provinceCode: '68',
    isPinned: false,
    pinOrder: null,
    coopId: 'coop-4',
    cooperativeName: 'HTX Nông sản Cao Nguyên Cầu Đất',
    seoTitle: 'Cà phê Arabica Cầu Đất Đà Lạt rang mộc chuẩn OCOP 4 sao',
    seoDescription:
      'Từng trái cà phê chín mọng thu hái chọn lọc tại độ cao 1.500m, sơ chế mật ong và rang mộc nguyên chất cho hương thơm thanh thoát.',
    publishedAt: '2026-12-24T07:15:00.000Z',
    content: `## Vùng đất đỏ bazan và khí hậu ôn đới hiếm có

Cầu Đất (Đà Lạt) được ví như "thủ phủ Arabica" của Việt Nam nhờ biên độ nhiệt ngày đêm lớn giúp hạt cà phê tích tụ đường tự nhiên dày dặn.

### Sơ chế Honey & rang mộc không tẩm ướp

- Chỉ thu hái trái đạt độ chín trên **95%**.
- Phơi giàn lưới trong nhà kính 14–18 ngày để lên hương trái cây chín.
- Rang mộc từng mẻ nhỏ 15kg, kiểm soát nhiệt độ theo biểu đồ chuẩn SCA.`,
    products: [MOCK_STORY_PRODUCTS[3], MOCK_STORY_PRODUCTS[2]],
  },
  {
    id: 'pub-story-4',
    title: 'Mứt sơ ri Gò Công — Vị chua ngọt tinh hoa vùng ven biển',
    slug: 'mut-so-ri-go-cong-chua-ngot-tinh-hoa-ven-bien',
    coverImage:
      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1200&q=80',
    region: 'SOUTH',
    provinceCode: '82',
    isPinned: true,
    pinOrder: 2,
    coopId: '88c5a2e9-d8a3-4c8d-97f0-64db7a9e1183',
    cooperativeName: 'HTX Nông nghiệp Xanh Gò Công',
    seoTitle: 'Mứt sơ ri Gò Công OCOP — Đặc sản chua ngọt giàu vitamin C',
    seoDescription:
      'Từ những vườn sơ ri chín mọng đất Gò Công, bà con HTX sên mứt thủ công với đường phèn giữ trọn vị chua thanh và màu đỏ tự nhiên.',
    publishedAt: '2026-12-25T10:00:00.000Z',
    content: `## Quả sơ ri đỏ rực trên vùng đất nắng gió

Sơ ri Gò Công nổi tiếng cả nước nhờ hàm lượng vitamin C tự nhiên dồi dào cùng hương thơm dịu nhẹ đặc trưng vùng đất cát pha.

### Bí quyết sên mứt bằng đường phèn

Thay vì dùng đường tinh luyện công nghiệp, HTX chọn đường phèn kết tinh tự nhiên giúp miếng mứt trong veo, dẻo mềm, không gắt cổ và giữ nguyên sắc đỏ hồng tự nhiên không phẩm màu.`,
    products: [MOCK_STORY_PRODUCTS[1], MOCK_STORY_PRODUCTS[0]],
  },
  {
    id: 'pub-story-5',
    title: 'Mật hoa dừa hữu cơ — Vị ngọt tự nhiên từ vườn dừa Trà Vinh',
    slug: 'mat-hoa-dua-huu-co-tra-vinh',
    coverImage:
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=1200&q=80',
    region: 'SOUTH',
    provinceCode: '84',
    isPinned: false,
    pinOrder: null,
    coopId: 'coop-2',
    cooperativeName: 'HTX Mật Hoa Dừa Trà Vinh',
    seoTitle: 'Mật hoa dừa hữu cơ Trà Vinh — Tinh túy nghề mát-xa hoa dừa Khmer',
    seoDescription:
      'Kỹ thuật mát-xa bắp hoa dừa truyền thống của đồng bào Khmer cho ra dòng mật ngọt thanh, chỉ số đường huyết thấp, giàu khoáng chất.',
    publishedAt: '2026-12-26T14:20:00.000Z',
    content: `## Nghề thu mật hoa dừa truyền thống của đồng bào Khmer

Mỗi ngày hai lượt sáng chiều, người thợ trèo lên ngọn dừa cao 10 mét, nhẹ nhàng mát-xa từng bắp hoa để hứng từng giọt mật tinh khiết.

### Giá trị dinh dưỡng nổi bật

- Chỉ số đường huyết thấp (**GI < 55**), phù hợp cho người ăn kiêng và chế độ lành mạnh.
- Giàu khoáng chất tự nhiên như Kali, Magie, Kẽm và các axit amin thiết yếu.`,
    products: [MOCK_STORY_PRODUCTS[4], MOCK_STORY_PRODUCTS[1]],
  },
  {
    id: 'pub-story-6',
    title: 'Mùa thu hoạch tiêu đỏ chín cây đạt chuẩn xuất khẩu châu Âu',
    slug: 'mua-thu-hoach-tieu-do-chin-cay-quang-tri',
    coverImage:
      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1200&q=80',
    region: 'CENTRAL',
    provinceCode: '45',
    isPinned: false,
    pinOrder: null,
    coopId: 'coop-3',
    cooperativeName: 'HTX Hồ Tiêu Hữu Cơ Vĩnh Linh',
    seoTitle: 'Tiêu đỏ chín cây Quảng Trị OCOP 4 sao — Cay nồng vị đất đỏ',
    seoDescription:
      'Hành trình người nông dân Vĩnh Linh chuyển đổi sang canh tác hồ tiêu hữu cơ, thu hái từng chùm chín đỏ và phơi nắng tự nhiên.',
    publishedAt: '2026-12-27T11:00:00.000Z',
    content: `## Hạt tiêu đỏ chín cây — Tinh hoa đất đỏ Vĩnh Linh

Khác với tiêu đen thu hái khi còn xanh, tiêu đỏ được giữ trên giàn cho đến khi chín mọng hoàn toàn, mang hương thơm thảo mộc quyến rũ và vị cay ấm sâu lắng.

### Phơi nắng tự nhiên giữ trọn tinh dầu

Sau khi hái tay từng chùm chín đỏ, hạt tiêu được rửa sạch bằng nước suối và phơi nắng nhẹ trên giàn lưới 7 ngày để đạt độ ẩm chuẩn dưới 12%.`,
    products: [MOCK_STORY_PRODUCTS[1], MOCK_STORY_PRODUCTS[4]],
  },
]

// Danh sách tóm tắt cho trang Tạp chí /stories, Trang chủ & Tab Câu chuyện HTX
export const MOCK_PUBLIC_STORIES: PublicStorySummary[] =
  MOCK_PUBLIC_STORY_DETAILS.map((story) => ({
    id: story.id,
    title: story.title,
    slug: story.slug,
    coverImage: story.coverImage,
    region: story.region,
    provinceCode: story.provinceCode,
    isPinned: story.isPinned,
    pinOrder: story.pinOrder,
    coopId: story.coopId,
    cooperativeName: story.cooperativeName,
    seoDescription: story.seoDescription,
    publishedAt: story.publishedAt,
  }))

export function getMockPublicStoryBySlug(slug: string): PublicStoryDetail | null {
  return MOCK_PUBLIC_STORY_DETAILS.find((item) => item.slug === slug) ?? null
}

export function getMockRelatedStories(
  currentSlug: string,
  limit = 3,
): PublicStorySummary[] {
  return MOCK_PUBLIC_STORIES.filter((item) => item.slug !== currentSlug).slice(
    0,
    limit,
  )
}
