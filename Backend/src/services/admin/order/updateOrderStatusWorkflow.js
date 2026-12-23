import Order from "../../../models/Order.js";
import Variant from "../../../models/Variant.js";
import { creditWalletRefund } from "../../shop/wallet/walletService.js";
import {
  HTTP_STATUS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
  ORDER_STATUS_TRANSITIONS,
  MESSAGES,
} from "../../../constants/index.js";

export const updateOrderStatusWorkflow = async ({ id, status, comment }) => {
  const order = await Order.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { orderId: id }],
  });

  if (!order) {
    const err = new Error(MESSAGES.ORDER.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  const currentStatus = order.orderStatus;
  const allowed = ORDER_STATUS_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(status)) {
    const err = new Error(
      `Illegal transition from "${currentStatus}" to "${status}".`,
    );
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  if (
    status === ORDER_STATUS.CANCELLED &&
    currentStatus !== ORDER_STATUS.CANCELLED
  ) {
    for (const item of order.items) {
      await Variant.findByIdAndUpdate(item.variant, {
        $inc: { stock: item.quantity },
      });
    }
    order.cancellation = {
      reason: comment || "Cancelled by Administrator",
      cancelledAt: new Date(),
    };
    if (order.paymentStatus === PAYMENT_STATUS.PAID) {
      order.paymentStatus = PAYMENT_STATUS.REFUNDED;
      await creditWalletRefund({
        userId: order.user,
        amount: order.pricing.totalAmount,
        orderId: order.orderId,
        reason: `Refund for order cancelled by Admin #${order.orderId}`,
      });
    }
  }

  if (
    status === ORDER_STATUS.RETURNED &&
    currentStatus !== ORDER_STATUS.RETURNED
  ) {
    for (const item of order.items) {
      await Variant.findByIdAndUpdate(item.variant, {
        $inc: { stock: item.quantity },
      });
    }
    if (order.paymentStatus === PAYMENT_STATUS.PAID) {
      order.paymentStatus = PAYMENT_STATUS.REFUNDED;

      await creditWalletRefund({
        userId: order.user,
        amount: order.pricing.totalAmount,
        orderId: order.orderId,
        reason: `Refund for returned order #${order.orderId}`,
      });
    }
  }

  if (
    status === ORDER_STATUS.DELIVERED &&
    order.paymentMethod === PAYMENT_METHOD.COD
  ) {
    order.paymentStatus = PAYMENT_STATUS.PAID;
  }

  order.orderStatus = status;
  order.statusHistory.push({
    status,
    timestamp: new Date(),
    comment:
      comment || `Status updated from ${currentStatus} to ${status} by Admin`,
    updatedBy: "Admin",
  });

  await order.save();
  return order;
};

export default updateOrderStatusWorkflow;
