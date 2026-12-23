import Order from "../../../models/Order.js";
import Variant from "../../../models/Variant.js";
import { creditWalletRefund } from "../wallet/walletService.js";

import {
  HTTP_STATUS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  MESSAGES,
} from "../../../constants/index.js";

export const cancelOrderItem = async ({ orderId, itemId, userId, reason }) => {
  const order = await Order.findOne({ orderId, user: userId });
  if (!order) {
    const err = new Error(MESSAGES.ORDER.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  if ([ORDER_STATUS.SHIPPED, ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED].includes(order.orderStatus)) {
    const err = new Error(`Items cannot be cancelled once the order is ${order.orderStatus.toLowerCase()}.`);
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  const item = order.items.id(itemId);
  if (!item) {
    const err = new Error(MESSAGES.ORDER.ITEM_NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }
  if (item.status === ORDER_STATUS.CANCELLED) {
    const err = new Error(MESSAGES.ORDER.ALREADY_CANCELLED);
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  if (order.orderStatus === ORDER_STATUS.CONFIRMED) {
    await Variant.findByIdAndUpdate(item.variant, {
      $inc: { stock: item.quantity },
    });
  }

  item.status = ORDER_STATUS.CANCELLED;
  item.cancellation = {
    reason: reason || "Cancelled by customer",
    cancelledAt: new Date(),
  };

  const isPaid =
    order.paymentStatus === PAYMENT_STATUS.PAID ||
    order.paymentStatus === PAYMENT_STATUS.PARTIALLY_REFUNDED;
  if (isPaid) {
    await creditWalletRefund({
      userId: order.user,
      amount: item.itemTotal,
      orderId: order.orderId,
      reason: `Refund for cancelled item (${item.title} - ${item.size}) in Order #${order.orderId}`,
    });
  }

  const activeItems = order.items.filter((i) => i.status !== ORDER_STATUS.CANCELLED);
  if (activeItems.length === 0) {
    order.orderStatus = ORDER_STATUS.CANCELLED;
    order.cancellation = {
      reason: "All items in order were cancelled",
      cancelledAt: new Date(),
    };

    if (isPaid && order.pricing.shippingFee > 0) {
      await creditWalletRefund({
        userId: order.user,
        amount: order.pricing.shippingFee,
        orderId: order.orderId,
        reason: `Refund for shipping fee on cancelled Order #${order.orderId}`,
      });
    }
    order.paymentStatus = isPaid ? PAYMENT_STATUS.REFUNDED : order.paymentStatus;
  } else if (isPaid) {
    order.paymentStatus = PAYMENT_STATUS.PARTIALLY_REFUNDED;
  }

  order.statusHistory.push({
    status: order.orderStatus,
    timestamp: new Date(),
    comment: `Item "${item.title}" (${item.color}/${item.size}) cancelled by customer. Reason: ${reason || "N/A"}`,
    updatedBy: "Customer",
  });
  await order.save();
  return order;
};

export default cancelOrderItem;
