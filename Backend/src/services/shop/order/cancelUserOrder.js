import Order from "../../../models/Order.js";
import Variant from "../../../models/Variant.js";
import { creditWalletRefund } from "../wallet/walletService.js";

import {
  HTTP_STATUS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  MESSAGES,
} from "../../../constants/index.js";

export const cancelUserOrder = async ({ orderId, userId, reason }) => {
  const order = await Order.findOne({ orderId, user: userId });
  if (!order) {
    const err = new Error(MESSAGES.ORDER.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  if ([ORDER_STATUS.SHIPPED, ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED].includes(order.orderStatus)) {
    const err = new Error(`Order cannot be cancelled in its current state (${order.orderStatus}).`);
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  let remainingRefundAmount = 0;
  const isPaid =
    order.paymentStatus === PAYMENT_STATUS.PAID ||
    order.paymentStatus === PAYMENT_STATUS.PARTIALLY_REFUNDED;

  for (const item of order.items) {
    if (item.status !== ORDER_STATUS.CANCELLED) {
      if (order.orderStatus === ORDER_STATUS.CONFIRMED) {
        await Variant.findByIdAndUpdate(item.variant, {
          $inc: { stock: item.quantity },
        });
      }

      remainingRefundAmount += item.itemTotal;
      item.status = ORDER_STATUS.CANCELLED;
      item.cancellation = {
        reason: reason || "Cancelled as part of whole order cancellation",
        cancelledAt: new Date(),
      };
    }
  }

  if (isPaid && order.pricing.shippingFee > 0) {
    remainingRefundAmount += order.pricing.shippingFee;
  }

  if (isPaid && remainingRefundAmount > 0) {
    await creditWalletRefund({
      userId: order.user,
      amount: remainingRefundAmount,
      orderId: order.orderId,
      reason: `Refund for cancelled order #${order.orderId}`,
    });
    order.paymentStatus = PAYMENT_STATUS.REFUNDED;
  }

  order.orderStatus = ORDER_STATUS.CANCELLED;
  order.cancellation = {
    reason: reason || "Cancelled by customer",
    cancelledAt: new Date(),
  };

  order.statusHistory.push({
    status: ORDER_STATUS.CANCELLED,
    timestamp: new Date(),
    comment: reason || "Entire order cancelled by customer",
    updatedBy: "Customer",
  });

  await order.save();
  return order;
};

export default cancelUserOrder;
