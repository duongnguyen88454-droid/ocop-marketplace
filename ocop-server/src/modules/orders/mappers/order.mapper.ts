import type { Order } from '../entities/order.entity.js';
import {
  type DisputeStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import type { SubOrderItem } from '../entities/sub-order-item.entity.js';
import type { SubOrder } from '../entities/sub-order.entity.js';
import type {
  MasterOrderResponse,
  SubOrderItemResponse,
  SubOrderResponse,
} from '../interfaces/order.interface.js';

/**
 * Nhóm hàm Mapper thuần túy chuyển đổi Entity (`Order`, `SubOrder`, `SubOrderItem`)
 * sang DTO trả về cho Client, đồng thời bọc `Math.round(...)` toàn bộ trường tiền tệ về VNĐ nguyên.
 */
export function toSubOrderItemResponse(
  item: SubOrderItem,
): SubOrderItemResponse {
  return {
    productId: item.productId,
    batchId: item.batchId,
    batchCode: item.batch?.batchCode ?? '',
    productName: item.productName,
    quantity: item.quantity,
    unitPrice: Math.round(Number(item.unitPrice)),
    lineTotal: Math.round(Number(item.lineTotal)),
  };
}

export function toSubOrderResponse(
  subOrder: SubOrder,
  orderCodeFallback = '',
  deliveryTimes?: ReadonlyMap<string, Date>,
  reviewedMap?: ReadonlyMap<string, string[]>,
  disputeMap?: ReadonlyMap<string, DisputeStatus>,
): SubOrderResponse {
  const items = (subOrder.items ?? []).map(toSubOrderItemResponse);

  return {
    id: subOrder.id,
    orderCode: subOrder.order?.orderCode ?? orderCodeFallback,
    coopId: subOrder.coopId,
    cooperativeName: subOrder.cooperative?.cooperativeName ?? '',
    orderStatus: subOrder.orderStatus,
    shippingMethod: subOrder.shippingMethod,
    subTotal: Math.round(Number(subOrder.subTotal)),
    shippingFee: Math.round(Number(subOrder.shippingFee)),
    trackingCode: subOrder.trackingCode ?? null,
    rejectReason: subOrder.rejectReason ?? null,
    deliveredAt: subOrder.deliveredAt ?? null,
    simulatedDeliveryAt:
      subOrder.orderStatus === SubOrderStatus.CONFIRMED ||
      subOrder.orderStatus === SubOrderStatus.SHIPPING
        ? (deliveryTimes?.get(subOrder.id) ?? null)
        : null,
    confirmDeadlineAt: subOrder.confirmDeadlineAt ?? null,
    shipDeadlineAt: subOrder.shipDeadlineAt ?? null,
    buyerConfirmedAt: subOrder.buyerConfirmedAt ?? null,
    reviewedProductIds: reviewedMap?.get(subOrder.id) ?? [],
    disputeStatus: disputeMap?.get(subOrder.id) ?? null,
    createdAt: subOrder.createdAt,
    items,
  };
}

export function toMasterOrderResponse(
  order: Order,
  deliveryTimes?: ReadonlyMap<string, Date>,
  reviewedMap?: ReadonlyMap<string, string[]>,
  disputeMap?: ReadonlyMap<string, DisputeStatus>,
): MasterOrderResponse {
  const subOrders = (order.subOrders ?? []).map((subOrder) =>
    toSubOrderResponse(
      subOrder,
      order.orderCode,
      deliveryTimes,
      reviewedMap,
      disputeMap,
    ),
  );

  return {
    id: order.id,
    orderCode: order.orderCode,
    paymentStatus: order.paymentStatus,
    subTotal: Math.round(Number(order.subTotal)),
    shippingFee: Math.round(Number(order.shippingFee)),
    totalAmount: Math.round(Number(order.totalAmount)),
    receiverName: order.receiverName,
    receiverPhone: order.receiverPhone,
    shippingAddress: order.shippingAddress,
    note: order.note ?? null,
    paymentExpiresAt: order.paymentExpiresAt ?? null,
    requireVatInvoice: Boolean(order.requireVatInvoice),
    createdAt: order.createdAt,
    subOrders,
  };
}
