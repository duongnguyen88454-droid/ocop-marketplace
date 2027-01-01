import type { ComponentConfig } from '@puckeditor/core'

import type { AdminSubmissionProductItem } from '../../../../types/collection.types'
import type {
  CollectionPageBuilderMetadata,
  SelectedProductRef,
  SpotlightProductsBlockProps,
} from '../../../../types/collectionPageBuilder.types'
import { SpotlightProductsBlock } from '../blocks/SpotlightProductsBlock'
import { resolveProductsByRefs } from '../pageBuilderDefaultLayout.util'

// Cấu hình Puck cho khối Sản phẩm Tiêu điểm (#1–#3)
export function createSpotlightBlockConfig(
  approvedProducts: AdminSubmissionProductItem[],
  productSelectOptions: Array<{ label: string; value: string }>,
  getProductSummary: (item: SelectedProductRef, index?: number) => string,
): ComponentConfig<SpotlightProductsBlockProps> {
  return {
    label: 'Sản phẩm Tiêu điểm (#1–#3)',
    fields: {
      heading: { type: 'text', label: 'Tiêu đề khu vực' },
      subheading: { type: 'text', label: 'Mô tả phụ' },
      items: {
        type: 'array',
        label: 'Danh sách sản phẩm tiêu điểm (kéo để đổi #1–#3)',
        max: 3,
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
      heading: 'Sản phẩm tiêu điểm',
      subheading: 'Tuyển chọn đặc sản OCOP nổi bật nhất của sự kiện.',
      items: approvedProducts.slice(0, 3).map((p) => ({
        productId: p.productId,
      })),
    },
    render: ({ puck, ...props }) => {
      const meta = puck.metadata as unknown as
        | CollectionPageBuilderMetadata
        | undefined
      const products = resolveProductsByRefs(props.items, meta?.productMap ?? {})
      return (
        <SpotlightProductsBlock
          {...props}
          products={products}
          isEditMode={puck.isEditing}
        />
      )
    },
  }
}

