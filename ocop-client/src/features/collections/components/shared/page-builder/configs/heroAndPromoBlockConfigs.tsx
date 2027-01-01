import type { ComponentConfig } from '@puckeditor/core'

import type { AdminCollectionItem } from '../../../../types/collection.types'
import type {
  CollectionPageBuilderMetadata,
  HeroBannerBlockProps,
  PromoBannerBlockProps,
} from '../../../../types/collectionPageBuilder.types'
import { HeroBannerBlock } from '../blocks/HeroBannerBlock'
import { PromoBannerBlock } from '../blocks/PromoBannerBlock'
import { createPuckImageUploadField } from '../fields/createPuckImageUploadField'

// Cấu hình Puck cho khối HeroBanner
export function createHeroBannerConfig(
  collection: AdminCollectionItem,
): ComponentConfig<HeroBannerBlockProps> {
  return {
    label: 'Banner đầu trang',
    fields: {
      title: { type: 'text', label: 'Tiêu đề sự kiện' },
      subtitle: { type: 'textarea', label: 'Mô tả ngắn' },
      seasonBadge: { type: 'text', label: 'Nhãn dịp lễ' },
      bannerUrl: createPuckImageUploadField({
        label: 'Ảnh bìa Hero Banner',
        previewAlt: 'Ảnh bìa Hero Banner',
      }),
      align: {
        type: 'radio',
        label: 'Căn lề nội dung',
        options: [
          { label: 'Trái', value: 'left' },
          { label: 'Giữa', value: 'center' },
        ],
      },
      showCountdown: {
        type: 'radio',
        label: 'Hiện số ngày còn lại',
        options: [
          { label: 'Có', value: 'yes' },
          { label: 'Ẩn', value: 'no' },
        ],
      },
    },
    defaultProps: {
      title: collection.title,
      subtitle: collection.description ?? '',
      seasonBadge: collection.seasonTag,
      bannerUrl: collection.bannerUrl ?? '',
      align: 'left',
      showCountdown: 'yes',
    },
    render: ({ puck, ...props }) => {
      const meta = puck.metadata as unknown as
        | CollectionPageBuilderMetadata
        | undefined
      return (
        <HeroBannerBlock
          {...props}
          startDate={meta?.collection.startDate ?? collection.startDate}
          endDate={meta?.collection.endDate ?? collection.endDate}
        />
      )
    },
  }
}

// Cấu hình Puck cho khối PromoBanner
export function createPromoBannerConfig(): ComponentConfig<PromoBannerBlockProps> {
  return {
    label: 'Banner quảng bá / Chính sách',
    fields: {
      badge: { type: 'text', label: 'Nhãn nổi bật' },
      title: { type: 'text', label: 'Tiêu đề chính' },
      description: { type: 'textarea', label: 'Nội dung mô tả' },
      imageUrl: createPuckImageUploadField({
        label: 'Ảnh minh họa Banner',
        previewAlt: 'Ảnh minh họa Banner',
      }),
      tone: {
        type: 'radio',
        label: 'Tông màu nền',
        options: [
          { label: 'Xanh lá chủ đạo', value: 'emerald' },
          { label: 'Trắng tinh giản', value: 'warm' },
        ],
      },
    },
    defaultProps: {
      badge: 'Hỗ trợ vận chuyển sỉ',
      title: 'Tuyến xe lạnh liên tỉnh & bảo chứng chất lượng OCOP',
      description:
        'Kết nối trực tiếp từ Hợp tác xã vùng trồng tới kho nhận hàng với chứng từ xuất xứ minh bạch.',
      imageUrl:
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
      tone: 'emerald',
    },
    render: (props) => <PromoBannerBlock {...props} />,
  }
}

