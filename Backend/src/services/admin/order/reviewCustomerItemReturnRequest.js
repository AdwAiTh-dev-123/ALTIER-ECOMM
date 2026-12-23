import Order from "../../../models/Order.js";
import Variant from "../../../models/Variant.js";
import { creditWalletRefund } from "../../shop/wallet/walletService.js";

import {
  HTTP_STATUS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  RETURN_REQUEST_STATUS,
  MESSAGES,
} from "../../../constants/index.js";

export const reviewCustomerItemReturnRequest = async ({
  orderId,
  itemId,
  decision,
  adminNotes,
}) => {
  const order = await Order.findOne({
    $or: [
      { _id: orderId && orderId.match(/^[0-9a-fA-F]{24}$/) ? orderId : null },
      { orderId },
    ],
  });

  if (!order) {
    const err = new Error(MESSAGES.ORDER.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  const item = order.items.id(itemId);
  if (!item) {
    const err = new Error(MESSAGES.ORDER.ITEM_NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  if (
    item.status !== ORDER_STATUS.RETURN_REQUESTED &&
    item.returnRequest?.status !== RETURN_REQUEST_STATUS.PENDING
  ) {
    const err = new Error(MESSAGES.ORDER.NO_PENDING_RETURN);
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  const isApproved = decision && /^(approved|approve)$/i.test(decision.trim());

  if (isApproved) {
    item.status = ORDER_STATUS.RETURNED;
    item.returnRequest = {
      ...(item.returnRequest?.toObject ? item.returnRequest.toObject() : item.returnRequest),
      status: RETURN_REQUEST_STATUS.APPROVED,
      reviewedAt: new Date(),
      adminNote: adminNotes || "Return approved by Admin",
    };

    // Increment inventory stock ONLY for this specific item variant
    if (item.variant) {
      await Variant.findByIdAndUpdate(item.variant, {
        $inc: { stock: item.quantity },
      });
    }

    // Refund ONLY the returned item total amount to the user's wallet (if order is paid)
    const isPaid =
      order.paymentStatus === PAYMENT_STATUS.PAID ||
      order.paymentStatus === PAYMENT_STATUS.PARTIALLY_REFUNDED;

    if (isPaid && item.itemTotal > 0) {
      await creditWalletRefund({
        userId: order.user,
        amount: item.itemTotal,
        orderId: order.orderId,
        reason: `Refund for returned item (${item.title} - ${item.size}) in Order #${order.orderId}`,
      });
    }

    // Check remaining active items (not returned or cancelled)
    const activeItems = order.items.filter(
      (it) => it.status !== ORDER_STATUS.RETURNED && it.status !== ORDER_STATUS.CANCELLED,
    );

    if (activeItems.length === 0) {
      // If all items are now returned or cancelled
      order.orderStatus = ORDER_STATUS.RETURNED;
      if (isPaid) {
        order.paymentStatus = PAYMENT_STATUS.REFUNDED;
      }
    } else if (isPaid) {
      order.paymentStatus = PAYMENT_STATUS.PARTIALLY_REFUNDED;
    }
  } else {
    // Rejected: revert item status back to Delivered
    item.status = ORDER_STATUS.DELIVERED;
    item.returnRequest = {
      ...(item.returnRequest?.toObject ? item.returnRequest.toObject() : item.returnRequest),
      status: RETURN_REQUEST_STATUS.REJECTED,
      reviewedAt: new Date(),
      adminNote: adminNotes || "Return rejected by Admin",
    };
  }

  order.statusHistory.push({
    status: order.orderStatus,
    timestamp: new Date(),
    comment: `Item "${item.title}" (${item.color}/${item.size}) return ${
      isApproved ? "approved" : "rejected"
    } by Admin. Note: ${adminNotes || "N/A"}`,
    updatedBy: "Admin",
  });

  await order.save();
  return order;
};

export default reviewCustomerItemReturnRequest;
