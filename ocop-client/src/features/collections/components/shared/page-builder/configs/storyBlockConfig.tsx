import type { ComponentConfig } from '@puckeditor/core'

import type { StoryCalloutBlockProps } from '../../../../types/collectionPageBuilder.types'
import { StoryCalloutBlock } from '../blocks/StoryCalloutBlock'
import { createPuckImageUploadField } from '../fields/createPuckImageUploadField'

// Cấu hình Puck cho khối Câu chuyện HTX & Mùa vụ
export function createStoryCalloutConfig(): ComponentConfig<StoryCalloutBlockProps> {
  return {
    label: 'Câu chuyện HTX & Mùa vụ',
    fields: {
      eyebrow: { type: 'text', label: 'Nhãn đầu mục' },
      title: { type: 'text', label: 'Tiêu đề câu chuyện' },
      body: { type: 'textarea', label: 'Nội dung tóm tắt' },
      cooperativeName: { type: 'text', label: 'Tên Hợp tác xã' },
      imageUrl: createPuckImageUploadField({
        label: 'Ảnh câu chuyện',
        previewAlt: 'Ảnh câu chuyện HTX',
      }),
      imagePosition: {
        type: 'radio',
        label: 'Vị trí ảnh',
        options: [
          { label: 'Bên trái', value: 'left' },
          { label: 'Bên phải', value: 'right' },
        ],
      },
    },
    defaultProps: {
      eyebrow: 'Câu chuyện mùa vụ',
      title: 'Hành trình gìn giữ hương vị đặc sản bản địa',
      body: 'Mỗi sản phẩm tham gia bộ sưu tập đều được thu hoạch đúng vụ, sơ chế theo tiêu chuẩn OCOP và có mã truy xuất rõ ràng theo từng lô hàng.',
      cooperativeName: 'Liên minh Hợp tác xã OCOP 3 Miền',
      imageUrl:
        'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=900&q=80',
      imagePosition: 'left',
    },
    render: (props) => <StoryCalloutBlock {...props} />,
  }
}

