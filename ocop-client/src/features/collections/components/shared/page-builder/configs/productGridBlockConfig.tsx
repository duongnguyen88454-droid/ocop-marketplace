import type { ComponentConfig } from '@puckeditor/core'

import type { AdminSubmissionProductItem } from '../../../../types/collection.types'
import type {
  CollectionPageBuilderMetadata,
  ProductGridBlockProps,
  SelectedProductRef,
} from '../../../../types/collectionPageBuilder.types'
import { ProductGridBlock } from '../blocks/ProductGridBlock'
import { resolveProductsByRefs } from '../pageBuilderDefaultLayout.util'

// Cấu hình Puck cho khối Lưới sản phẩm OCOP
export function createProductGridBlockConfig(
  approvedProducts: AdminSubmissionProductItem[],
  productSelectOptions: Array<{ label: string; value: string }>,
  getProductSummary: (item: SelectedProductRef, index?: number) => string,
): ComponentConfig<ProductGridBlockProps> {
  return {
    label: 'Lưới sản phẩm OCOP',
    fields: {
      heading: { type: 'text', label: 'Tiêu đề nhóm sản phẩm' },
      subheading: { type: 'text', label: 'Mô tả phụ' },
      columns: {
        type: 'radio',
        label: 'Số cột trên Desktop',
        options: [
          { label: '3 cột', value: '3' },
          { label: '4 cột', value: '4' },
        ],
      },
      sourceMode: {
        type: 'select',
        label: 'Nguồn hiển thị sản phẩm',
        options: [
          {
            label: 'Tự động (SP đã duyệt ngoài Tiêu điểm)',
            value: 'auto_remaining',
          },
          {
            label: 'Tự động (Toàn bộ SP đã duyệt)',
            value: 'auto_all',
          },
          {
            label: 'Chọn & sắp xếp thủ công bên dưới',
            value: 'manual',
          },
        ],
      },
      items: {
        type: 'array',
        label: 'Danh sách chọn thủ công (kéo để xếp thứ tự)',
        getItemSummary: getProductSummary,
        defaultItemProps: {
          productId: approvedProducts[0]?.productId ?? '',
        },
        arrayFields: {
          productId: {
            type: 'select',
            label: 'Sản phẩm',
            options: productSelectOptions,
          },
        },
      },
    },
    defaultProps: {
      heading: 'Danh mục sản phẩm trong sự kiện',
      subheading: 'Đặt sỉ trực tiếp từ Hợp tác xã đạt chuẩn OCOP.',
      columns: '4',
      sourceMode: 'auto_remaining',
      items: [],
    },
    render: ({ puck, ...props }) => {
      const meta = puck.metadata as unknown as
        | CollectionPageBuilderMetadata
        | undefined
      const allApproved = meta?.approvedProducts ?? []
      const spotlightSet = new Set(meta?.spotlightProductIds ?? [])

      let resolved: AdminSubmissionProductItem[]
      if (props.sourceMode === 'manual') {
        resolved = resolveProductsByRefs(props.items, meta?.productMap ?? {})
      } else if (props.sourceMode === 'auto_all') {
        resolved = allApproved
      } else {
        resolved = allApproved.filter(
          (item) => !spotlightSet.has(item.productId),
        )
      }

      return (
        <ProductGridBlock
          {...props}
          products={resolved}
          isEditMode={puck.isEditing}
        />
      )
    },
  }
}

